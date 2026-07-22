import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "../services/supabase";
import useAuth from "./useAuth";
import { CreditsContext, DAILY_CREDIT_LIMIT } from "./credits";

const STORAGE_KEY = "pixelboost-daily-credits-v1";

function getDateKey(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
}

function freshGuestState() {
  return { date: getDateKey(), remaining: DAILY_CREDIT_LIMIT };
}

function normalizeGuestState(value) {
  if (!value || value.date !== getDateKey()) return freshGuestState();
  const remaining = Number.isFinite(value.remaining) ? value.remaining : DAILY_CREDIT_LIMIT;
  return { date: value.date, remaining: Math.max(0, Math.min(DAILY_CREDIT_LIMIT, remaining)) };
}

function loadGuestState() {
  try {
    return normalizeGuestState(JSON.parse(window.localStorage.getItem(STORAGE_KEY)));
  } catch {
    return freshGuestState();
  }
}

function rpcRow(data) {
  return Array.isArray(data) ? data[0] : data;
}

export default function CreditsProvider({ children }) {
  const { loading: authLoading, user } = useAuth();
  const [state, setState] = useState(loadGuestState);
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState("");
  const stateRef = useRef(state);
  const accountMode = Boolean(user && supabase);

  const setCurrentState = useCallback((nextState) => {
    stateRef.current = nextState;
    setState(nextState);
  }, []);

  const commitGuest = useCallback((nextState) => {
    setCurrentState(nextState);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    } catch {
      // Guest credits still work for the current tab when storage is unavailable.
    }
  }, [setCurrentState]);

  const refreshGuestDay = useCallback(() => {
    const nextState = normalizeGuestState(stateRef.current);
    if (nextState.date !== stateRef.current.date) commitGuest(nextState);
    return nextState;
  }, [commitGuest]);

  const syncAccountCredits = useCallback(async () => {
    if (!user || !supabase) return;
    setSyncing(true);
    const { data, error } = await supabase.rpc("get_credit_balance");
    if (error) {
      setSyncError("Account credits are temporarily unavailable.");
    } else {
      setSyncError("");
      setCurrentState({ date: "account", remaining: Number(data) || 0 });
    }
    setSyncing(false);
  }, [setCurrentState, user]);

  useEffect(() => {
    if (authLoading) return;
    if (accountMode) syncAccountCredits();
    else setCurrentState(loadGuestState());
  }, [accountMode, authLoading, setCurrentState, syncAccountCredits]);

  useEffect(() => {
    const onStorage = (event) => {
      if (accountMode || event.key !== STORAGE_KEY) return;
      try {
        setCurrentState(normalizeGuestState(JSON.parse(event.newValue)));
      } catch {
        setCurrentState(freshGuestState());
      }
    };
    const onVisibility = () => {
      if (document.visibilityState !== "visible") return;
      if (accountMode) syncAccountCredits();
      else refreshGuestDay();
    };
    const timer = window.setInterval(() => {
      if (accountMode) syncAccountCredits();
      else refreshGuestDay();
    }, 60_000);
    window.addEventListener("storage", onStorage);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("storage", onStorage);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [accountMode, refreshGuestDay, setCurrentState, syncAccountCredits]);

  const reserveCredits = useCallback(async (cost) => {
    if (!Number.isFinite(cost) || cost <= 0) return null;
    if (accountMode) {
      const operationId = window.crypto.randomUUID();
      const { data, error } = await supabase.rpc("reserve_credits", {
        p_cost: cost,
        p_operation_id: operationId,
      });
      if (error) throw error;
      const result = rpcRow(data);
      setCurrentState({ date: "account", remaining: Number(result?.remaining) || 0 });
      if (!result?.success) return null;
      return { cost, id: operationId, source: "account" };
    }

    const current = normalizeGuestState(stateRef.current);
    if (current.date !== stateRef.current.date) commitGuest(current);
    if (current.remaining < cost) return null;
    commitGuest({ ...current, remaining: current.remaining - cost });
    return { cost, source: "device" };
  }, [accountMode, commitGuest, setCurrentState]);

  const refundCredits = useCallback(async (reservation) => {
    if (!reservation?.cost) return;
    if (reservation.source === "account" && reservation.id && supabase) {
      const { data, error } = await supabase.rpc("refund_credit_operation", {
        p_operation_id: reservation.id,
      });
      if (!error) {
        const result = rpcRow(data);
        const remaining = Number(result?.remaining);
        setCurrentState({ date: "account", remaining: Number.isFinite(remaining) ? remaining : stateRef.current.remaining });
      }
      return;
    }
    const current = normalizeGuestState(stateRef.current);
    commitGuest({ ...current, remaining: Math.min(DAILY_CREDIT_LIMIT, current.remaining + reservation.cost) });
  }, [commitGuest, setCurrentState]);

  const completeCredits = useCallback(async (reservation) => {
    if (reservation?.source !== "account" || !reservation.id || !supabase) return;
    await supabase.rpc("complete_credit_operation", { p_operation_id: reservation.id });
  }, []);

  const value = useMemo(() => ({
    completeCredits,
    creditSource: accountMode ? "account" : "device",
    credits: state.remaining,
    dailyLimit: DAILY_CREDIT_LIMIT,
    refundCredits,
    reserveCredits,
    syncing,
    syncError,
  }), [accountMode, completeCredits, refundCredits, reserveCredits, state.remaining, syncError, syncing]);

  return <CreditsContext.Provider value={value}>{children}</CreditsContext.Provider>;
}

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CreditsContext, DAILY_CREDIT_LIMIT } from "./credits";

const STORAGE_KEY = "pixelboost-daily-credits-v1";

function getDateKey(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
}

function freshState() {
  return { date: getDateKey(), remaining: DAILY_CREDIT_LIMIT };
}

function normalizeState(value) {
  if (!value || value.date !== getDateKey()) return freshState();
  const remaining = Number.isFinite(value.remaining) ? value.remaining : DAILY_CREDIT_LIMIT;
  return { date: value.date, remaining: Math.max(0, Math.min(DAILY_CREDIT_LIMIT, remaining)) };
}

function loadState() {
  try {
    return normalizeState(JSON.parse(window.localStorage.getItem(STORAGE_KEY)));
  } catch {
    return freshState();
  }
}

export default function CreditsProvider({ children }) {
  const [state, setState] = useState(loadState);
  const stateRef = useRef(state);

  const commit = useCallback((nextState) => {
    stateRef.current = nextState;
    setState(nextState);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    } catch {
      // Credits still work for the current tab when storage is unavailable.
    }
  }, []);

  const refreshDay = useCallback(() => {
    const nextState = normalizeState(stateRef.current);
    if (nextState.date !== stateRef.current.date) commit(nextState);
    return nextState;
  }, [commit]);

  useEffect(() => {
    const onStorage = (event) => {
      if (event.key !== STORAGE_KEY) return;
      try {
        const nextState = normalizeState(JSON.parse(event.newValue));
        stateRef.current = nextState;
        setState(nextState);
      } catch {
        const nextState = freshState();
        stateRef.current = nextState;
        setState(nextState);
      }
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") refreshDay();
    };
    const timer = window.setInterval(refreshDay, 60_000);
    window.addEventListener("storage", onStorage);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("storage", onStorage);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [commit, refreshDay]);

  const consumeCredits = useCallback((cost) => {
    const current = normalizeState(stateRef.current);
    if (current.date !== stateRef.current.date) commit(current);
    if (!Number.isFinite(cost) || cost <= 0 || current.remaining < cost) return false;
    commit({ ...current, remaining: current.remaining - cost });
    return true;
  }, [commit]);

  const refundCredits = useCallback((cost) => {
    if (!Number.isFinite(cost) || cost <= 0) return;
    const current = normalizeState(stateRef.current);
    commit({ ...current, remaining: Math.min(DAILY_CREDIT_LIMIT, current.remaining + cost) });
  }, [commit]);

  const value = useMemo(() => ({
    credits: state.remaining,
    dailyLimit: DAILY_CREDIT_LIMIT,
    consumeCredits,
    refundCredits,
  }), [consumeCredits, refundCredits, state.remaining]);

  return <CreditsContext.Provider value={value}>{children}</CreditsContext.Provider>;
}

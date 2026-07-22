import { Clock3, Coins, Sparkles, X, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { CREDIT_COSTS } from "../context/credits";
import useCredits from "../context/useCredits";

export default function CreditStatus() {
  const { credits, creditSource, dailyLimit, syncing, syncError } = useCredits();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  return (
    <>
      <button className="credit-status" type="button" onClick={() => setOpen(true)} aria-label={`${credits} of ${dailyLimit} daily credits remaining`}>
        <Coins size={17} />
        <span><b>{credits}</b><small>/{dailyLimit}</small></span>
      </button>
      {open && createPortal(
        <div className="credit-modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setOpen(false);
        }}>
          <section className="credit-modal" role="dialog" aria-modal="true" aria-labelledby="credit-modal-title">
            <button className="credit-modal__close" type="button" onClick={() => setOpen(false)} aria-label="Close credit details"><X size={19} /></button>
            <span className="credit-modal__icon"><Coins size={25} /></span>
            <span className="eyebrow">Your daily allowance</span>
            <h2 id="credit-modal-title">{syncing ? "Syncing credits…" : `${credits} credits remaining`}</h2>
            <p>{creditSource === "account" ? "Your free balance is securely connected to your PixelBoost account and follows you across devices." : "Use PixelBoost AI without an account. Your free balance refreshes automatically every day."}</p>
            <div className="credit-meter" aria-label={`${credits} of ${dailyLimit} credits available`}><i style={{ width: `${(credits / dailyLimit) * 100}%` }} /></div>
            <div className="credit-breakdown">
              <div><span><Sparkles size={18} /></span><p><b>AI tools</b><small>Enhance or upscale</small></p><strong>{CREDIT_COSTS.ai} credits</strong></div>
              <div><span><Zap size={18} /></span><p><b>Everyday tools</b><small>Compress, convert or resize</small></p><strong>{CREDIT_COSTS.standard} credit</strong></div>
            </div>
            <div className="credit-reset"><Clock3 size={17} /><span><b>{creditSource === "account" ? "Account balance synced" : "Automatic daily refill"}</b><small>{creditSource === "account" ? "Available on every signed-in device" : "Resets at midnight on this device"}</small></span></div>
            {syncError && <div className="error-message" role="alert">{syncError}</div>}
          </section>
        </div>,
        document.body,
      )}
    </>
  );
}

import { CheckCircle2, LogOut, Mail, ShieldCheck, UserRound, X } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import useAuth from "../context/useAuth";

const googleAuthEnabled = import.meta.env.VITE_GOOGLE_AUTH_ENABLED === "true";

function friendlyError(error) {
  if (!error?.message) return "Something went wrong. Please try again.";
  if (error.message.toLowerCase().includes("invalid login")) return "The email or password is incorrect.";
  return error.message;
}

export default function AccountMenu() {
  const { configured, loading, passwordRecovery, user, sendPasswordReset, signInWithGoogle, signInWithPassword, signOut, signUp, updatePassword } = useAuth();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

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

  useEffect(() => {
    if (!passwordRecovery) return;
    setMode("recovery");
    setOpen(true);
    setError("");
    setMessage("");
  }, [passwordRecovery]);

  const clearFeedback = () => {
    setError("");
    setMessage("");
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    clearFeedback();
  };

  const submit = async (event) => {
    event.preventDefault();
    clearFeedback();
    setBusy(true);
    try {
      if (mode === "recovery") {
        await updatePassword(password);
        setOpen(false);
      } else if (mode === "signup") {
        const data = await signUp(email.trim(), password);
        if (data.session) setOpen(false);
        else setMessage("Check your inbox to confirm your email, then sign in.");
      } else {
        await signInWithPassword(email.trim(), password);
        setOpen(false);
      }
    } catch (authError) {
      setError(friendlyError(authError));
    } finally {
      setBusy(false);
    }
  };

  const googleLogin = async () => {
    clearFeedback();
    setBusy(true);
    try {
      await signInWithGoogle();
    } catch (authError) {
      setError(friendlyError(authError));
      setBusy(false);
    }
  };

  const resetPassword = async () => {
    clearFeedback();
    if (!email.trim()) {
      setError("Enter your email first, then request a reset link.");
      return;
    }
    setBusy(true);
    try {
      await sendPasswordReset(email.trim());
      setMessage("Password reset link sent. Check your inbox.");
    } catch (authError) {
      setError(friendlyError(authError));
    } finally {
      setBusy(false);
    }
  };

  const logout = async () => {
    setBusy(true);
    try {
      await signOut();
      setOpen(false);
    } catch (authError) {
      setError(friendlyError(authError));
    } finally {
      setBusy(false);
    }
  };

  const displayName = user?.user_metadata?.full_name || user?.email?.split("@")[0] || "PixelBoost member";

  return (
    <>
      <button className={`account-trigger${user ? " is-signed-in" : ""}`} type="button" onClick={() => setOpen(true)} aria-label={user ? `Open account for ${user.email}` : "Sign in or create an account"}>
        <UserRound size={17} />
        <span>{loading ? "Loading" : user ? displayName : "Sign in"}</span>
      </button>
      {open && createPortal(
        <div className="account-modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setOpen(false);
        }}>
          <section className="account-modal" role="dialog" aria-modal="true" aria-labelledby="account-modal-title">
            <button className="account-modal__close" type="button" onClick={() => setOpen(false)} aria-label="Close account"><X size={19} /></button>
            {user && !passwordRecovery ? (
              <div className="account-profile">
                <span className="account-avatar">{displayName.slice(0, 1).toUpperCase()}</span>
                <span className="eyebrow">Your account</span>
                <h2 id="account-modal-title">Welcome, {displayName}</h2>
                <p>{user.email}</p>
                <div className="account-benefit"><ShieldCheck size={19} /><span><b>Account credits enabled</b><small>Your balance follows you across signed-in devices.</small></span></div>
                {error && <div className="error-message" role="alert">{error}</div>}
                <button className="button button--ghost account-logout" type="button" onClick={logout} disabled={busy}><LogOut size={17} /> {busy ? "Signing out…" : "Sign out"}</button>
              </div>
            ) : (
              <>
                <span className="account-modal__icon"><UserRound size={24} /></span>
                <span className="eyebrow">PixelBoost account</span>
                <h2 id="account-modal-title">{mode === "recovery" ? "Choose a new password" : mode === "signup" ? "Create your free account" : "Welcome back"}</h2>
                <p>{mode === "recovery" ? "Enter a secure new password for your PixelBoost account." : mode === "signup" ? "Keep your daily credits synced across your devices." : "Sign in to continue with your saved credit balance."}</p>
                {!configured ? (
                  <div className="account-setup-message"><ShieldCheck size={19} /><span><b>Account setup in progress</b><small>Free tools remain available without signing in.</small></span></div>
                ) : (
                  <>
                    {mode !== "recovery" && googleAuthEnabled && <button className="google-button" type="button" onClick={googleLogin} disabled={busy}><span>G</span> Continue with Google</button>}
                    {mode !== "recovery" && googleAuthEnabled && <div className="account-divider"><span>or continue with email</span></div>}
                    <form className="account-form" onSubmit={submit}>
                      {mode !== "recovery" && <label htmlFor="account-email"><span><Mail size={15} /> Email address</span><input id="account-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required /></label>}
                      <label htmlFor="account-password"><span>{mode === "recovery" ? "New password" : "Password"}</span><input id="account-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={mode === "signin" ? "current-password" : "new-password"} minLength="6" required /></label>
                      {mode === "signin" && <button className="account-forgot" type="button" onClick={resetPassword} disabled={busy}>Forgot password?</button>}
                      {error && <div className="error-message" role="alert">{error}</div>}
                      {message && <div className="success-message" role="status"><CheckCircle2 size={17} /> {message}</div>}
                      <button className="button" type="submit" disabled={busy}>{busy ? "Please wait…" : mode === "recovery" ? "Update password" : mode === "signup" ? "Create free account" : "Sign in"}</button>
                    </form>
                    {mode !== "recovery" && <p className="account-switch">{mode === "signup" ? "Already have an account?" : "New to PixelBoost?"} <button type="button" onClick={() => switchMode(mode === "signup" ? "signin" : "signup")}>{mode === "signup" ? "Sign in" : "Create account"}</button></p>}
                    {mode !== "recovery" && <p className="account-legal">By continuing, you agree to our <Link to="/terms" onClick={() => setOpen(false)}>Terms</Link> and <Link to="/privacy" onClick={() => setOpen(false)}>Privacy Policy</Link>.</p>}
                  </>
                )}
              </>
            )}
          </section>
        </div>,
        document.body,
      )}
    </>
  );
}

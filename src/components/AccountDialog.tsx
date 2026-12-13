import { useRef, useState } from "react";
import { describeUser, type AuthState } from "../hooks/useAuth";
import { useModalBehavior } from "../hooks/useModalBehavior";

function GoogleIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" width="18" height="18">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.93c-.58 2.96-2.25 5.48-4.73 7.18l7.62 5.91c4.45-4.11 7.16-10.16 7.16-17.56Z" />
      <path fill="#FBBC05" d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19a23.9 23.9 0 0 0 0 21.56l7.98-6.19Z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.89l-7.62-5.91c-2.12 1.42-4.84 2.26-8.28 2.26-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
      <path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.08c-3.1.67-3.76-1.32-3.76-1.32-.5-1.29-1.24-1.63-1.24-1.63-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.15 1.71 1.15.99 1.7 2.6 1.21 3.23.92.1-.72.39-1.21.7-1.49-2.47-.28-5.07-1.24-5.07-5.5 0-1.22.44-2.22 1.15-3-.12-.28-.5-1.42.11-2.96 0 0 .94-.3 3.05 1.14a10.6 10.6 0 0 1 5.55 0c2.11-1.44 3.05-1.14 3.05-1.14.61 1.54.23 2.68.11 2.96.72.78 1.15 1.78 1.15 3 0 4.27-2.6 5.21-5.08 5.49.4.35.75 1.02.75 2.06v3.06c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z" />
    </svg>
  );
}

export default function AccountDialog({ auth, onClose }: { auth: AuthState; onClose: () => void }) {
  const ref = useRef<HTMLElement>(null);
  useModalBehavior(ref, true, onClose);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const { user, mode, busy, configured, message } = auth;
  const profile = user ? describeUser(user) : null;

  return (
    <div
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(20,30,23,.55)", display: "grid", placeItems: "center", padding: 18 }}
    >
      <section
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="nourish-auth-title"
        style={{ width: "min(100%,430px)", background: "#fff", color: "#24352b", padding: "clamp(24px,5vw,40px)", borderRadius: 18, boxShadow: "0 20px 70px #0003", position: "relative" }}
      >
        <button type="button" aria-label="Close" onClick={onClose} style={{ position: "absolute", right: 18, top: 16 }}>
          ✕
        </button>
        <span className="eyebrow">YOUR PRIVATE FOOD JOURNAL</span>
        {user && profile ? (
          <>
            <div className="nourish-profile">
              {profile.avatarUrl ? (
                <img className="nourish-avatar" src={profile.avatarUrl} alt={profile.displayName} referrerPolicy="no-referrer" />
              ) : (
                <div className="nourish-avatar nourish-avatar-fallback">{profile.initials}</div>
              )}
              <div className="nourish-profile-copy">
                <h2 id="nourish-auth-title">Welcome, {profile.displayName}.</h2>
                <p>{user.email}</p>
                <span>Signed in with {profile.providerName}</span>
              </div>
            </div>
            <div className="nourish-account-details">
              <strong>Account overview</strong>
              <p><span>Name</span>{profile.displayName}</p>
              <p><span>Email</span>{user.email || "Not provided"}</p>
              <p><span>Email verified</span>{user.email_confirmed_at ? "Yes" : "Not confirmed"}</p>
              <p><span>Sign-in method</span>{profile.providerName}</p>
              {profile.githubUsername && <p><span>GitHub username</span>@{profile.githubUsername}</p>}
            </div>
            <button className="account-submit" onClick={() => void auth.signOut()}>Sign out</button>
          </>
        ) : (
          <>
            <h2 id="nourish-auth-title" style={{ fontSize: 30, margin: "14px 0" }}>
              {mode === "login" ? "Welcome back." : "Create your account."}
            </h2>
            <div role="group" aria-label="Account action" style={{ display: "flex", gap: 20, borderBottom: "1px solid #e5e9e4", marginBottom: 20 }}>
              <button type="button" aria-pressed={mode === "login"} onClick={() => auth.changeMode("login")}>Log in</button>
              <button type="button" aria-pressed={mode === "signup"} onClick={() => auth.changeMode("signup")}>Sign up</button>
            </div>
            <form onSubmit={(event) => void auth.submit(event, { email, password, fullName })} style={{ display: "grid", gap: 12 }}>
              {mode === "signup" && <input aria-label="Full name" placeholder="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} required />}
              <input aria-label="Email address" type="email" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} required />
              <input aria-label="Password" type="password" placeholder="Password (8+ characters)" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} required />
              <button className="account-submit" disabled={busy || !configured}>
                {busy ? "Please wait…" : mode === "login" ? "Log in" : "Create account"}
              </button>
              <p style={{ textAlign: "center", fontSize: 11, color: "#7a817b", margin: "4px 0" }}>OR CONTINUE WITH</p>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <button type="button" className="account-submit" disabled={busy || !configured} onClick={() => void auth.signInWithProvider("google")}><GoogleIcon /> Google</button>
                <button type="button" className="account-submit" disabled={busy || !configured} onClick={() => void auth.signInWithProvider("github")}><GitHubIcon /> GitHub</button>
              </div>
            </form>
          </>
        )}
        {message && <p role="status" style={{ fontSize: 13, marginTop: 14 }}>{message}</p>}
        {!configured && (
          <p style={{ fontSize: 12, color: "#a05e35", marginTop: 14 }}>
            Accounts are optional and not configured for this deployment. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable sign-in. The journal works fully without one.
          </p>
        )}
      </section>
    </div>
  );
}

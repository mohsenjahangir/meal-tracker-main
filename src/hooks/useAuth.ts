import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { User } from "@supabase/supabase-js";
import { getAuthClient } from "../lib/supabase";

export type AuthMode = "login" | "signup";

export function useAuth() {
  const supabase = getAuthClient();
  const [user, setUser] = useState<User | null>(null);
  const [mode, setMode] = useState<AuthMode>("login");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    let cancelled = false;
    void supabase.auth.getUser().then(({ data }) => {
      if (!cancelled) setUser(data.user);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    return () => {
      cancelled = true;
      data.subscription.unsubscribe();
    };
  }, [supabase]);

  const changeMode = useCallback((next: AuthMode) => {
    setMode(next);
    setMessage("");
  }, []);

  const submit = useCallback(
    async (event: FormEvent<HTMLFormElement>, fields: { email: string; password: string; fullName: string }) => {
      event.preventDefault();
      if (!supabase) return;
      setBusy(true);
      setMessage("");
      const result =
        mode === "signup"
          ? await supabase.auth.signUp({ email: fields.email, password: fields.password, options: { data: { full_name: fields.fullName } } })
          : await supabase.auth.signInWithPassword({ email: fields.email, password: fields.password });
      setBusy(false);
      if (result.error) setMessage(result.error.message);
      else setMessage(mode === "signup" && !result.data.session ? "Check your inbox to confirm your email." : "You're signed in.");
    },
    [supabase, mode],
  );

  const signInWithProvider = useCallback(
    async (provider: "google" | "github") => {
      if (!supabase) return;
      setBusy(true);
      setMessage("");
      const { error } = await supabase.auth.signInWithOAuth({ provider, options: { redirectTo: window.location.origin } });
      if (error) {
        setBusy(false);
        setMessage(error.message);
      }
    },
    [supabase],
  );

  const signOut = useCallback(async () => {
    if (supabase) await supabase.auth.signOut();
    setMessage("Signed out.");
  }, [supabase]);

  return { configured: Boolean(supabase), user, mode, message, busy, changeMode, submit, signInWithProvider, signOut };
}

export type AuthState = ReturnType<typeof useAuth>;

export function describeUser(user: NonNull<AuthState["user"]>) {
  const metadata = user.user_metadata ?? {};
  const displayName: string =
    metadata.full_name || metadata.name || metadata.user_name || metadata.preferred_username || user.email?.split("@")[0] || "there";
  const provider = String(user.app_metadata?.provider || "email");
  return {
    displayName,
    avatarUrl: (metadata.avatar_url || metadata.picture || metadata.avatar || "") as string,
    providerName: provider === "google" ? "Google" : provider === "github" ? "GitHub" : "Email and password",
    githubUsername: (metadata.user_name || "") as string,
    initials: displayName.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "N",
  };
}

type NonNull<T> = Exclude<T, null>;

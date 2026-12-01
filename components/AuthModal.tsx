"use client";

import { useEffect, useState, type FormEvent } from "react";
import useAuthModal, { type AuthView } from "@/hooks/useAuthModal";
import { browserClient } from "@/lib/supabase/browser";
import { publicKey, serviceUrl } from "@/lib/supabase/config";
import Input from "./Input";
import Button from "./Button";
import Modal from "./Modal";

const labels = {
  login: { title: "Log in", detail: "Continue to your music library.", submit: "Log in" },
  signup: { title: "Create your account", detail: "Save your favorites and upload music.", submit: "Create account" },
  join: { title: "Sign up with an email link", detail: "Open the link to choose your password.", submit: "Send sign-up link" },
  magic: { title: "Email me a login link", detail: "Enter the email address for your account.", submit: "Send login link" },
  forgot: { title: "Reset your password", detail: "We’ll email you a link to choose a new password.", submit: "Send reset link" },
};
const providers = ["github", "apple"] as const;
type Provider = typeof providers[number];
const providerName = { github: "GitHub", apple: "Apple" };

function errorText(cause: unknown) {
  if (!(cause instanceof Error)) return "Please try again.";
  if (("code" in cause && cause.code === "over_email_send_rate_limit") || cause.message === "email rate limit exceeded") {
    return "The hourly email limit has been reached. Try again in an hour, or use another sign-in method.";
  }
  return /fetch|network|load failed/i.test(cause.message)
    ? "The account service could not be reached. Please try again."
    : cause.message;
}

function AuthForm({ initialView, expired }: { initialView: AuthView; expired: boolean }) {
  const { onClose } = useAuthModal();
  const [view, setView] = useState(initialView);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState(expired ? "This link has expired or could not be verified. Request a new link here and open the latest email in this browser." : "");
  const [enabled, setEnabled] = useState<Provider[]>([]);
  const [confirmEmail, setConfirmEmail] = useState(false);
  const label = labels[view];
  const passwordRequired = view === "login" || view === "signup";

  useEffect(() => {
    const cancel = new AbortController();
    fetch(serviceUrl + "/auth/v1/settings", { headers: { apikey: publicKey }, signal: cancel.signal })
      .then(async response => {
        if (!response.ok) return;
        const settings = await response.json();
        if (!cancel.signal.aborted) setEnabled(providers.filter(p => settings.external?.[p]));
      }).catch(() => {});
    return () => cancel.abort();
  }, []);

  function switchView(next: AuthView) {
    setView(next);
    setError("");
    setNotice("");
    setConfirmEmail(false);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const password = String(new FormData(event.currentTarget).get("password") ?? "");
    const address = email.trim();
    const callback = window.location.origin + "/auth/callback";
    const auth = browserClient().auth;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      if (view === "login") {
        const { error } = await auth.signInWithPassword({ email: address, password });
        if (error) throw error;
        onClose();
      } else if (view === "signup") {
        if (confirmEmail) {
          const { error } = await auth.resend({ type: "signup", email: address, options: { emailRedirectTo: callback } });
          if (error) throw error;
        } else {
          const { data, error } = await auth.signUp({ email: address, password, options: { emailRedirectTo: callback } });
          if (error) throw error;
          if (data.session) { onClose(); return; }
        }
        setConfirmEmail(true);
        setNotice("Check your inbox for a confirmation link. Open it in this browser, then return to your music.");
      } else {
        const { error } = view === "forgot"
          ? await auth.resetPasswordForEmail(address, { redirectTo: callback + "?flow=reset" })
          : await auth.signInWithOtp({ email: address, options: { emailRedirectTo: view === "join" ? callback + "?flow=reset" : callback, shouldCreateUser: view === "join" } });
        if (error) throw error;
        setNotice("Check your inbox and open the link in this browser.");
      }
    } catch (cause) {
      setError(errorText(cause));
    } finally { setBusy(false); }
  }

  async function signInWithProvider(provider: Provider) {
    setBusy(true);
    setError("");
    try {
      const { error } = await browserClient().auth.signInWithOAuth({ provider, options: { redirectTo: location.origin + "/auth/callback" } });
      if (error) throw error;
    } catch (cause) {
      setError(errorText(cause));
      setBusy(false);
    }
  }

  return <Modal title={label.title} description={label.detail} isOpen onChange={open => { if (!open) onClose(); }}>
    <form onSubmit={submit} className="space-y-4">
      <label className="block text-sm font-medium">Email
        <Input className="mt-2" name="email" type="email" autoComplete="username" required value={email}
          readOnly={confirmEmail} onChange={event => setEmail(event.target.value)} />
      </label>
      {passwordRequired && !confirmEmail && <label className="block text-sm font-medium">Password
        <Input key={view} className="mt-2" name="password" type="password" required minLength={view === "signup" ? 8 : undefined}
          autoComplete={view === "signup" ? "new-password" : "current-password"} />
      </label>}
      {error && <p role="alert" className="text-sm text-rose-200">{error}</p>}
      {notice && <p role="status" className="text-sm text-neutral-200">{notice}</p>}
      <Button type="submit" disabled={busy}>{busy ? "Please wait…" : confirmEmail ? "Resend confirmation" : label.submit}</Button>
    </form>
    <div className="mt-4 flex flex-col gap-3 text-sm text-neutral-300">
      {view === "signup" && !confirmEmail && <button disabled={busy} onClick={() => switchView("join")}>Sign up with an email link</button>}
      {view === "login" && <>
        <button disabled={busy} onClick={() => switchView("forgot")}>Forgot password?</button>
        <button disabled={busy} onClick={() => switchView("magic")}>Log in with an email link</button>
      </>}
      {passwordRequired && enabled.map(provider =>
        <button disabled={busy} key={provider} onClick={() => signInWithProvider(provider)}>Continue with {providerName[provider]}</button>)}
      <button disabled={busy} className="underline" onClick={() => switchView(view === "login" ? "signup" : "login")}>
        {view === "login" ? "Create an account" : "Back to log in"}
      </button>
    </div>
  </Modal>;
}

export default function AuthModal() {
  const { view, isOpen, onOpen } = useAuthModal();
  const [expired, setExpired] = useState(false);
  useEffect(() => {
    function handleEmailLinkError() {
      const url = new URL(location.href);
      const fragment = new URLSearchParams(url.hash.slice(1));
      const expiredQuery = url.searchParams.get("error_code") === "otp_expired";
      const expiredFragment = fragment.get("error_code") === "otp_expired";
      if (url.searchParams.get("auth") !== "expired" && !expiredQuery && !expiredFragment) return;
      url.searchParams.delete("auth");
      if (expiredQuery) {
        for (const key of ["error", "error_code", "error_description"]) url.searchParams.delete(key);
      }
      if (expiredFragment) url.hash = "";
      history.replaceState(history.state, "", url);
      onOpen("login");
      setExpired(true);
    }
    handleEmailLinkError();
    window.addEventListener("hashchange", handleEmailLinkError);
    return () => window.removeEventListener("hashchange", handleEmailLinkError);
  }, [onOpen]);
  useEffect(() => useAuthModal.subscribe((state, prev) => {
    if (prev.isOpen && !state.isOpen) setExpired(false);
  }), []);
  return isOpen ? <AuthForm key={view} initialView={view} expired={expired} /> : null;
}

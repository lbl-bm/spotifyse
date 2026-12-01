"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Button from "@/components/Button";
import Input from "@/components/Input";
import { browserClient } from "@/lib/supabase/browser";
import { useUser } from "@/hooks/useUser";

export default function PasswordPage() {
  const { user, isLoading } = useUser();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const password = String(new FormData(event.currentTarget).get("password"));
    setBusy(true);
    try {
      const result = await browserClient().auth.updateUser({ password });
      if (result.error) setError(result.error.message);
      else { router.replace("/"); router.refresh(); }
    } catch {
      setError("The account service could not be reached. Please try again.");
    } finally { setBusy(false); }
  }

  return <main className="mx-auto max-w-md p-6">
    <h1 className="mb-5 text-2xl font-bold">Choose a new password</h1>
    {isLoading ? <p>Checking your link…</p> : user ?
      <form className="space-y-4" onSubmit={submit}>
        <input type="text" name="username" autoComplete="username" value={user.email ?? ""} hidden readOnly />
        <label className="block">New password
          <Input name="password" type="password" autoComplete="new-password" minLength={8} required />
        </label>
        {error && <p role="alert">{error}</p>}
        <Button type="submit" disabled={busy}>Save password</Button>
      </form> : <p>Open your most recent recovery email in the browser where you requested it.</p>}
    <Link className="mt-5 inline-block underline" href="/">Return to music</Link>
  </main>;
}

"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Card, Field } from "@/components/ui";
import { ApiError } from "@/lib/api";
import { useSession } from "@/lib/session";

export default function LoginPage() {
  const { signIn, signUp } = useSession();
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (mode === "register") {
        await signUp({ fullName: fullName.trim(), email: email.trim(), password });
        router.replace("/dashboard");
      } else {
        const { hasBusiness } = await signIn(email.trim(), password);
        router.replace(hasBusiness ? "/dashboard" : "/dashboard");
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not reach the server. Is the backend running?");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <Card className="w-full max-w-sm p-7">
        <div className="mb-5 flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--color-brand)] text-lg font-bold text-white">
            k
          </span>
          <span className="text-lg font-bold">kiranaAI</span>
        </div>
        <h1 className="text-xl font-bold">{mode === "login" ? "Welcome back" : "Create your account"}</h1>
        <p className="mt-1 text-sm text-[var(--color-muted)]">
          {mode === "login" ? "Sign in to your workspace" : "Start managing your business"}
        </p>

        <form onSubmit={submit} className="mt-5 space-y-3">
          {mode === "register" ? (
            <Field label="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your name" />
          ) : null}
          <Field label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          <Field
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={mode === "register" ? "At least 8 characters" : "Your password"}
          />
          {error ? <p className="text-sm text-[var(--color-danger)]">{error}</p> : null}
          <Button type="submit" disabled={busy} className="w-full">
            {busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}
          </Button>
        </form>

        <button
          onClick={() => setMode(mode === "login" ? "register" : "login")}
          className="mt-4 w-full text-center text-sm text-[var(--color-brand)]"
        >
          {mode === "login" ? "Create an account instead" : "I already have an account"}
        </button>
      </Card>
    </div>
  );
}

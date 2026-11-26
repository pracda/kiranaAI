"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Shell } from "@/components/Shell";
import { Button, Card, Field } from "@/components/ui";
import { ApiError } from "@/lib/api";
import { useSession } from "@/lib/session";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { status, businesses } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "signedOut") router.replace("/login");
  }, [status, router]);

  if (status === "loading") {
    return <div className="flex min-h-screen items-center justify-center text-[var(--color-muted)]">Loading…</div>;
  }
  if (status === "signedOut") return null;
  if (businesses.length === 0) return <CreateFirstBusiness />;

  return <Shell>{children}</Shell>;
}

function CreateFirstBusiness() {
  const { createBusiness } = useSession();
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setError(null);
    setBusy(true);
    try {
      await createBusiness({ name: name.trim() || "My Business", address: location.trim() || undefined });
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not create the business.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <Card className="w-full max-w-md p-6">
        <h1 className="text-xl font-bold">Set up your business</h1>
        <p className="mt-1 text-sm text-[var(--color-muted)]">Tell us a little about your business.</p>
        <div className="mt-4 space-y-3">
          <Field label="Business name" placeholder="e.g. Mero Kirana" value={name} onChange={(e) => setName(e.target.value)} />
          <Field label="Location" placeholder="Municipality, district" value={location} onChange={(e) => setLocation(e.target.value)} />
          {error ? <p className="text-sm text-[var(--color-danger)]">{error}</p> : null}
          <Button onClick={submit} disabled={busy || name.trim().length < 2} className="w-full">
            {busy ? "Creating…" : "Create my business"}
          </Button>
        </div>
      </Card>
    </div>
  );
}

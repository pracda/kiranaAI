"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useSession } from "@/lib/session";

export default function Home() {
  const { status } = useSession();
  const router = useRouter();
  useEffect(() => {
    if (status === "signedIn") router.replace("/dashboard");
    else if (status === "signedOut") router.replace("/login");
  }, [status, router]);
  return <div className="flex min-h-screen items-center justify-center text-[var(--color-muted)]">Loading…</div>;
}

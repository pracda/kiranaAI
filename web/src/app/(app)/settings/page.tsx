"use client";

import { useRouter } from "next/navigation";
import { Button, Card, PageTitle } from "@/components/ui";
import { useSession } from "@/lib/session";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-b border-[var(--color-line)] px-5 py-4 last:border-0">
      <span className="font-medium">{label}</span>
      <span className="text-sm text-[var(--color-muted)]">{value}</span>
    </div>
  );
}

export default function SettingsPage() {
  const { user, currentBusiness, signOut } = useSession();
  const router = useRouter();

  return (
    <div>
      <PageTitle title="Settings" subtitle="Manage your account and business" />
      <Card>
        <Row label="Account" value={user?.email ?? ""} />
        <Row label="Name" value={user?.fullName ?? ""} />
        <Row label="Business" value={currentBusiness?.name ?? ""} />
        <Row label="Category" value={currentBusiness?.category ?? "—"} />
        <Row label="Currency · timezone" value={`${currentBusiness?.currency ?? "NPR"} · ${currentBusiness?.timezone ?? "Asia/Kathmandu"}`} />
        <Row label="Role" value={currentBusiness?.role ?? "OWNER"} />
      </Card>
      <div className="mt-6">
        <Button
          variant="secondary"
          onClick={() => {
            signOut();
            router.replace("/login");
          }}
        >
          Sign out
        </Button>
      </div>
    </div>
  );
}

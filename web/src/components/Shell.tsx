"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useSession } from "@/lib/session";

const NAV = [
  { href: "/dashboard", label: "Overview" },
  { href: "/ai", label: "AI Assistant" },
  { href: "/sales", label: "Sales" },
  { href: "/inventory", label: "Inventory" },
  { href: "/customers", label: "Customers" },
  { href: "/credit", label: "Credit / Udhar" },
  { href: "/suppliers", label: "Suppliers" },
  { href: "/purchases", label: "Purchases" },
  { href: "/expenses", label: "Expenses" },
  { href: "/reports", label: "Reports" },
];
const SECONDARY = [
  { href: "/subscription", label: "Subscription" },
  { href: "/settings", label: "Settings" },
];

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, businesses, currentBusiness, selectBusiness, signOut } = useSession();
  const [switcherOpen, setSwitcherOpen] = useState(false);

  const linkClass = (href: string) => {
    const active = pathname === href;
    return `block rounded-lg px-3 py-2 text-sm ${
      active
        ? "bg-[var(--color-brand-tint)] font-semibold text-[var(--color-brand-dark)]"
        : "text-[var(--color-ink)] hover:bg-[var(--color-canvas)]"
    }`;
  };

  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-60 shrink-0 flex-col border-r border-[var(--color-line)] bg-white md:flex">
        <div className="flex items-center gap-2 px-5 py-4">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-brand)] font-bold text-white">
            k
          </span>
          <span className="font-bold">kiranaAI</span>
        </div>
        <nav className="flex-1 space-y-1 px-3 py-2">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className={linkClass(n.href)}>
              {n.label}
            </Link>
          ))}
          <div className="my-2 border-t border-[var(--color-line)]" />
          {SECONDARY.map((n) => (
            <Link key={n.href} href={n.href} className={linkClass(n.href)}>
              {n.label}
            </Link>
          ))}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-[var(--color-line)] bg-white px-6 py-3">
          <div className="relative">
            <button
              onClick={() => setSwitcherOpen((o) => !o)}
              className="flex items-center gap-2 rounded-lg border border-[var(--color-line-strong)] px-3 py-1.5 text-sm"
            >
              <span className="font-medium">{currentBusiness?.name ?? "Select business"}</span>
              <span className="text-xs text-[var(--color-muted)]">
                {currentBusiness?.address ? `· ${currentBusiness.address}` : ""} ▾
              </span>
            </button>
            {switcherOpen ? (
              <div className="absolute z-10 mt-1 w-56 rounded-lg border border-[var(--color-line)] bg-white p-1 shadow-lg">
                {businesses.map((b) => (
                  <button
                    key={b.id}
                    onClick={() => {
                      selectBusiness(b.id);
                      setSwitcherOpen(false);
                    }}
                    className="block w-full rounded-md px-3 py-2 text-left text-sm hover:bg-[var(--color-canvas)]"
                  >
                    {b.name}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm text-[var(--color-muted)]">{user?.fullName}</span>
            <button
              onClick={() => {
                signOut();
                router.replace("/login");
              }}
              className="text-sm text-[var(--color-muted)] hover:text-[var(--color-ink)]"
            >
              Sign out
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}

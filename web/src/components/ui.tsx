"use client";

import { ReactNode } from "react";

export function formatGrouped(value: number): string {
  const r = Math.round(value);
  const neg = r < 0;
  const d = Math.abs(r).toString();
  let out: string;
  if (d.length <= 3) out = d;
  else {
    const last3 = d.slice(-3);
    const rest = d.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
    out = `${rest},${last3}`;
  }
  return neg ? `-${out}` : out;
}
export const npr = (v: number) => `NPR ${formatGrouped(v)}`;

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-xl border border-[var(--color-line)] bg-[var(--color-card)] ${className}`}>
      {children}
    </div>
  );
}

export function StatCard({
  label,
  value,
  caption,
  tone = "muted",
}: {
  label: string;
  value: string;
  caption?: string;
  tone?: "muted" | "warn" | "brand";
}) {
  const toneClass =
    tone === "warn" ? "text-[var(--color-warn)]" : tone === "brand" ? "text-[var(--color-brand)]" : "text-[var(--color-muted)]";
  return (
    <Card className="p-4">
      <div className="text-sm text-[var(--color-muted)]">{label}</div>
      <div className="mt-1 text-2xl font-bold">{value}</div>
      {caption ? <div className={`mt-1 text-xs ${toneClass}`}>{caption}</div> : null}
    </Card>
  );
}

type BtnProps = {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "ghost";
  type?: "button" | "submit";
  disabled?: boolean;
  className?: string;
};
export function Button({ children, onClick, variant = "primary", type = "button", disabled, className = "" }: BtnProps) {
  const base = "inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold transition disabled:opacity-50";
  const styles =
    variant === "primary"
      ? "bg-[var(--color-brand)] text-white hover:bg-[var(--color-brand-dark)]"
      : variant === "secondary"
        ? "border border-[var(--color-line-strong)] bg-white text-[var(--color-ink)] hover:bg-[var(--color-canvas)]"
        : "text-[var(--color-ink)] hover:bg-[var(--color-canvas)]";
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`${base} ${styles} ${className}`}>
      {children}
    </button>
  );
}

export function PageTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex items-start justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold">{title}</h1>
        {subtitle ? <p className="mt-1 text-sm text-[var(--color-muted)]">{subtitle}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function StatusPill({ text, tone }: { text: string; tone: "warn" | "danger" | "brand" | "muted" }) {
  const map = {
    warn: "bg-[var(--color-warn-tint)] text-[var(--color-warn)]",
    danger: "bg-[#fbece6] text-[var(--color-danger)]",
    brand: "bg-[var(--color-brand-tint)] text-[var(--color-brand-dark)]",
    muted: "bg-[var(--color-canvas)] text-[var(--color-muted)]",
  };
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${map[tone]}`}>{text}</span>;
}

export function Field({
  label,
  ...props
}: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-[var(--color-muted)]">{label}</span>
      <input
        {...props}
        className="w-full rounded-lg border border-[var(--color-line)] bg-white px-3 py-2.5 text-sm outline-none focus:border-[var(--color-brand)]"
      />
    </label>
  );
}

export function EmptyRow({ text }: { text: string }) {
  return <div className="py-8 text-center text-sm text-[var(--color-muted)]">{text}</div>;
}

export function Table({
  head,
  loading,
  empty,
  emptyText = "Nothing here yet.",
  children,
}: {
  head: string[];
  loading?: boolean;
  empty?: boolean;
  emptyText?: string;
  children: ReactNode;
}) {
  return (
    <Card className="overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-[var(--color-line)] text-left text-[var(--color-muted)]">
            {head.map((h) => (
              <th key={h} className="px-4 py-3 font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--color-line)]">{children}</tbody>
      </table>
      {loading ? <EmptyRow text="Loading…" /> : empty ? <EmptyRow text={emptyText} /> : null}
    </Card>
  );
}

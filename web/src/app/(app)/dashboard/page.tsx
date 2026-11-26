"use client";

import Link from "next/link";
import { Button, Card, EmptyRow, npr, PageTitle, StatCard, StatusPill } from "@/components/ui";
import { useProducts, useReportSummary, useSales } from "@/lib/hooks";

export default function DashboardPage() {
  const report = useReportSummary("TODAY");
  const products = useProducts();
  const sales = useSales();

  const r = report.data;
  const lowStock = (products.data ?? []).filter((p) => p.status !== "IN_STOCK");
  const recent = (sales.data ?? []).slice(0, 5);

  return (
    <div>
      <PageTitle title="Namaste 👋" subtitle="Here's how your business is doing today" />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Sales today" value={npr(r?.sales ?? 0)} caption={`${r?.salesCount ?? 0} sales`} />
        <StatCard label="Expenses" value={npr(r?.expenses ?? 0)} caption="Today" />
        <StatCard label="Gross profit*" value={npr(r?.grossProfit ?? 0)} caption="Estimated" tone="brand" />
        <StatCard label="Customer credit" value={npr(r?.creditOutstanding ?? 0)} caption="Outstanding" tone="warn" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-bold">Inventory alerts</h2>
            <StatusPill text={`${lowStock.length} low stock`} tone="warn" />
          </div>
          {lowStock.length === 0 ? (
            <EmptyRow text="Stock levels look healthy." />
          ) : (
            <ul className="divide-y divide-[var(--color-line)]">
              {lowStock.slice(0, 5).map((p) => (
                <li key={p.id} className="flex items-center justify-between py-2.5 text-sm">
                  <span>
                    {p.name} · {p.unit}
                  </span>
                  <span className={p.status === "OUT_OF_STOCK" ? "font-semibold text-[var(--color-danger)]" : "font-semibold text-[var(--color-warn)]"}>
                    {p.status === "OUT_OF_STOCK" ? "Out of stock" : `${p.stock} left`}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <Link href="/inventory" className="mt-3 inline-block text-sm text-[var(--color-brand)]">
            View inventory →
          </Link>
        </Card>

        <Card className="p-5">
          <h2 className="mb-3 font-bold">Recent sales</h2>
          {recent.length === 0 ? (
            <EmptyRow text="No sales recorded yet." />
          ) : (
            <ul className="divide-y divide-[var(--color-line)]">
              {recent.map((s) => (
                <li key={s.id} className="flex items-center justify-between py-2.5 text-sm">
                  <span>
                    {s.customerName ?? "Walk-in customer"}{" "}
                    <span className="text-[var(--color-muted)]">· {s.paymentMethod}</span>
                  </span>
                  <span className="font-semibold">{npr(s.total)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card className="mt-6 flex items-center justify-between bg-[var(--color-brand-tint)] p-5">
        <div>
          <h2 className="font-bold">Ask your AI manager</h2>
          <p className="text-sm text-[var(--color-brand-dark)] italic">&quot;Aaja ko sales kati bhayo?&quot;</p>
        </div>
        <Link href="/ai">
          <Button>Open AI Assistant</Button>
        </Link>
      </Card>

      <p className="mt-4 text-center text-xs text-[var(--color-subtle)]">
        *Gross profit is an estimate, not a finalized accounting statement.
      </p>
    </div>
  );
}

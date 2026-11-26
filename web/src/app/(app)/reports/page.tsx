"use client";

import { useState } from "react";
import { Card, npr, PageTitle, StatCard } from "@/components/ui";
import { useReportSummary } from "@/lib/hooks";

const PERIODS = [
  { label: "This month", value: "THIS_MONTH" },
  { label: "This week", value: "THIS_WEEK" },
  { label: "Last month", value: "LAST_MONTH" },
  { label: "This year", value: "THIS_YEAR" },
];

export default function ReportsPage() {
  const [period, setPeriod] = useState("THIS_MONTH");
  const { data } = useReportSummary(period);
  const trend = data?.salesTrend ?? [];
  const max = Math.max(1, ...trend.map((t) => t.value));

  return (
    <div>
      <PageTitle title="Reports" subtitle="Understand your business performance" />

      <div className="mb-6 flex gap-2">
        {PERIODS.map((p) => (
          <button
            key={p.value}
            onClick={() => setPeriod(p.value)}
            className={`rounded-full border px-3 py-1.5 text-sm ${
              period === p.value
                ? "border-[var(--color-brand)] bg-[var(--color-brand-tint)] font-semibold text-[var(--color-brand-dark)]"
                : "border-[var(--color-line)] bg-white"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Sales" value={npr(data?.sales ?? 0)} caption={`${data?.salesCount ?? 0} sales`} />
        <StatCard label="Expenses" value={npr(data?.expenses ?? 0)} caption="This period" />
        <StatCard label="Gross profit*" value={npr(data?.grossProfit ?? 0)} caption="Estimated" tone="brand" />
        <StatCard label="Credit outstanding" value={npr(data?.creditOutstanding ?? 0)} caption="Current" tone="warn" />
      </div>

      <Card className="mt-6 p-5">
        <h2 className="mb-4 font-bold">Sales trend (7 days)</h2>
        <div className="flex h-40 items-end justify-between gap-2">
          {trend.map((d, i) => (
            <div key={i} className="flex flex-1 flex-col items-center gap-2">
              <div className="w-3/5 rounded-t bg-[var(--color-brand)]" style={{ height: `${6 + (d.value / max) * 120}px` }} />
              <span className="text-xs text-[var(--color-muted)]">{d.label}</span>
            </div>
          ))}
        </div>
      </Card>

      <p className="mt-4 text-xs text-[var(--color-subtle)]">
        *Gross profit is a backend estimate (revenue minus cost of goods sold), not a finalized accounting statement.
      </p>
    </div>
  );
}

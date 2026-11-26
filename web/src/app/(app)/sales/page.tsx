"use client";

import { npr, PageTitle, StatCard, Table } from "@/components/ui";
import { useSales } from "@/lib/hooks";

export default function SalesPage() {
  const { data, isLoading } = useSales();
  const sales = data ?? [];
  const total = sales.reduce((a, s) => a + s.total, 0);

  return (
    <div>
      <PageTitle title="Sales" subtitle="Sales transactions" />
      <div className="mb-6 grid grid-cols-2 gap-4 sm:max-w-md">
        <StatCard label="Transactions" value={`${sales.length}`} caption="Recorded" />
        <StatCard label="Total" value={npr(total)} caption="This list" />
      </div>
      <Table head={["Customer", "Payment", "Credit", "Total"]} loading={isLoading} empty={!isLoading && sales.length === 0} emptyText="No sales yet.">
        {sales.map((s) => (
          <tr key={s.id}>
            <td className="px-4 py-3 font-medium">{s.customerName ?? "Walk-in customer"}</td>
            <td className="px-4 py-3 text-[var(--color-muted)]">{s.paymentMethod}</td>
            <td className="px-4 py-3 text-[var(--color-muted)]">{s.creditAmount > 0 ? npr(s.creditAmount) : "—"}</td>
            <td className="px-4 py-3 font-semibold">{npr(s.total)}</td>
          </tr>
        ))}
      </Table>
    </div>
  );
}

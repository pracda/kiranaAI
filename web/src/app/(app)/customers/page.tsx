"use client";

import { npr, PageTitle, StatCard, Table } from "@/components/ui";
import { useCustomers } from "@/lib/hooks";

export default function CustomersPage() {
  const { data, isLoading } = useCustomers();
  const customers = data ?? [];
  const withCredit = customers.filter((c) => c.outstandingBalance > 0).length;

  return (
    <div>
      <PageTitle title="Customers" subtitle="People who buy from you" />
      <div className="mb-6 grid grid-cols-2 gap-4 sm:max-w-md">
        <StatCard label="Total customers" value={`${customers.length}`} caption="Active" />
        <StatCard label="With credit" value={`${withCredit}`} caption="Customers" tone="warn" />
      </div>
      <Table head={["Customer", "Phone", "Outstanding"]} loading={isLoading} empty={!isLoading && customers.length === 0} emptyText="No customers yet.">
        {customers.map((c) => (
          <tr key={c.id}>
            <td className="px-4 py-3 font-medium">{c.name}</td>
            <td className="px-4 py-3 text-[var(--color-muted)]">{c.phone ?? "—"}</td>
            <td className={`px-4 py-3 font-semibold ${c.outstandingBalance > 0 ? "" : "text-[var(--color-muted)]"}`}>
              {npr(c.outstandingBalance)}
            </td>
          </tr>
        ))}
      </Table>
    </div>
  );
}

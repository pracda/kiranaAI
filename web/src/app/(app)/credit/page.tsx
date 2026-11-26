"use client";

import { npr, PageTitle, StatCard, StatusPill, Table } from "@/components/ui";
import { useCustomers } from "@/lib/hooks";

export default function CreditPage() {
  const { data, isLoading } = useCustomers();
  const customers = (data ?? []).filter((c) => c.outstandingBalance !== 0);
  const total = customers.reduce((a, c) => a + c.outstandingBalance, 0);

  return (
    <div>
      <PageTitle title="Credit / Udhar" subtitle="Customer credit and repayments" />
      <div className="mb-6 grid grid-cols-2 gap-4 sm:max-w-md">
        <StatCard label="Total outstanding" value={npr(total)} caption="Across customers" tone="warn" />
        <StatCard label="Customers owing" value={`${customers.length}`} caption="With balance" />
      </div>
      <Table head={["Customer", "Status", "Balance"]} loading={isLoading} empty={!isLoading && customers.length === 0} emptyText="No outstanding credit.">
        {customers.map((c) => (
          <tr key={c.id}>
            <td className="px-4 py-3 font-medium">{c.name}</td>
            <td className="px-4 py-3">
              <StatusPill text={c.outstandingBalance > 0 ? "Owes you" : "Advance"} tone={c.outstandingBalance > 0 ? "warn" : "brand"} />
            </td>
            <td className="px-4 py-3 font-semibold">{npr(c.outstandingBalance)}</td>
          </tr>
        ))}
      </Table>
    </div>
  );
}

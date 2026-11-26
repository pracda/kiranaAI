"use client";

import { npr, PageTitle, StatCard, Table } from "@/components/ui";
import { useExpenses } from "@/lib/hooks";

export default function ExpensesPage() {
  const { data, isLoading } = useExpenses();
  const expenses = data ?? [];
  const total = expenses.reduce((a, e) => a + e.amount, 0);

  return (
    <div>
      <PageTitle title="Expenses" subtitle="Track business spending" />
      <div className="mb-6 sm:max-w-xs">
        <StatCard label="Total" value={npr(total)} caption={`${expenses.length} expenses`} />
      </div>
      <Table head={["Expense", "Category", "Date", "Amount"]} loading={isLoading} empty={!isLoading && expenses.length === 0} emptyText="No expenses yet.">
        {expenses.map((e) => (
          <tr key={e.id}>
            <td className="px-4 py-3 font-medium">{e.title}</td>
            <td className="px-4 py-3 text-[var(--color-muted)]">{e.category ?? "—"}</td>
            <td className="px-4 py-3 text-[var(--color-muted)]">{e.incurredOn}</td>
            <td className="px-4 py-3 font-semibold">{npr(e.amount)}</td>
          </tr>
        ))}
      </Table>
    </div>
  );
}

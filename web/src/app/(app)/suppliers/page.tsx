"use client";

import { npr, PageTitle, Table } from "@/components/ui";
import { useSuppliers } from "@/lib/hooks";

export default function SuppliersPage() {
  const { data, isLoading } = useSuppliers();
  const suppliers = data ?? [];

  return (
    <div>
      <PageTitle title="Suppliers" subtitle="Manage your vendors" />
      <Table head={["Supplier", "Phone", "Balance"]} loading={isLoading} empty={!isLoading && suppliers.length === 0} emptyText="No suppliers yet.">
        {suppliers.map((s) => (
          <tr key={s.id}>
            <td className="px-4 py-3 font-medium">{s.name}</td>
            <td className="px-4 py-3 text-[var(--color-muted)]">{s.phone ?? "—"}</td>
            <td className={`px-4 py-3 font-semibold ${s.balance > 0 ? "" : "text-[var(--color-muted)]"}`}>{npr(s.balance)}</td>
          </tr>
        ))}
      </Table>
      <p className="mt-4 text-xs text-[var(--color-subtle)]">Balances are calculated from purchase and payment records.</p>
    </div>
  );
}

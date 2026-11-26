"use client";

import { npr, PageTitle, StatCard, StatusPill, Table } from "@/components/ui";
import { Purchase } from "@/lib/api";
import { usePurchases } from "@/lib/hooks";

const tone: Record<Purchase["status"], "brand" | "danger" | "warn"> = { PAID: "brand", DUE: "danger", PARTIAL: "warn" };
const label: Record<Purchase["status"], string> = { PAID: "Paid", DUE: "Due", PARTIAL: "Partial" };

export default function PurchasesPage() {
  const { data, isLoading } = usePurchases();
  const purchases = data ?? [];
  const total = purchases.reduce((a, p) => a + p.total, 0);

  return (
    <div>
      <PageTitle title="Purchases" subtitle="Stock bought from suppliers" />
      <div className="mb-6 sm:max-w-xs">
        <StatCard label="Total" value={npr(total)} caption={`${purchases.length} records`} />
      </div>
      <Table head={["Supplier", "Status", "Due", "Total"]} loading={isLoading} empty={!isLoading && purchases.length === 0} emptyText="No purchases yet.">
        {purchases.map((p) => (
          <tr key={p.id}>
            <td className="px-4 py-3 font-medium">{p.supplierName ?? "Cash purchase"}</td>
            <td className="px-4 py-3">
              <StatusPill text={label[p.status]} tone={tone[p.status]} />
            </td>
            <td className="px-4 py-3 text-[var(--color-muted)]">{p.dueAmount > 0 ? npr(p.dueAmount) : "—"}</td>
            <td className="px-4 py-3 font-semibold">{npr(p.total)}</td>
          </tr>
        ))}
      </Table>
    </div>
  );
}

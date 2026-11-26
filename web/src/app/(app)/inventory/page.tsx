"use client";

import { npr, PageTitle, StatCard, StatusPill, Table } from "@/components/ui";
import { ProductStatus } from "@/lib/api";
import { useProducts } from "@/lib/hooks";

const statusPill: Record<ProductStatus, { text: string; tone: "muted" | "warn" | "danger" }> = {
  IN_STOCK: { text: "In stock", tone: "muted" },
  LOW_STOCK: { text: "Low stock", tone: "warn" },
  OUT_OF_STOCK: { text: "Out of stock", tone: "danger" },
};

export default function InventoryPage() {
  const { data, isLoading } = useProducts();
  const products = data ?? [];
  const low = products.filter((p) => p.status !== "IN_STOCK").length;

  return (
    <div>
      <PageTitle title="Inventory" subtitle="Products and stock levels" />
      <div className="mb-6 grid grid-cols-2 gap-4 sm:max-w-md">
        <StatCard label="Products" value={`${products.length}`} caption="Active items" />
        <StatCard label="Low stock" value={`${low}`} caption="Need attention" tone="warn" />
      </div>
      <Table head={["Product", "Status", "Stock", "Selling price"]} loading={isLoading} empty={!isLoading && products.length === 0} emptyText="No products yet.">
        {products.map((p) => {
          const s = statusPill[p.status];
          return (
            <tr key={p.id}>
              <td className="px-4 py-3">
                <div className="font-medium">{p.name}</div>
                <div className="text-xs text-[var(--color-muted)]">{p.sku ?? p.unit}</div>
              </td>
              <td className="px-4 py-3">
                <StatusPill text={s.text} tone={s.tone} />
              </td>
              <td className="px-4 py-3">
                {p.stock} {p.unit}
              </td>
              <td className="px-4 py-3">{npr(p.sellingPrice)}</td>
            </tr>
          );
        })}
      </Table>
    </div>
  );
}

"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";
import { useCtx } from "./session";

function useList<T>(key: string, fetcher: (c: { accessToken: string; businessId: string }) => Promise<T>) {
  const ctx = useCtx();
  return useQuery({
    queryKey: [key, ctx?.businessId],
    queryFn: () => fetcher(ctx!),
    enabled: !!ctx,
  });
}

export const useProducts = () => useList("products", api.products);
export const useCustomers = () => useList("customers", api.customers);
export const useSales = () => useList("sales", api.sales);
export const useExpenses = () => useList("expenses", api.expenses);
export const useSuppliers = () => useList("suppliers", api.suppliers);
export const usePurchases = () => useList("purchases", api.purchases);
export const useSubscription = () => useList("subscription", api.subscription);
export const usePlans = () => useList("plans", api.plans);

export function useReportSummary(period: string) {
  const ctx = useCtx();
  return useQuery({
    queryKey: ["report", period, ctx?.businessId],
    queryFn: () => api.reportSummary(ctx!, period),
    enabled: !!ctx,
  });
}

/**
 * Switches to a plan. Free plans activate directly; paid plans run the
 * checkout → verify flow. With the sandbox gateway the payment auto-completes;
 * a real gateway (Khalti) returns a hosted-pay URL to redirect the payer to.
 */
export function useUpgradePlan() {
  const ctx = useCtx();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (planCode: string) => {
      const checkout = await api.checkout(ctx!, planCode);
      // Free plan, or already settled: nothing more to do.
      if (checkout.status === "COMPLETED" || !checkout.paymentId) return checkout;
      // Real gateway: hand off to its hosted payment page.
      if (checkout.provider !== "sandbox" && checkout.paymentUrl) {
        window.location.href = checkout.paymentUrl;
        return checkout;
      }
      // Sandbox: confirm the payment immediately.
      await api.verifyPayment(ctx!, checkout.paymentId);
      return checkout;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["subscription"] }),
  });
}

export function useAiActionMutations() {
  const ctx = useCtx();
  const qc = useQueryClient();
  const invalidate = () => {
    ["sales", "products", "customers", "report"].forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
  };
  const confirm = useMutation({
    mutationFn: (id: string) => api.confirmAiAction(ctx!, id),
    onSuccess: invalidate,
  });
  const cancel = useMutation({ mutationFn: (id: string) => api.cancelAiAction(ctx!, id) });
  return { confirm, cancel };
}

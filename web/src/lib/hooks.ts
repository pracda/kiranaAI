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

export function useChangePlan() {
  const ctx = useCtx();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (planCode: string) => api.changePlan(ctx!, planCode),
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

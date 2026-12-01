import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Linking } from 'react-native';
import * as customersApi from '@/api/customersApi';
import * as expensesApi from '@/api/expensesApi';
import { newId } from '@/api/ids';
import * as productsApi from '@/api/products';
import * as purchasesApi from '@/api/purchasesApi';
import * as reportsApi from '@/api/reportsApi';
import * as salesApi from '@/api/salesApi';
import * as subscriptionApi from '@/api/subscriptionApi';
import * as suppliersApi from '@/api/suppliersApi';
import * as tasksApi from '@/api/tasksApi';
import {
  demoCustomers,
  demoExpenses,
  demoLedger,
  demoPlans,
  demoProducts,
  demoPurchases,
  demoReportSummary,
  demoSales,
  demoSubscription,
  demoSuppliers,
  demoTasks,
} from './demo';
import { useSession } from './session';

type Ctx = { accessToken: string; businessId: string };

function useCtx() {
  const { accessToken, currentBusiness } = useSession();
  const live = !!accessToken && !!currentBusiness;
  const ctx: Ctx | null = live
    ? { accessToken: accessToken as string, businessId: (currentBusiness as { id: string }).id }
    : null;
  return { live, ctx, businessId: currentBusiness?.id };
}

type ReadResult<T> = { data: T | undefined; isLoading: boolean; isError: boolean };

/** Read hook that fetches live, or returns demo data when signed in offline. */
function useRead<T>(key: unknown[], fetcher: (ctx: Ctx) => Promise<T>, demo: T): ReadResult<T> {
  const { live, ctx, businessId } = useCtx();
  const q = useQuery({
    queryKey: [...key, businessId],
    queryFn: () => fetcher(ctx as Ctx),
    enabled: live,
  });
  if (!live) return { data: demo, isLoading: false, isError: false };
  return { data: q.data, isLoading: q.isLoading, isError: q.isError };
}

// --- reads ---

export const useProducts = () => useRead(['products'], productsApi.listProducts, demoProducts);
export const useProduct = (id: string) =>
  useRead(['product', id], (c) => productsApi.getProduct(c, id), demoProducts.find((p) => p.id === id));
export const useProductMovements = (id: string) =>
  useRead(['movements', id], (c) => productsApi.listMovements(c, id), []);
export const useCustomers = () => useRead(['customers'], customersApi.listCustomers, demoCustomers);
export const useCustomer = (id: string) =>
  useRead(['customer', id], (c) => customersApi.getCustomer(c, id), demoCustomers.find((x) => x.id === id));
export const useCustomerLedger = (id: string) =>
  useRead(['ledger', id], (c) => customersApi.listLedger(c, id), demoLedger(id));
export const useExpenses = () => useRead(['expenses'], expensesApi.listExpenses, demoExpenses);
export const useTasks = () => useRead(['tasks'], tasksApi.listTasks, demoTasks);
export const useSales = () => useRead(['sales'], salesApi.listSales, demoSales);
export const useSuppliers = () => useRead(['suppliers'], suppliersApi.listSuppliers, demoSuppliers);
export const useSupplier = (id: string) =>
  useRead(['supplier', id], (c) => suppliersApi.getSupplier(c, id), demoSuppliers.find((s) => s.id === id));
export const useSupplierLedger = (id: string) =>
  useRead(['supplierLedger', id], (c) => suppliersApi.listSupplierLedger(c, id), []);
export const usePurchases = () => useRead(['purchases'], purchasesApi.listPurchases, demoPurchases);
export const useReportSummary = (period: reportsApi.ReportPeriod) =>
  useRead(['report', period], (c) => reportsApi.getReportSummary(c, period), demoReportSummary);
export const useSubscription = () =>
  useRead(['subscription'], subscriptionApi.getSubscription, demoSubscription);
export const usePlans = () => useRead(['plans'], subscriptionApi.listPlans, demoPlans);

// --- mutations ---

function useWrite<I, O>(fn: (ctx: Ctx, input: I) => Promise<O>, invalidate: string[]) {
  const { live, ctx } = useCtx();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: I) => (live ? fn(ctx as Ctx, input) : Promise.resolve(null as O)),
    onSuccess: () => {
      if (live) invalidate.forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
    },
  });
}

export const useCreateProduct = () =>
  useWrite((c: Ctx, input: Parameters<typeof productsApi.createProduct>[1]) =>
    productsApi.createProduct(c, input), ['products']);

export const useRecordMovement = (productId: string) =>
  useWrite((c: Ctx, input: { type: productsApi.ApiMovement['type']; quantity: number; reason?: string }) =>
    productsApi.recordMovement(c, productId, input), ['products', 'product', 'movements']);

export const useCreateCustomer = () =>
  useWrite((c: Ctx, input: Parameters<typeof customersApi.createCustomer>[1]) =>
    customersApi.createCustomer(c, input), ['customers']);

export const useRecordLedger = (customerId: string) =>
  useWrite((c: Ctx, input: { type: 'CREDIT' | 'REPAYMENT'; amount: number; note?: string }) =>
    customersApi.recordLedger(c, customerId, input), ['customers', 'customer', 'ledger']);

export const useCreateExpense = () =>
  useWrite((c: Ctx, input: Parameters<typeof expensesApi.createExpense>[1]) =>
    expensesApi.createExpense(c, input), ['expenses']);

export const useCreateTask = () =>
  useWrite((c: Ctx, input: Parameters<typeof tasksApi.createTask>[1]) =>
    tasksApi.createTask(c, input), ['tasks']);

export const useUpdateTask = () =>
  useWrite((c: Ctx, input: { id: string } & Parameters<typeof tasksApi.updateTask>[2]) =>
    tasksApi.updateTask(c, input.id, input), ['tasks']);

export const useCreateSale = () =>
  useWrite((c: Ctx, input: Omit<salesApi.CreateSaleInput, 'idempotencyKey'>) =>
    salesApi.createSale(c, { ...input, idempotencyKey: newId() }),
    ['sales', 'products', 'customers']);

export const useCreateSupplier = () =>
  useWrite((c: Ctx, input: Parameters<typeof suppliersApi.createSupplier>[1]) =>
    suppliersApi.createSupplier(c, input), ['suppliers']);

export const useRecordSupplierPayment = (supplierId: string) =>
  useWrite((c: Ctx, input: { amount: number; note?: string }) =>
    suppliersApi.recordSupplierPayment(c, supplierId, input), ['suppliers', 'supplier', 'supplierLedger']);

export const useCreatePurchase = () =>
  useWrite((c: Ctx, input: Omit<purchasesApi.CreatePurchaseInput, 'idempotencyKey'>) =>
    purchasesApi.createPurchase(c, { ...input, idempotencyKey: newId() }),
    ['purchases', 'products', 'suppliers']);

/**
 * Switches to a plan. Free plans activate directly; paid plans run the
 * checkout → verify flow. The sandbox gateway auto-completes the payment; a real
 * gateway (Khalti) returns a hosted-pay URL, which we open in the browser.
 */
export const useUpgradePlan = () => {
  const { live, ctx } = useCtx();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (planCode: string) => {
      if (!live) return null;
      const c = ctx as Ctx;
      const checkout = await subscriptionApi.checkout(c, planCode);
      if (checkout.status === 'COMPLETED' || !checkout.paymentId) return checkout;
      if (checkout.provider !== 'sandbox' && checkout.paymentUrl) {
        await Linking.openURL(checkout.paymentUrl);
        return checkout;
      }
      await subscriptionApi.verifyPayment(c, checkout.paymentId);
      return checkout;
    },
    onSuccess: () => {
      if (live) qc.invalidateQueries({ queryKey: ['subscription'] });
    },
  });
};

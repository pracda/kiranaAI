import { ApiCustomer, ApiLedgerEntry } from '@/api/customersApi';
import { ApiExpense } from '@/api/expensesApi';
import { ApiProduct } from '@/api/products';
import { ApiPurchase } from '@/api/purchasesApi';
import { ReportSummary } from '@/api/reportsApi';
import { ApiSale } from '@/api/salesApi';
import { ApiPlan, ApiSubscription } from '@/api/subscriptionApi';
import { ApiSupplier } from '@/api/suppliersApi';
import { ApiTask } from '@/api/tasksApi';
import {
  customerLedger,
  customers,
  expenses,
  products,
  purchases,
  reportSummary,
  sales,
  suppliers,
  tasks,
} from './mockData';

/**
 * Demo-mode data shaped like the API responses, so screens can render the same
 * way whether they are backed by the live backend or the offline demo session.
 */

const STATUS = { in_stock: 'IN_STOCK', low_stock: 'LOW_STOCK', out_of_stock: 'OUT_OF_STOCK' } as const;

export const demoProducts: ApiProduct[] = products.map((p) => ({
  id: p.id,
  name: p.name,
  unit: p.unit,
  sku: p.sku,
  sellingPrice: p.sellingPrice,
  purchasePrice: p.purchasePrice,
  stock: p.stock,
  reorderLevel: p.reorderLevel,
  status: STATUS[p.status],
  active: true,
}));

export const demoCustomers: ApiCustomer[] = customers.map((c) => ({
  id: c.id,
  name: c.name,
  phone: c.phone,
  location: c.location,
  outstandingBalance: c.outstanding,
}));

export function demoLedger(customerId: string): ApiLedgerEntry[] {
  return (customerLedger[customerId] ?? []).map((e) => ({
    id: e.id,
    customerId,
    type: e.amount < 0 ? 'REPAYMENT' : 'CREDIT',
    amount: Math.abs(e.amount),
    balanceAfter: 0,
    note: e.label,
    createdAt: e.date,
  }));
}

export const demoExpenses: ApiExpense[] = expenses.map((e) => ({
  id: e.id,
  title: e.title,
  category: e.category,
  amount: e.amount,
  method: e.method,
  incurredOn: e.date,
}));

const BUCKET = { todo: 'TODO', 'to-order': 'TO_ORDER', 'follow-up': 'FOLLOW_UP' } as const;

export const demoTasks: ApiTask[] = tasks.map((t) => ({
  id: t.id,
  title: t.title,
  priority: t.priority === 'high' ? 'HIGH' : 'NORMAL',
  bucket: BUCKET[t.bucket],
  done: t.done,
}));

const METHOD = { Cash: 'CASH', QR: 'QR', Credit: 'CREDIT', Bank: 'BANK' } as const;

export const demoSuppliers: ApiSupplier[] = suppliers.map((s) => ({
  id: s.id,
  name: s.name,
  phone: s.phone,
  balance: s.balance,
}));

const PURCHASE_STATUS = { Paid: 'PAID', Due: 'DUE', Partial: 'PARTIAL' } as const;

export const demoPurchases: ApiPurchase[] = purchases.map((p) => ({
  id: p.id,
  supplierName: p.supplierName,
  items: [],
  total: p.amount,
  amountPaid: p.status === 'Paid' ? p.amount : p.status === 'Partial' ? p.amount / 2 : 0,
  dueAmount: p.status === 'Paid' ? 0 : p.status === 'Partial' ? p.amount / 2 : p.amount,
  status: PURCHASE_STATUS[p.status],
  createdAt: p.date,
}));

export const demoSales: ApiSale[] = sales.map((s) => ({
  id: s.id,
  customerName: s.customerName,
  items: [],
  subtotal: s.amount,
  discount: 0,
  total: s.amount,
  paymentMethod: METHOD[s.method],
  amountPaid: s.method === 'Credit' ? 0 : s.amount,
  creditAmount: s.method === 'Credit' ? s.amount : 0,
  status: 'COMPLETED',
  createdAt: s.time,
}));

export const demoReportSummary: ReportSummary = {
  period: 'THIS_MONTH',
  fromDate: '',
  toDate: '',
  sales: reportSummary.sales,
  salesCount: 0,
  expenses: reportSummary.expenses,
  grossProfit: reportSummary.grossProfit,
  grossProfitEstimated: true,
  creditOutstanding: reportSummary.creditOutstanding,
  salesTrend: reportSummary.salesTrend,
};

export const demoPlans: ApiPlan[] = [
  { code: 'FREE', name: 'Free', priceAmount: 0, currency: 'NPR', billingInterval: 'MONTHLY', productLimit: 40, staffLimit: 1, aiMonthlyQuota: 20 },
  { code: 'BASIC', name: 'Basic', priceAmount: 499, currency: 'NPR', billingInterval: 'MONTHLY', productLimit: 500, staffLimit: 3, aiMonthlyQuota: 500 },
  { code: 'PRO', name: 'Pro', priceAmount: 1499, currency: 'NPR', billingInterval: 'MONTHLY', productLimit: -1, staffLimit: -1, aiMonthlyQuota: -1 },
];

export const demoSubscription: ApiSubscription = {
  status: 'TRIALING',
  plan: demoPlans[0],
};

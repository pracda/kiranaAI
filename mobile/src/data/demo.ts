import { ApiCustomer, ApiLedgerEntry } from '@/api/customersApi';
import { ApiExpense } from '@/api/expensesApi';
import { ApiProduct } from '@/api/products';
import { ApiSale } from '@/api/salesApi';
import { ApiTask } from '@/api/tasksApi';
import {
  customerLedger,
  customers,
  expenses,
  products,
  sales,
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

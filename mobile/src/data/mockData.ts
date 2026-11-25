import {
  AppNotification,
  Business,
  Customer,
  Expense,
  LedgerEntry,
  Product,
  Purchase,
  Sale,
  Supplier,
  Task,
} from './types';

/**
 * Sample content mirroring the UI/UX prototype. This stands in for Phase 2
 * backend records until those endpoints exist; auth and businesses use the
 * real backend via src/api.
 */

export const businesses: Business[] = [
  { id: 'b1', name: 'Mero Kirana', category: 'Grocery', location: 'Kathmandu', currency: 'NPR' },
  { id: 'b2', name: 'Himalayan Traders', category: 'Wholesale', location: 'Lalitpur', currency: 'NPR' },
];

export const dashboard = {
  salesToday: 24500,
  salesChangePct: 12,
  expensesToday: 4200,
  grossProfit: 6300,
  customerCredit: 87500,
};

export const products: Product[] = [
  { id: 'p1', name: 'Rice', unit: '25 kg', sku: 'RIC-025', category: 'Grocery', sellingPrice: 1800, purchasePrice: 1550, stock: 42, reorderLevel: 10, status: 'in_stock' },
  { id: 'p2', name: 'Cooking oil', unit: '1 L', category: 'Grocery', sellingPrice: 220, purchasePrice: 190, stock: 4, reorderLevel: 6, status: 'low_stock' },
  { id: 'p3', name: 'Sugar', unit: '1 kg', category: 'Grocery', sellingPrice: 95, purchasePrice: 80, stock: 5, reorderLevel: 8, status: 'low_stock' },
  { id: 'p4', name: 'Wai Wai noodles', unit: 'pack', category: 'Grocery', sellingPrice: 25, purchasePrice: 20, stock: 120, reorderLevel: 30, status: 'in_stock' },
  { id: 'p5', name: 'Milk', unit: '1 L', category: 'Dairy', sellingPrice: 110, purchasePrice: 95, stock: 0, reorderLevel: 10, status: 'out_of_stock' },
];

export const customers: Customer[] = [
  { id: 'c1', name: 'Ram Sharma', phone: '98XXXXXX12', location: 'Kathmandu', outstanding: 8750, dueDate: 'Nov 30', creditStatus: 'due' },
  { id: 'c2', name: 'Sita Store', phone: '98XXXXXX45', outstanding: 12500, creditStatus: 'overdue' },
  { id: 'c3', name: 'Hari Bahadur', phone: '98XXXXXX78', outstanding: 0, creditStatus: 'settled' },
  { id: 'c4', name: 'Maya Thapa', phone: '98XXXXXX91', outstanding: 2400, dueDate: 'Dec 5', creditStatus: 'due' },
];

export const suppliers: Supplier[] = [
  { id: 's1', name: 'Everest Suppliers', phone: '9800000011', balance: 12500 },
  { id: 's2', name: 'KTM Wholesale', phone: '9800000022', balance: 18500 },
  { id: 's3', name: 'Himalayan Foods', phone: '9800000033', balance: 0 },
];

export const sales: Sale[] = [
  { id: 'sa1', customerName: 'Sita Store', time: '10:32', method: 'QR', amount: 2400 },
  { id: 'sa2', customerName: 'Walk-in customer', time: '10:10', method: 'Cash', amount: 1250 },
  { id: 'sa3', customerName: 'Ram Sharma', time: '09:45', method: 'Credit', amount: 750 },
  { id: 'sa4', customerName: 'Maya Thapa', time: 'Yesterday', method: 'Bank', amount: 3200 },
];

export const expenses: Expense[] = [
  { id: 'e1', title: 'Shop rent', date: 'Nov 1', method: 'Bank', category: 'Rent', amount: 25000 },
  { id: 'e2', title: 'Transport', date: 'Today', method: 'Cash', category: 'Logistics', amount: 500 },
  { id: 'e3', title: 'Electricity', date: 'Nov 18', method: 'QR', category: 'Utilities', amount: 3200 },
  { id: 'e4', title: 'Packaging', date: 'Nov 17', method: 'Cash', category: 'Supplies', amount: 1800 },
];

export const purchases: Purchase[] = [
  { id: 'pu1', supplierName: 'Everest Suppliers', date: 'Nov 24', status: 'Paid', amount: 42000 },
  { id: 'pu2', supplierName: 'KTM Wholesale', date: 'Nov 22', status: 'Due', amount: 18500 },
  { id: 'pu3', supplierName: 'Himalayan Foods', date: 'Nov 20', status: 'Partial', amount: 32500 },
  { id: 'pu4', supplierName: 'Everest Suppliers', date: 'Nov 18', status: 'Paid', amount: 12000 },
];

export const tasks: Task[] = [
  { id: 't1', title: 'Order cooking oil', due: 'Today', priority: 'high', bucket: 'to-order', done: false },
  { id: 't2', title: 'Collect payment from Sita Store', due: 'Tomorrow', bucket: 'follow-up', done: false },
  { id: 't3', title: 'Call Everest Suppliers', due: 'Nov 27', bucket: 'todo', done: false },
  { id: 't4', title: 'Check expired stock', due: 'Nov 28', bucket: 'todo', done: false },
];

export const customerLedger: Record<string, LedgerEntry[]> = {
  c1: [
    { id: 'l1', label: 'Credit · Rice 5 kg', date: 'Today', amount: 750 },
    { id: 'l2', label: 'Repayment', date: 'Yesterday', amount: -1000 },
    { id: 'l3', label: 'Credit · Grocery', date: 'Nov 21', amount: 2000 },
  ],
};

export const notifications: AppNotification[] = [
  { id: 'n1', kind: 'low_stock', title: 'Low stock alert', detail: 'Cooking oil · 4 bottles remaining', read: false },
  { id: 'n2', kind: 'payment', title: 'Payment reminder', detail: 'Sita Store payment is overdue', read: false },
  { id: 'n3', kind: 'summary', title: 'Daily summary', detail: "Yesterday's sales report is ready", read: false },
  { id: 'n4', kind: 'task', title: 'Task reminder', detail: 'Call Everest Suppliers today', read: false },
  { id: 'n5', kind: 'subscription', title: 'Subscription', detail: 'Your trial ends in 5 days', read: true },
];

export const reportSummary = {
  period: 'November',
  sales: 425000,
  expenses: 68400,
  grossProfit: 95600,
  creditOutstanding: 87500,
  salesTrend: [
    { label: 'M', value: 34 },
    { label: 'T', value: 52 },
    { label: 'W', value: 38 },
    { label: 'T', value: 61 },
    { label: 'F', value: 47 },
    { label: 'S', value: 72 },
    { label: 'S', value: 55 },
  ],
};

export type Business = {
  id: string;
  name: string;
  category: string;
  location: string;
  currency: string;
};

export type Product = {
  id: string;
  name: string;
  unit: string;
  sku?: string;
  category: string;
  sellingPrice: number;
  purchasePrice: number;
  stock: number;
  reorderLevel: number;
  status: 'in_stock' | 'low_stock' | 'out_of_stock';
};

export type Customer = {
  id: string;
  name: string;
  phone: string;
  location?: string;
  outstanding: number;
  dueDate?: string;
  creditStatus?: 'due' | 'overdue' | 'settled';
};

export type Supplier = {
  id: string;
  name: string;
  phone: string;
  balance: number;
};

export type Sale = {
  id: string;
  customerName: string;
  time: string;
  method: 'Cash' | 'QR' | 'Credit' | 'Bank';
  amount: number;
};

export type Expense = {
  id: string;
  title: string;
  date: string;
  method: string;
  category: string;
  amount: number;
};

export type Purchase = {
  id: string;
  supplierName: string;
  date: string;
  status: 'Paid' | 'Due' | 'Partial';
  amount: number;
};

export type Task = {
  id: string;
  title: string;
  due: string;
  priority?: 'high' | 'normal';
  bucket: 'todo' | 'to-order' | 'follow-up';
  done: boolean;
};

export type LedgerEntry = {
  id: string;
  label: string;
  date: string;
  amount: number; // positive = credit given, negative = repayment
};

export type AppNotification = {
  id: string;
  kind: 'low_stock' | 'payment' | 'summary' | 'task' | 'subscription';
  title: string;
  detail: string;
  read: boolean;
};

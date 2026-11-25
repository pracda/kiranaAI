import { apiRequest } from './client';

export type PaymentMethod = 'CASH' | 'QR' | 'BANK' | 'CREDIT';

export type ApiSaleItem = {
  id: string;
  productId: string;
  productName: string;
  unit?: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
};

export type ApiSale = {
  id: string;
  customerId?: string;
  customerName?: string;
  items: ApiSaleItem[];
  subtotal: number;
  discount: number;
  total: number;
  paymentMethod: PaymentMethod;
  amountPaid: number;
  creditAmount: number;
  status: 'COMPLETED' | 'REVERSED';
  createdAt: string;
};

export type CreateSaleInput = {
  customerId?: string;
  customerName?: string;
  items: { productId: string; quantity: number; unitPrice?: number }[];
  discount?: number;
  paymentMethod: PaymentMethod;
  amountPaid?: number;
  idempotencyKey: string;
};

type Ctx = { accessToken: string; businessId: string };

export function listSales({ accessToken, businessId }: Ctx) {
  return apiRequest<ApiSale[]>('/api/v1/sales', { accessToken, businessId });
}

export function getSale({ accessToken, businessId }: Ctx, id: string) {
  return apiRequest<ApiSale>(`/api/v1/sales/${id}`, { accessToken, businessId });
}

export function createSale({ accessToken, businessId }: Ctx, input: CreateSaleInput) {
  return apiRequest<ApiSale>('/api/v1/sales', { method: 'POST', accessToken, businessId, body: input });
}

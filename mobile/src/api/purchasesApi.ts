import { apiRequest } from './client';

export type PurchaseStatus = 'PAID' | 'PARTIAL' | 'DUE';

export type ApiPurchaseItem = {
  id: string;
  productId: string;
  productName: string;
  unit?: string;
  quantity: number;
  unitCost: number;
  lineTotal: number;
};

export type ApiPurchase = {
  id: string;
  supplierId?: string;
  supplierName?: string;
  items: ApiPurchaseItem[];
  total: number;
  amountPaid: number;
  dueAmount: number;
  status: PurchaseStatus;
  createdAt: string;
};

export type CreatePurchaseInput = {
  supplierId?: string;
  supplierName?: string;
  items: { productId: string; quantity: number; unitCost?: number }[];
  amountPaid?: number;
  idempotencyKey: string;
};

type Ctx = { accessToken: string; businessId: string };

export function listPurchases({ accessToken, businessId }: Ctx) {
  return apiRequest<ApiPurchase[]>('/api/v1/purchases', { accessToken, businessId });
}

export function createPurchase({ accessToken, businessId }: Ctx, input: CreatePurchaseInput) {
  return apiRequest<ApiPurchase>('/api/v1/purchases', { method: 'POST', accessToken, businessId, body: input });
}

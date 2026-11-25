import { apiRequest } from './client';

export type ApiSupplier = {
  id: string;
  name: string;
  phone?: string;
  balance: number;
};

export type ApiSupplierLedgerEntry = {
  id: string;
  type: 'PURCHASE' | 'PAYMENT';
  amount: number;
  balanceAfter: number;
  note?: string;
  createdAt: string;
};

type Ctx = { accessToken: string; businessId: string };

export function listSuppliers({ accessToken, businessId }: Ctx) {
  return apiRequest<ApiSupplier[]>('/api/v1/suppliers', { accessToken, businessId });
}

export function getSupplier({ accessToken, businessId }: Ctx, id: string) {
  return apiRequest<ApiSupplier>(`/api/v1/suppliers/${id}`, { accessToken, businessId });
}

export function createSupplier({ accessToken, businessId }: Ctx, input: { name: string; phone?: string }) {
  return apiRequest<ApiSupplier>('/api/v1/suppliers', { method: 'POST', accessToken, businessId, body: input });
}

export function listSupplierLedger({ accessToken, businessId }: Ctx, id: string) {
  return apiRequest<ApiSupplierLedgerEntry[]>(`/api/v1/suppliers/${id}/ledger`, { accessToken, businessId });
}

export function recordSupplierPayment(
  { accessToken, businessId }: Ctx,
  id: string,
  input: { amount: number; note?: string },
) {
  return apiRequest<ApiSupplierLedgerEntry>(`/api/v1/suppliers/${id}/payments`, {
    method: 'POST',
    accessToken,
    businessId,
    body: input,
  });
}

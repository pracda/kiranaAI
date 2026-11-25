import { apiRequest } from './client';

export type ApiCustomer = {
  id: string;
  name: string;
  phone?: string;
  location?: string;
  outstandingBalance: number;
};

export type ApiLedgerEntry = {
  id: string;
  customerId: string;
  type: 'CREDIT' | 'REPAYMENT';
  amount: number;
  balanceAfter: number;
  note?: string;
  createdAt: string;
};

type Ctx = { accessToken: string; businessId: string };

export function listCustomers({ accessToken, businessId }: Ctx) {
  return apiRequest<ApiCustomer[]>('/api/v1/customers', { accessToken, businessId });
}

export function getCustomer({ accessToken, businessId }: Ctx, id: string) {
  return apiRequest<ApiCustomer>(`/api/v1/customers/${id}`, { accessToken, businessId });
}

export function createCustomer(
  { accessToken, businessId }: Ctx,
  input: { name: string; phone?: string; location?: string },
) {
  return apiRequest<ApiCustomer>('/api/v1/customers', { method: 'POST', accessToken, businessId, body: input });
}

export function listLedger({ accessToken, businessId }: Ctx, customerId: string) {
  return apiRequest<ApiLedgerEntry[]>(`/api/v1/customers/${customerId}/ledger`, { accessToken, businessId });
}

export function recordLedger(
  { accessToken, businessId }: Ctx,
  customerId: string,
  input: { type: 'CREDIT' | 'REPAYMENT'; amount: number; note?: string },
) {
  return apiRequest<ApiLedgerEntry>(`/api/v1/customers/${customerId}/ledger`, {
    method: 'POST',
    accessToken,
    businessId,
    body: input,
  });
}

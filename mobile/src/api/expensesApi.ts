import { apiRequest } from './client';

export type ApiExpense = {
  id: string;
  title: string;
  category?: string;
  amount: number;
  method?: string;
  incurredOn: string;
  note?: string;
};

type Ctx = { accessToken: string; businessId: string };

export function listExpenses({ accessToken, businessId }: Ctx) {
  return apiRequest<ApiExpense[]>('/api/v1/expenses', { accessToken, businessId });
}

export function createExpense(
  { accessToken, businessId }: Ctx,
  input: { title: string; category?: string; amount: number; method?: string; incurredOn?: string; note?: string },
) {
  return apiRequest<ApiExpense>('/api/v1/expenses', { method: 'POST', accessToken, businessId, body: input });
}

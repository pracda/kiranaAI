import { apiRequest } from './client';

export type ApiPlan = {
  code: string;
  name: string;
  priceAmount: number;
  currency: string;
  billingInterval: string;
};

export type ApiSubscription = {
  status: 'TRIALING' | 'ACTIVE' | 'PAST_DUE' | 'CANCELED';
  plan: ApiPlan | null;
  currentPeriodStart?: string;
  currentPeriodEnd?: string;
};

type Ctx = { accessToken: string; businessId: string };

export function getSubscription({ accessToken, businessId }: Ctx) {
  return apiRequest<ApiSubscription>('/api/v1/subscription', { accessToken, businessId });
}

export function listPlans({ accessToken, businessId }: Ctx) {
  return apiRequest<ApiPlan[]>('/api/v1/plans', { accessToken, businessId });
}

export function changePlan({ accessToken, businessId }: Ctx, planCode: string) {
  return apiRequest<ApiSubscription>('/api/v1/subscription', {
    method: 'POST',
    accessToken,
    businessId,
    body: { planCode },
  });
}

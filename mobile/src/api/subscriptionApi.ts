import { apiRequest } from './client';

export type ApiPlan = {
  code: string;
  name: string;
  priceAmount: number;
  currency: string;
  billingInterval: string;
  productLimit: number;
  staffLimit: number;
  aiMonthlyQuota: number;
};

export type ApiSubscription = {
  status: 'TRIALING' | 'ACTIVE' | 'PAST_DUE' | 'CANCELED';
  plan: ApiPlan | null;
  currentPeriodStart?: string;
  currentPeriodEnd?: string;
};

export type PaymentStatus = 'PENDING' | 'COMPLETED' | 'FAILED' | 'CANCELED' | 'EXPIRED';

export type ApiCheckout = {
  paymentId: string | null;
  provider: string;
  status: PaymentStatus;
  paymentUrl: string | null;
  providerRef: string | null;
  subscription: ApiSubscription | null;
};

export type ApiVerifyResult = {
  status: PaymentStatus;
  subscription: ApiSubscription | null;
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

export function checkout({ accessToken, businessId }: Ctx, planCode: string) {
  return apiRequest<ApiCheckout>('/api/v1/subscription/checkout', {
    method: 'POST',
    accessToken,
    businessId,
    body: { planCode },
  });
}

export function verifyPayment({ accessToken, businessId }: Ctx, paymentId: string) {
  return apiRequest<ApiVerifyResult>('/api/v1/subscription/verify', {
    method: 'POST',
    accessToken,
    businessId,
    body: { paymentId },
  });
}

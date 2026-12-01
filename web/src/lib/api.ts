const API_BASE = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080").replace(/\/$/, "");
export const AI_BASE = (process.env.NEXT_PUBLIC_AI_URL ?? "http://localhost:8000").replace(/\/$/, "");

export class ApiError extends Error {
  status: number;
  code?: string;
  constructor(status: number, message: string, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export type Ctx = { accessToken: string; businessId?: string };

type Options = {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
  accessToken?: string;
  businessId?: string;
  base?: string;
  /** Internal: set after a refresh retry so we don't loop. */
  retried?: boolean;
};

/**
 * Silent token refresh. The session registers a refresher; on a 401 for an
 * authenticated call we get a fresh access token once (deduped) and retry.
 */
type TokenRefresher = () => Promise<string | null>;
let refresher: TokenRefresher | null = null;
let refreshing: Promise<string | null> | null = null;

export function setTokenRefresher(fn: TokenRefresher | null): void {
  refresher = fn;
}

function refreshAccessToken(): Promise<string | null> {
  if (!refresher) return Promise.resolve(null);
  if (!refreshing) {
    refreshing = refresher().finally(() => {
      refreshing = null;
    });
  }
  return refreshing;
}

export async function request<T>(path: string, opts: Options = {}): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (opts.accessToken) headers.Authorization = `Bearer ${opts.accessToken}`;
  if (opts.businessId) headers["X-Business-Id"] = opts.businessId;

  const res = await fetch(`${opts.base ?? API_BASE}${path}`, {
    method: opts.method ?? "GET",
    headers,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });

  // Access token expired: refresh once and retry.
  if (res.status === 401 && opts.accessToken && !opts.retried) {
    const fresh = await refreshAccessToken();
    if (fresh) {
      return request<T>(path, { ...opts, accessToken: fresh, retried: true });
    }
  }

  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const err = (data ?? {}) as { message?: string; code?: string };
    throw new ApiError(res.status, err.message ?? `Request failed (${res.status})`, err.code);
  }
  return data as T;
}

// ---- types ----
export type User = { id: string; email: string; fullName: string; phone?: string };
export type Tokens = { accessToken: string; refreshToken: string; tokenType: string; expiresInSeconds: number };
export type Business = {
  id: string;
  name: string;
  category?: string;
  address?: string;
  currency: string;
  language: string;
  timezone: string;
  role: string;
};
export type ProductStatus = "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK";
export type Product = {
  id: string;
  name: string;
  unit: string;
  sku?: string;
  sellingPrice: number;
  purchasePrice: number;
  stock: number;
  reorderLevel: number;
  status: ProductStatus;
  active: boolean;
};
export type Customer = { id: string; name: string; phone?: string; location?: string; outstandingBalance: number };
export type Sale = {
  id: string;
  customerName?: string;
  total: number;
  paymentMethod: string;
  amountPaid: number;
  creditAmount: number;
  status: string;
  createdAt: string;
};
export type Expense = { id: string; title: string; category?: string; amount: number; method?: string; incurredOn: string };
export type Supplier = { id: string; name: string; phone?: string; balance: number };
export type Purchase = {
  id: string;
  supplierName?: string;
  total: number;
  amountPaid: number;
  dueAmount: number;
  status: "PAID" | "PARTIAL" | "DUE";
  createdAt: string;
};
export type ReportSummary = {
  period: string;
  sales: number;
  salesCount: number;
  expenses: number;
  grossProfit: number;
  grossProfitEstimated: boolean;
  creditOutstanding: number;
  salesTrend: { label: string; value: number }[];
};
export type Plan = {
  code: string;
  name: string;
  priceAmount: number;
  currency: string;
  billingInterval: string;
  productLimit: number;
  staffLimit: number;
  aiMonthlyQuota: number;
};
export type Subscription = { status: string; plan: Plan | null; currentPeriodStart?: string; currentPeriodEnd?: string };
export type PaymentStatus = "PENDING" | "COMPLETED" | "FAILED" | "CANCELED" | "EXPIRED";
export type Checkout = {
  paymentId: string | null;
  provider: string;
  status: PaymentStatus;
  paymentUrl: string | null;
  providerRef: string | null;
  subscription: Subscription | null;
};
export type VerifyResult = { status: PaymentStatus; subscription: Subscription | null };

// ---- auth / business ----
export const api = {
  register: (b: { email: string; password: string; fullName: string; phone?: string }) =>
    request<User>("/api/v1/auth/register", { method: "POST", body: b }),
  login: (b: { email: string; password: string }) =>
    request<Tokens>("/api/v1/auth/login", { method: "POST", body: b }),
  refresh: (refreshToken: string) =>
    request<Tokens>("/api/v1/auth/refresh", { method: "POST", body: { refreshToken } }),
  me: (t: string) => request<User>("/api/v1/auth/me", { accessToken: t }),
  listBusinesses: (t: string) => request<Business[]>("/api/v1/businesses", { accessToken: t }),
  createBusiness: (t: string, b: { name: string; category?: string; address?: string }) =>
    request<Business>("/api/v1/businesses", { method: "POST", accessToken: t, body: b }),

  // tenant-scoped
  products: (c: Ctx) => request<Product[]>("/api/v1/products", c),
  customers: (c: Ctx) => request<Customer[]>("/api/v1/customers", c),
  sales: (c: Ctx) => request<Sale[]>("/api/v1/sales", c),
  expenses: (c: Ctx) => request<Expense[]>("/api/v1/expenses", c),
  suppliers: (c: Ctx) => request<Supplier[]>("/api/v1/suppliers", c),
  purchases: (c: Ctx) => request<Purchase[]>("/api/v1/purchases", c),
  reportSummary: (c: Ctx, period: string) =>
    request<ReportSummary>(`/api/v1/reports/summary?period=${period}`, c),
  plans: (c: Ctx) => request<Plan[]>("/api/v1/plans", c),
  subscription: (c: Ctx) => request<Subscription>("/api/v1/subscription", c),
  changePlan: (c: Ctx, planCode: string) =>
    request<Subscription>("/api/v1/subscription", { ...c, method: "POST", body: { planCode } }),
  checkout: (c: Ctx, planCode: string) =>
    request<Checkout>("/api/v1/subscription/checkout", { ...c, method: "POST", body: { planCode } }),
  verifyPayment: (c: Ctx, paymentId: string) =>
    request<VerifyResult>("/api/v1/subscription/verify", { ...c, method: "POST", body: { paymentId } }),
  confirmAiAction: (c: Ctx, id: string) =>
    request<unknown>(`/api/v1/ai-actions/${id}/confirm`, { ...c, method: "POST" }),
  cancelAiAction: (c: Ctx, id: string) =>
    request<unknown>(`/api/v1/ai-actions/${id}/cancel`, { ...c, method: "POST" }),
};

import { apiRequest } from './client';

export type ReportPeriod = 'TODAY' | 'THIS_WEEK' | 'THIS_MONTH' | 'LAST_MONTH' | 'THIS_YEAR';

export type TrendPoint = { label: string; value: number };

export type ReportSummary = {
  period: ReportPeriod;
  fromDate: string;
  toDate: string;
  sales: number;
  salesCount: number;
  expenses: number;
  grossProfit: number;
  grossProfitEstimated: boolean;
  creditOutstanding: number;
  salesTrend: TrendPoint[];
};

type Ctx = { accessToken: string; businessId: string };

export function getReportSummary({ accessToken, businessId }: Ctx, period: ReportPeriod) {
  return apiRequest<ReportSummary>(`/api/v1/reports/summary?period=${period}`, { accessToken, businessId });
}

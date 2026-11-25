import { apiRequest } from './client';

export type BusinessResponse = {
  id: string;
  name: string;
  category?: string;
  address?: string;
  currency: string;
  language: string;
  timezone: string;
  role: string;
};

export function listBusinesses(accessToken: string): Promise<BusinessResponse[]> {
  return apiRequest<BusinessResponse[]>('/api/v1/businesses', { accessToken });
}

export function createBusiness(
  accessToken: string,
  input: { name: string; category?: string; address?: string; currency?: string; language?: string },
): Promise<BusinessResponse> {
  return apiRequest<BusinessResponse>('/api/v1/businesses', {
    method: 'POST',
    accessToken,
    body: input,
  });
}

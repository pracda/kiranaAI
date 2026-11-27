import { apiRequest } from './client';

export type TokenResponse = {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresInSeconds: number;
};

export type UserResponse = {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
};

export function register(input: {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
}): Promise<UserResponse> {
  return apiRequest<UserResponse>('/api/v1/auth/register', { method: 'POST', body: input });
}

export function login(input: { email: string; password: string }): Promise<TokenResponse> {
  return apiRequest<TokenResponse>('/api/v1/auth/login', { method: 'POST', body: input });
}

export function me(accessToken: string): Promise<UserResponse> {
  return apiRequest<UserResponse>('/api/v1/auth/me', { accessToken });
}

export function refresh(refreshToken: string): Promise<TokenResponse> {
  return apiRequest<TokenResponse>('/api/v1/auth/refresh', { method: 'POST', body: { refreshToken } });
}

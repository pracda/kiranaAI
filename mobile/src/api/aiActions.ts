import { apiRequest } from './client';

/**
 * Confirm/cancel AI-proposed actions. These hit the Java backend (not the AI
 * service): the owner's explicit confirmation is what executes the write.
 */
type Ctx = { accessToken: string; businessId: string };

export function confirmAiAction({ accessToken, businessId }: Ctx, actionId: string) {
  return apiRequest<unknown>(`/api/v1/ai-actions/${actionId}/confirm`, {
    method: 'POST',
    accessToken,
    businessId,
  });
}

export function cancelAiAction({ accessToken, businessId }: Ctx, actionId: string) {
  return apiRequest<unknown>(`/api/v1/ai-actions/${actionId}/cancel`, {
    method: 'POST',
    accessToken,
    businessId,
  });
}

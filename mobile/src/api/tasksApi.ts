import { apiRequest } from './client';

export type ApiTask = {
  id: string;
  title: string;
  dueOn?: string;
  priority: 'HIGH' | 'NORMAL';
  bucket: 'TODO' | 'TO_ORDER' | 'FOLLOW_UP';
  done: boolean;
};

type Ctx = { accessToken: string; businessId: string };

export function listTasks({ accessToken, businessId }: Ctx) {
  return apiRequest<ApiTask[]>('/api/v1/tasks', { accessToken, businessId });
}

export function createTask(
  { accessToken, businessId }: Ctx,
  input: { title: string; dueOn?: string; priority?: ApiTask['priority']; bucket?: ApiTask['bucket'] },
) {
  return apiRequest<ApiTask>('/api/v1/tasks', { method: 'POST', accessToken, businessId, body: input });
}

export function updateTask(
  { accessToken, businessId }: Ctx,
  id: string,
  input: { title: string; dueOn?: string; priority?: ApiTask['priority']; bucket?: ApiTask['bucket']; done: boolean },
) {
  return apiRequest<ApiTask>(`/api/v1/tasks/${id}`, { method: 'PUT', accessToken, businessId, body: input });
}

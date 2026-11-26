import { Platform } from 'react-native';

/**
 * The AI orchestration service (separate from the Java backend). Override with
 * EXPO_PUBLIC_AI_URL; defaults to localhost:8000 (10.0.2.2 on Android emulators).
 */
function resolveAiUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_AI_URL;
  if (fromEnv) return fromEnv.replace(/\/$/, '');
  const host = Platform.OS === 'android' ? '10.0.2.2' : 'localhost';
  return `http://${host}:8000`;
}

export const AI_BASE_URL = resolveAiUrl();

export type ChatMessage = { role: 'user' | 'assistant'; content: string };

export type ActionPreview = {
  title: string;
  rows: { label: string; value: string }[];
  note?: string;
  total: number;
  creditAmount: number;
};

export type ProposedAction = {
  id: string;
  type: string;
  status: 'PROPOSED' | 'EXECUTED' | 'CANCELLED' | 'EXPIRED';
  preview: ActionPreview;
  expiresAt: string;
  resultType?: string;
  resultId?: string;
};

export type ChatResponse = {
  reply: string;
  tools_used: string[];
  provider: string;
  grounded: boolean;
  action: ProposedAction | null;
};

export async function aiChat(
  ctx: { accessToken: string; businessId: string },
  messages: ChatMessage[],
): Promise<ChatResponse> {
  const res = await fetch(`${AI_BASE_URL}/ai/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${ctx.accessToken}`,
      'X-Business-Id': ctx.businessId,
    },
    body: JSON.stringify({ messages }),
  });
  if (!res.ok) {
    throw new Error(`AI service error (${res.status})`);
  }
  return (await res.json()) as ChatResponse;
}

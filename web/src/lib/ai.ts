import { AI_BASE, request } from "./api";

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
  status: "PROPOSED" | "EXECUTED" | "CANCELLED" | "EXPIRED";
  preview: ActionPreview;
  expiresAt: string;
};
export type ChatMessage = { role: "user" | "assistant"; content: string };
export type ChatResponse = {
  reply: string;
  tools_used: string[];
  provider: string;
  grounded: boolean;
  action: ProposedAction | null;
};

export function aiChat(
  ctx: { accessToken: string; businessId: string },
  messages: ChatMessage[],
): Promise<ChatResponse> {
  return request<ChatResponse>("/ai/chat", {
    base: AI_BASE,
    method: "POST",
    accessToken: ctx.accessToken,
    businessId: ctx.businessId,
    body: { messages },
  });
}

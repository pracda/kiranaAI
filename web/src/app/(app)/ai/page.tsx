"use client";

import { useState } from "react";
import { Button, Card, npr, PageTitle } from "@/components/ui";
import { aiChat, ChatMessage, ProposedAction } from "@/lib/ai";
import { useAiActionMutations } from "@/lib/hooks";
import { useSession } from "@/lib/session";

type Msg =
  | { kind: "text"; from: "ai" | "user"; text: string }
  | { kind: "action"; action: ProposedAction; status: "pending" | "confirmed" | "cancelled" };

const QUICK = ["Today's sales", "What is low on stock?", "Who owes me udhar?"];

export default function AiPage() {
  const { accessToken, currentBusiness } = useSession();
  const { confirm, cancel } = useAiActionMutations();
  const [messages, setMessages] = useState<Msg[]>([
    { kind: "text", from: "ai", text: "Namaste! Ask about your business, or tell me to record a sale." },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);

  const send = async (value: string) => {
    const text = value.trim();
    if (!text || busy || !accessToken || !currentBusiness) return;
    const history: ChatMessage[] = messages
      .filter((m): m is Extract<Msg, { kind: "text" }> => m.kind === "text")
      .map((m) => ({ role: m.from === "user" ? "user" : "assistant", content: m.text }));
    setMessages((p) => [...p, { kind: "text", from: "user", text }]);
    setInput("");
    setBusy(true);
    try {
      const res = await aiChat({ accessToken, businessId: currentBusiness.id }, [...history, { role: "user", content: text }]);
      setMessages((p) => [...p, { kind: "text", from: "ai", text: res.reply }]);
      if (res.action?.status === "PROPOSED") {
        setMessages((p) => [...p, { kind: "action", action: res.action as ProposedAction, status: "pending" }]);
      }
    } catch {
      setMessages((p) => [...p, { kind: "text", from: "ai", text: "Sorry, I couldn't reach the assistant service." }]);
    } finally {
      setBusy(false);
    }
  };

  const resolve = async (idx: number, action: ProposedAction, next: "confirmed" | "cancelled") => {
    try {
      if (next === "confirmed") await confirm.mutateAsync(action.id);
      else await cancel.mutateAsync(action.id);
      setMessages((p) => p.map((m, i) => (i === idx && m.kind === "action" ? { ...m, status: next } : m)));
      if (next === "confirmed")
        setMessages((p) => [...p, { kind: "text", from: "ai", text: "Done — the sale is recorded. Sales, stock and credit are updated." }]);
    } catch (e) {
      setMessages((p) => [...p, { kind: "text", from: "ai", text: e instanceof Error ? e.message : "Could not complete that action." }]);
    }
  };

  return (
    <div className="flex h-[calc(100vh-7rem)] flex-col">
      <PageTitle title="AI Assistant" subtitle={`Active business · ${currentBusiness?.name ?? ""}`} />

      <div className="flex-1 space-y-3 overflow-y-auto pr-1">
        {messages.map((m, i) =>
          m.kind === "text" ? (
            <div key={i} className={m.from === "user" ? "flex justify-end" : "flex justify-start"}>
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                  m.from === "user"
                    ? "rounded-tr-sm bg-[var(--color-brand)] text-white"
                    : "rounded-tl-sm border border-[var(--color-line)] bg-white"
                }`}
              >
                {m.text}
              </div>
            </div>
          ) : (
            <Card key={i} className="border-2 border-[var(--color-brand)] p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="font-bold">Review action</span>
                <span className="rounded-full border border-[var(--color-line-strong)] px-2.5 py-0.5 text-xs text-[var(--color-muted)]">
                  {m.status === "pending" ? "Needs approval" : m.status === "confirmed" ? "Confirmed" : "Cancelled"}
                </span>
              </div>
              <div className="font-semibold">{m.action.preview.title}</div>
              <div className="my-2 divide-y divide-[var(--color-line)]">
                {m.action.preview.rows.map((r, j) => (
                  <div key={j} className="flex justify-between py-2 text-sm">
                    <span className="text-[var(--color-muted)]">{r.label}</span>
                    <span className="font-medium">{r.value}</span>
                  </div>
                ))}
                <div className="flex justify-between py-2 text-sm">
                  <span className="text-[var(--color-muted)]">Total</span>
                  <span className="font-semibold">{npr(m.action.preview.total)}</span>
                </div>
              </div>
              {m.action.preview.note ? <p className="mb-3 text-sm text-[var(--color-warn)]">{m.action.preview.note}</p> : null}
              {m.status === "pending" ? (
                <div className="flex gap-2">
                  <Button onClick={() => resolve(i, m.action, "confirmed")}>Confirm sale</Button>
                  <Button variant="secondary" onClick={() => resolve(i, m.action, "cancelled")}>
                    Cancel
                  </Button>
                </div>
              ) : (
                <p className={`text-sm ${m.status === "confirmed" ? "text-[var(--color-brand)]" : "text-[var(--color-muted)]"}`}>
                  {m.status === "confirmed" ? "✓ Recorded." : "Cancelled — nothing changed."}
                </p>
              )}
            </Card>
          ),
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {QUICK.map((q) => (
          <button key={q} onClick={() => send(q)} className="rounded-full border border-[var(--color-line)] bg-white px-3 py-1.5 text-sm">
            {q}
          </button>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="mt-2 flex gap-2"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type in Nepali or English…"
          className="flex-1 rounded-lg border border-[var(--color-line)] bg-white px-4 py-2.5 text-sm outline-none focus:border-[var(--color-brand)]"
        />
        <Button type="submit" disabled={busy}>
          {busy ? "…" : "Send"}
        </Button>
      </form>
      <p className="mt-2 text-xs text-[var(--color-subtle)]">
        The assistant proposes; nothing changes until you confirm. Backend figures are authoritative.
      </p>
    </div>
  );
}

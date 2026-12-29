"use client";

import { useState } from "react";
import { Check, Trash2 } from "lucide-react";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassButton";

interface MessageItem {
  id: string;
  name: string;
  email: string;
  subject: string;
  body: string;
  isRead: boolean;
  createdAt: string;
}

export function MessagesInbox({ initialMessages }: { initialMessages: MessageItem[] }) {
  const [messages, setMessages] = useState(initialMessages);

  async function toggleRead(id: string, isRead: boolean) {
    const res = await fetch(`/api/messages/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isRead: !isRead }),
    });
    if (res.ok) {
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, isRead: !isRead } : m))
      );
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/messages/${id}`, { method: "DELETE" });
    if (res.ok) setMessages((prev) => prev.filter((m) => m.id !== id));
  }

  if (messages.length === 0) {
    return (
      <GlassCard className="p-10 text-center text-sm text-graphite-500">
        Your inbox is empty.
      </GlassCard>
    );
  }

  return (
    <div className="space-y-4">
      {messages.map((m) => (
        <GlassCard key={m.id} className="p-5 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-base font-bold text-graphite">
                  {m.subject}
                </h2>
                {!m.isRead && <span className="glass-badge-clay">New</span>}
              </div>
              <p className="text-xs text-graphite-400">
                {m.name} · {m.email} · {new Date(m.createdAt).toLocaleString()}
              </p>
            </div>
            <div className="flex gap-2">
              <GlassButton
                size="sm"
                variant="secondary"
                onClick={() => toggleRead(m.id, m.isRead)}
              >
                <Check className="h-3.5 w-3.5" />
                {m.isRead ? "Mark Unread" : "Mark Read"}
              </GlassButton>
              <GlassButton
                size="sm"
                variant="danger"
                onClick={() => handleDelete(m.id)}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </GlassButton>
            </div>
          </div>
          <p className="whitespace-pre-line rounded-xl bg-white/55 p-3.5 text-sm leading-relaxed text-graphite-600 border border-graphite/8">
            {m.body}
          </p>
        </GlassCard>
      ))}
    </div>
  );
}

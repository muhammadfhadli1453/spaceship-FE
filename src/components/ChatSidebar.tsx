"use client";

import React, { useEffect, useState } from "react";
import { MessageSquarePlus, MessageSquareText, Trash2 } from "lucide-react";
import {
  createConversation,
  deleteConversation,
  listConversations,
  type ConversationSummary,
} from "@/lib/api";

interface ChatSidebarProps {
  activeId: string | null;
  onSelect: (id: string) => void;
  onNewChat: (id: string) => void;
  refreshKey?: number;
}

function formatRelativeDate(iso: string) {
  const date = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function ChatSidebar({
  activeId,
  onSelect,
  onNewChat,
  refreshKey = 0,
}: ChatSidebarProps) {
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    listConversations()
      .then(setConversations)
      .catch(() => setConversations([]))
      .finally(() => setLoading(false));
  }, [refreshKey]);

  async function handleNewChat() {
    const conv = await createConversation();
    setConversations((prev) => [conv, ...prev]);
    onNewChat(conv.id);
  }

  async function handleDelete(e: React.MouseEvent, id: string) {
    e.stopPropagation();
    setDeletingId(id);
    try {
      await deleteConversation(id);
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (activeId === id) {
        const conv = await createConversation();
        setConversations((prev) => [conv, ...prev]);
        onNewChat(conv.id);
      }
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <aside className="flex h-full w-72 flex-shrink-0 flex-col border-r border-slate-200/80 bg-slate-900">
      <div className="border-b border-slate-700/50 p-4">
        <button
          onClick={handleNewChat}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-600 bg-slate-800 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:border-slate-500 hover:bg-slate-700"
        >
          <MessageSquarePlus className="h-4 w-4" />
          New conversation
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 scrollbar-thin">
        <p className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          History
        </p>

        {loading && (
          <div className="space-y-2 px-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="skeleton h-14 w-full !bg-slate-700/50" />
            ))}
          </div>
        )}

        {!loading && conversations.length === 0 && (
          <div className="px-2 py-8 text-center">
            <MessageSquareText className="mx-auto h-8 w-8 text-slate-600" />
            <p className="mt-3 text-sm text-slate-400">No conversations yet</p>
            <p className="mt-1 text-xs text-slate-500">Start a new chat to begin</p>
          </div>
        )}

        <div className="space-y-1">
          {conversations.map((conv) => {
            const active = activeId === conv.id;
            return (
              <div
                key={conv.id}
                onClick={() => onSelect(conv.id)}
                className={`group flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2.5 transition-colors ${
                  active
                    ? "bg-slate-700 text-white"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <MessageSquareText className="h-4 w-4 flex-shrink-0 opacity-60" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{conv.title}</p>
                  <p className={`text-xs ${active ? "text-slate-400" : "text-slate-500"}`}>
                    {formatRelativeDate(conv.updated_at)}
                  </p>
                </div>
                <button
                  onClick={(e) => handleDelete(e, conv.id)}
                  disabled={deletingId === conv.id}
                  className="flex-shrink-0 rounded-lg p-1.5 text-slate-500 opacity-0 transition-all hover:bg-slate-600 hover:text-red-400 group-hover:opacity-100 disabled:opacity-50"
                  title="Delete conversation"
                  aria-label="Delete conversation"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
}

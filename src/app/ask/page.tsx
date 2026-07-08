"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ChatSidebar from "@/components/ChatSidebar";
import NavBar from "@/components/NavBar";
import QueryChat from "@/components/QueryChat";
import LoadingState from "@/components/ui/LoadingState";
import { createConversation, isAuthenticated, listConversations } from "@/lib/api";

export default function AskPage() {
  const router = useRouter();
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [sidebarRefresh, setSidebarRefresh] = useState(0);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (!isAuthenticated()) router.replace("/login");
  }, [router]);

  useEffect(() => {
    if (initialized) return;
    listConversations()
      .then(async (convs) => {
        if (convs.length > 0) {
          setConversationId(convs[0].id);
        } else {
          const conv = await createConversation();
          setConversationId(conv.id);
        }
        setInitialized(true);
      })
      .catch(() => setInitialized(true));
  }, [initialized]);

  const handleConversationChange = useCallback((id: string) => {
    setConversationId(id);
  }, []);

  const handleConversationUpdated = useCallback(() => {
    setSidebarRefresh((k) => k + 1);
  }, []);

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-slate-100">
      <NavBar />
      <main className="flex flex-1 overflow-hidden">
        <div className="mx-auto flex w-full max-w-7xl flex-1 overflow-hidden shadow-soft">
          <ChatSidebar
            activeId={conversationId}
            onSelect={handleConversationChange}
            onNewChat={handleConversationChange}
            refreshKey={sidebarRefresh}
          />
          <div className="flex flex-1 flex-col overflow-hidden">
            {!initialized || !conversationId ? (
              <LoadingState label="Preparing your workspace..." className="flex-1 bg-white" />
            ) : (
              <QueryChat
                conversationId={conversationId}
                onConversationChange={handleConversationChange}
                onConversationUpdated={handleConversationUpdated}
              />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

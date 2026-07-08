"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  Bot,
  Loader2,
  Sparkles,
  TrendingUp,
  Truck,
  User,
} from "lucide-react";
import ChartRenderer from "@/components/ChartRenderer";
import DataTable from "@/components/DataTable";
import ExplainabilityPanel from "@/components/ExplainabilityPanel";
import {
  askQuestionStream,
  getConversation,
  type ChatMessage,
  type QueryResponse,
} from "@/lib/api";

interface QueryChatProps {
  conversationId: string | null;
  onConversationChange: (id: string, title?: string) => void;
  onConversationUpdated: () => void;
}

const EXAMPLE_QUESTIONS = [
  {
    icon: TrendingUp,
    text: "Show delayed orders by week for the last 3 months",
    color: "text-amber-600 bg-amber-50",
  },
  {
    icon: Truck,
    text: "Which carrier has the highest delay rate?",
    color: "text-sky-600 bg-sky-50",
  },
  {
    icon: Sparkles,
    text: "How many orders were delivered late last month?",
    color: "text-teal-600 bg-teal-50",
  },
  {
    icon: TrendingUp,
    text: "Predict demand for CRAYON-0008 for the next 4 months",
    color: "text-violet-600 bg-violet-50",
  },
];

export default function QueryChat({
  conversationId,
  onConversationChange,
  onConversationUpdated,
}: QueryChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [streamText, setStreamText] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [loadingConv, setLoadingConv] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const streamingRef = useRef(false);
  const skipNextLoadRef = useRef(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamText, status]);

  const loadConversation = useCallback(async (id: string) => {
    if (streamingRef.current) return;
    if (skipNextLoadRef.current) {
      skipNextLoadRef.current = false;
      return;
    }
    setLoadingConv(true);
    setError("");
    try {
      const conv = await getConversation(id);
      setMessages(conv.messages);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load conversation");
    } finally {
      setLoadingConv(false);
    }
  }, []);

  useEffect(() => {
    if (!conversationId) return;
    loadConversation(conversationId);
  }, [conversationId, loadConversation]);

  async function submitQuestion(question: string) {
    if (!question.trim() || streaming) return;

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: question.trim(),
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    streamingRef.current = true;
    setStreaming(true);
    setStreamText("");
    setStatus("Analyzing your question...");
    setError("");

    let streamedAnswer = "";
    let finalResponse: QueryResponse | null = null;

    try {
      await askQuestionStream(question.trim(), conversationId, {
        onConversation: (data) => {
          onConversationChange(data.conversation_id, data.title);
        },
        onStatus: (message) => setStatus(message),
        onAnswerDelta: (content) => {
          streamedAnswer += content;
          setStreamText(streamedAnswer);
        },
        onResult: (data) => {
          finalResponse = {
            answer: streamedAnswer,
            chart: data.chart,
            explainability: data.explainability,
            tool_used: data.tool_used,
          };
        },
        onError: (message) => setError(message),
      });

      if (finalResponse) {
        const assistantMsg: ChatMessage = {
          id: crypto.randomUUID(),
          role: "assistant",
          content: streamedAnswer,
          response: finalResponse,
          created_at: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, assistantMsg]);
        skipNextLoadRef.current = true;
      }
      setStreamText("");
      setStatus("");
      onConversationUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Query failed");
    } finally {
      streamingRef.current = false;
      setStreaming(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submitQuestion(input);
    }
  }

  const showWelcome = !loadingConv && messages.length === 0 && !streaming;

  return (
    <div className="flex h-full flex-col bg-white">
      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {loadingConv && (
          <div className="flex items-center justify-center gap-2 py-20 text-sm text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin text-teal-600" />
            Loading conversation...
          </div>
        )}

        {showWelcome && (
          <div className="flex h-full flex-col items-center justify-center px-6 py-12">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 to-teal-700 shadow-lg shadow-teal-500/20">
              <Sparkles className="h-7 w-7 text-white" />
            </div>
            <h2 className="mt-6 text-xl font-bold text-slate-900">Ask anything about your logistics data</h2>
            <p className="mt-2 max-w-md text-center text-sm leading-relaxed text-slate-500">
              Natural-language questions are routed to analytical tools and answered with real
              order data — never hallucinated numbers.
            </p>
            <div className="mt-8 grid w-full max-w-2xl gap-3 sm:grid-cols-2">
              {EXAMPLE_QUESTIONS.map((q) => {
                const Icon = q.icon;
                return (
                  <button
                    key={q.text}
                    onClick={() => submitQuestion(q.text)}
                    className="group flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 text-left transition-all hover:border-teal-200 hover:bg-teal-50/50 hover:shadow-sm"
                  >
                    <div className={`rounded-lg p-2 ${q.color}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="text-sm leading-snug text-slate-700 group-hover:text-slate-900">
                      {q.text}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {!loadingConv && messages.length > 0 && (
          <div className="mx-auto max-w-3xl space-y-8 px-4 py-8 sm:px-6">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
              >
                <div
                  className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full ${
                    msg.role === "user"
                      ? "bg-teal-700 text-white"
                      : "border border-slate-200 bg-slate-50 text-teal-700"
                  }`}
                >
                  {msg.role === "user" ? (
                    <User className="h-4 w-4" />
                  ) : (
                    <Bot className="h-4 w-4" />
                  )}
                </div>

                <div className={`min-w-0 flex-1 ${msg.role === "user" ? "text-right" : ""}`}>
                  <div
                    className={`inline-block max-w-[90%] text-left ${
                      msg.role === "user" ? "chat-bubble-user" : "chat-bubble-assistant"
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  </div>

                  {msg.response && (
                    <div className="mt-4 space-y-4">
                      {msg.response.chart && (
                        <div className="card p-4 sm:p-5">
                          <ChartRenderer chart={msg.response.chart} />
                        </div>
                      )}
                      <ExplainabilityPanel explainability={msg.response.explainability} />
                      <DataTable data={msg.response.explainability.data} />
                      <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">
                        Tool: {msg.response.tool_used}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {streaming && (
              <div className="flex gap-3">
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-teal-700">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="chat-bubble-assistant inline-block max-w-[90%]">
                    <p className="whitespace-pre-wrap">
                      {streamText || (
                        <span className="flex items-center gap-2 text-slate-500">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          {status}
                        </span>
                      )}
                      {streamText && (
                        <span className="ml-0.5 inline-block animate-pulse text-teal-600">▍</span>
                      )}
                    </p>
                  </div>
                  {status && streamText && (
                    <p className="mt-2 text-xs text-slate-400">{status}</p>
                  )}
                </div>
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      <div className="border-t border-slate-200/80 bg-white px-4 py-4 sm:px-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitQuestion(input);
          }}
          className="mx-auto flex max-w-3xl items-end gap-3"
        >
          <div className="relative flex-1">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about orders, carriers, delays, or demand forecasts..."
              disabled={streaming}
              rows={1}
              className="input-field min-h-[48px] resize-none py-3 pr-12 leading-relaxed"
              style={{ maxHeight: "120px" }}
            />
          </div>
          <button
            type="submit"
            disabled={streaming || !input.trim()}
            className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-teal-700 text-white transition-colors hover:bg-teal-600 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Send message"
          >
            {streaming ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <ArrowUp className="h-5 w-5" />
            )}
          </button>
        </form>
        <p className="mx-auto mt-2 max-w-3xl text-center text-xs text-slate-400">
          Press Enter to send · Shift+Enter for new line
        </p>
      </div>
    </div>
  );
}

export const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8001").replace(
  /\/+$/,
  ""
);

export interface KpiData {
  total_orders: number;
  delivered_orders: number;
  delayed_orders: number;
  on_time_delivery_rate: number;
  avg_delivery_time_days: number;
}

export interface ChartSeries {
  label: string;
  data: Record<string, string | number>[];
}

export interface ChartsData {
  order_volume_over_time: ChartSeries;
  delivery_performance: ChartSeries;
  carrier_breakdown: ChartSeries;
}

export interface ChartSpec {
  chart_type: string;
  title: string;
  x_key: string;
  y_key: string;
  series?: { key: string; label: string }[];
  data: Record<string, string | number>[];
}

export interface Explainability {
  filters_applied: Record<string, unknown>;
  metrics: string[];
  dimensions: string[];
  interpretation: string;
  query_plan: string[];
  data: Record<string, unknown>[];
}

export interface QueryResponse {
  answer: string;
  chart: ChartSpec | null;
  explainability: Explainability;
  tool_used: string;
}

export interface ConversationSummary {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  response?: QueryResponse | null;
  created_at: string;
}

export interface ConversationDetail {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
  messages: ChatMessage[];
}

export interface StreamCallbacks {
  onConversation?: (data: { conversation_id: string; title?: string }) => void;
  onStatus?: (message: string) => void;
  onAnswerDelta?: (content: string) => void;
  onResult?: (data: {
    chart: ChartSpec | null;
    explainability: Explainability;
    tool_used: string;
  }) => void;
  onDone?: () => void;
  onError?: (message: string) => void;
}

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

export function setToken(token: string) {
  localStorage.setItem("token", token);
}

export function clearToken() {
  localStorage.removeItem("token");
}

export function isAuthenticated(): boolean {
  return !!getToken();
}

export interface AuthUser {
  sub: string;
  email?: string;
  name?: string;
}

export function getUserFromToken(): AuthUser | null {
  const token = getToken();
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    if (!payload.sub) return null;
    return {
      sub: payload.sub,
      email: payload.email,
      name: payload.name,
    };
  } catch {
    return null;
  }
}

async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  if (res.status === 401) {
    clearToken();
    if (typeof window !== "undefined") window.location.href = "/login";
    throw new Error("Unauthorized");
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || "Request failed");
  }
  if (res.status === 204) {
    return undefined as T;
  }
  const text = await res.text();
  if (!text) {
    return undefined as T;
  }
  return JSON.parse(text) as T;
}

export async function loginWithGoogle(idToken: string) {
  const endpoint = `${API_URL}/api/auth/google`;
  // region agent log
  fetch("http://127.0.0.1:7460/ingest/ba6c38ca-462a-4ccf-872d-b84936809ce5", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Debug-Session-Id": "7be331" },
    body: JSON.stringify({
      sessionId: "7be331",
      runId: "google-login",
      hypothesisId: "A",
      location: "api.ts:loginWithGoogle:pre",
      message: "google_login_request",
      data: { apiUrl: API_URL, endpoint },
      timestamp: Date.now(),
    }),
  }).catch(() => {});
  // endregion

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id_token: idToken }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText || "Google sign-in failed" }));
    const detail =
      typeof err.detail === "string"
        ? err.detail
        : Array.isArray(err.detail)
          ? err.detail.map((e: { msg?: string }) => e.msg).join(", ")
          : "Google sign-in failed";

    // region agent log
    fetch("http://127.0.0.1:7460/ingest/ba6c38ca-462a-4ccf-872d-b84936809ce5", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Debug-Session-Id": "7be331" },
      body: JSON.stringify({
        sessionId: "7be331",
        runId: "google-login",
        hypothesisId: "A",
        location: "api.ts:loginWithGoogle:error",
        message: "google_login_failed",
        data: { apiUrl: API_URL, endpoint, status: res.status, detail },
        timestamp: Date.now(),
      }),
    }).catch(() => {});
    // endregion

    throw new Error(
      `${detail} (HTTP ${res.status} → ${API_URL})`
    );
  }
  const data = await res.json();
  setToken(data.access_token);
  return data;
}

export async function fetchKpis() {
  return apiFetch<KpiData>("/api/dashboard/kpis");
}

export async function fetchCharts() {
  return apiFetch<ChartsData>("/api/dashboard/charts");
}

export async function askQuestion(question: string) {
  return apiFetch<QueryResponse>("/api/query", {
    method: "POST",
    body: JSON.stringify({ question }),
  });
}

export async function listConversations() {
  return apiFetch<ConversationSummary[]>("/api/conversations");
}

export async function createConversation() {
  return apiFetch<ConversationSummary>("/api/conversations", { method: "POST" });
}

export async function getConversation(id: string) {
  return apiFetch<ConversationDetail>(`/api/conversations/${id}`);
}

export async function deleteConversation(id: string) {
  await apiFetch<void>(`/api/conversations/${id}`, { method: "DELETE" });
}

export async function askQuestionStream(
  question: string,
  conversationId: string | null,
  callbacks: StreamCallbacks
) {
  const token = getToken();
  const res = await fetch(`${API_URL}/api/query/stream`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ question, conversation_id: conversationId }),
  });

  if (res.status === 401) {
    clearToken();
    if (typeof window !== "undefined") window.location.href = "/login";
    throw new Error("Unauthorized");
  }
  if (!res.ok || !res.body) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || "Stream request failed");
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    for (const line of lines) {
      if (!line.startsWith("data: ")) continue;
      try {
        const event = JSON.parse(line.slice(6));
        switch (event.type) {
          case "conversation":
            callbacks.onConversation?.({
              conversation_id: event.conversation_id,
              title: event.title,
            });
            break;
          case "status":
            callbacks.onStatus?.(event.message);
            break;
          case "answer_delta":
            callbacks.onAnswerDelta?.(event.content);
            break;
          case "result":
            callbacks.onResult?.({
              chart: event.chart,
              explainability: event.explainability,
              tool_used: event.tool_used,
            });
            break;
          case "done":
            callbacks.onDone?.();
            break;
          case "error":
            callbacks.onError?.(event.message);
            break;
        }
      } catch {
        // ignore malformed SSE chunks
      }
    }
  }
}

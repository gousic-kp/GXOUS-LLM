import { create } from "zustand";

export interface Message {
  id: string;
  conversation_id: string;
  role: "user" | "assistant" | "system" | "tool";
  content: string;
  isStreaming?: boolean;
  prompt_tokens?: number;
  completion_tokens?: number;
  total_tokens?: number;
  latency_ms?: number;
  attachments?: string[];
  created_at?: string;
}

export interface Conversation {
  id: string;
  title: string;
  model_name: string;
  messages: Message[];
  created_at: string;
  updated_at: string;
}

export interface ModelDescriptor {
  id: string;
  name: string;
  provider: string;
  display_name: string;
  description: string;
  context_window: number;
  is_available: boolean;
}

export interface SystemMetrics {
  cpu_percent: number;
  memory_percent: number;
  active_connections: number;
  requests_per_second: number;
  total_requests: number;
  total_tokens_served: number;
  system_status: "healthy" | "degraded" | "error";
}

interface AppState {
  theme: "dark" | "light";
  toggleTheme: () => void;
  
  wsStatus: "connected" | "reconnecting" | "offline";
  setWsStatus: (status: "connected" | "reconnecting" | "offline") => void;

  conversations: Conversation[];
  activeConversationId: string | null;
  setConversations: (conversations: Conversation[]) => void;
  setActiveConversationId: (id: string | null) => void;
  
  messages: Message[];
  setMessages: (messages: Message[]) => void;
  addMessage: (message: Message) => void;
  updateLastMessageContent: (token: string, isStreaming?: boolean) => void;

  availableModels: ModelDescriptor[];
  selectedModel: string;
  setSelectedModel: (modelId: string) => void;
  setAvailableModels: (models: ModelDescriptor[]) => void;

  metrics: SystemMetrics | null;
  setMetrics: (metrics: SystemMetrics) => void;

  liveTokenCount: { prompt: number; completion: number; total: number };
  setLiveTokenCount: (tokens: { prompt: number; completion: number; total: number }) => void;
}

export const useAppStore = create<AppState>((set) => ({
  theme: "dark",
  toggleTheme: () =>
    set((state) => {
      const nextTheme = state.theme === "dark" ? "light" : "dark";
      if (typeof window !== "undefined") {
        document.documentElement.classList.toggle("dark", nextTheme === "dark");
      }
      return { theme: nextTheme };
    }),

  wsStatus: "connected",
  setWsStatus: (status) => set({ wsStatus: status }),

  conversations: [],
  activeConversationId: null,
  setConversations: (conversations) => set({ conversations }),
  setActiveConversationId: (id) => set({ activeConversationId: id }),

  messages: [],
  setMessages: (messages) => set({ messages }),
  addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
  updateLastMessageContent: (token, isStreaming = true) =>
    set((state) => {
      const lastIndex = state.messages.length - 1;
      if (lastIndex < 0) return state;

      const updatedMessages = [...state.messages];
      const targetMsg = updatedMessages[lastIndex];
      updatedMessages[lastIndex] = {
        ...targetMsg,
        content: targetMsg.content + token,
        isStreaming,
      };

      return { messages: updatedMessages };
    }),

  availableModels: [
    {
      id: "gpt-4o-mini",
      name: "gpt-4o-mini",
      provider: "openai",
      display_name: "OpenAI GPT-4o Mini",
      description: "Fast, intelligent model",
      context_window: 128000,
      is_available: true,
    },
    {
      id: "gxous-ollama-llama3",
      name: "llama3.1:latest",
      provider: "ollama",
      display_name: "GXOUS Ollama Llama 3.1",
      description: "Local open-source model",
      context_window: 128000,
      is_available: true,
    },
    {
      id: "gemini-1.5-pro",
      name: "gemini-1.5-pro",
      provider: "gemini",
      display_name: "Google Gemini 1.5 Pro",
      description: "1M Context Window",
      context_window: 1000000,
      is_available: true,
    },
  ],
  selectedModel: "gpt-4o-mini",
  setSelectedModel: (modelId) => set({ selectedModel: modelId }),
  setAvailableModels: (models) => set({ availableModels: models }),

  metrics: {
    cpu_percent: 18.5,
    memory_percent: 42.1,
    active_connections: 3,
    requests_per_second: 12.4,
    total_requests: 1420,
    total_tokens_served: 485000,
    system_status: "healthy",
  },
  setMetrics: (metrics) => set({ metrics }),

  liveTokenCount: { prompt: 0, completion: 0, total: 0 },
  setLiveTokenCount: (tokens) => set({ liveTokenCount: tokens }),
}));

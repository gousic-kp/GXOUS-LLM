"use client";

import React, { useState, useEffect, useRef } from "react";
import { TopHeader } from "@/components/chat/TopHeader";
import { Sidebar } from "@/components/chat/Sidebar";
import { MessageList } from "@/components/chat/MessageList";
import { Composer } from "@/components/chat/Composer";
import { useAppStore, Message } from "@/store/useAppStore";

export default function ChatPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const socketRef = useRef<WebSocket | null>(null);

  const {
    messages,
    addMessage,
    updateLastMessageContent,
    setWsStatus,
    selectedModel,
    activeConversationId,
    setActiveConversationId,
    conversations,
    setConversations,
    liveTokenCount,
    setLiveTokenCount,
  } = useAppStore();

  // Connect to WebSocket chat stream
  useEffect(() => {
    if (socketRef.current && (socketRef.current.readyState === WebSocket.OPEN || socketRef.current.readyState === WebSocket.CONNECTING)) {
      return;
    }

    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:8000";
    const ws = new WebSocket(`${wsUrl}/ws/chat/default`);
    socketRef.current = ws;

    ws.onopen = () => setWsStatus("connected");
    ws.onclose = () => setWsStatus("offline");
    ws.onerror = () => setWsStatus("offline");

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === "token") {
          updateLastMessageContent(data.token, true);
          if (data.total_tokens) {
            useAppStore.getState().setLiveTokenCount({
              prompt: data.prompt_tokens || 0,
              completion: data.completion_tokens || 0,
              total: data.total_tokens,
            });
          }
        } else if (data.type === "done" || data.finish_reason) {
          setIsGenerating(false);
          updateLastMessageContent("", false);
        }
      } catch (err) {
        console.error("Failed to parse WebSocket message", err);
      }
    };

    return () => {
      // Keep persistent connection active
    };
  }, [updateLastMessageContent, setWsStatus]);

  const handleSendMessage = (content: string, attachments: File[]) => {
    if (!content.trim() && attachments.length === 0) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      conversation_id: activeConversationId || "default",
      role: "user",
      content,
      created_at: new Date().toISOString(),
    };

    const assistantMessage: Message = {
      id: `assistant-${Date.now()}`,
      conversation_id: activeConversationId || "default",
      role: "assistant",
      content: "",
      isStreaming: true,
      created_at: new Date().toISOString(),
    };

    addMessage(userMessage);
    addMessage(assistantMessage);
    setIsGenerating(true);

    const targetConvId = activeConversationId || `conv-${Date.now()}`;

    // Send payload over WebSocket
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(
        JSON.stringify({
          type: "chat_message",
          content,
          model: selectedModel,
          conversation_id: targetConvId,
        })
      );
    }

    // If new conversation, add to conversation history
    if (!activeConversationId) {
      setActiveConversationId(targetConvId);
      setConversations([
        {
          id: targetConvId,
          title: content.slice(0, 30) || "New Conversation",
          model_name: selectedModel,
          messages: [userMessage, assistantMessage],
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        ...conversations,
      ]);
    }
  };

  const handleStopGeneration = () => {
    setIsGenerating(false);
    updateLastMessageContent("", false);
  };

  const handleNewChat = () => {
    setActiveConversationId(null);
    useAppStore.setState({ messages: [] });
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <TopHeader
        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        isSidebarOpen={isSidebarOpen}
      />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar isOpen={isSidebarOpen} onNewChat={handleNewChat} />

        <main className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50/50 dark:bg-slate-950/50">
          <MessageList
            messages={messages}
            isGenerating={isGenerating}
            onRegenerate={() => {
              if (messages.length > 0) {
                const lastUserMsg = [...messages].reverse().find((m) => m.role === "user");
                if (lastUserMsg) {
                  handleSendMessage(lastUserMsg.content, []);
                }
              }
            }}
          />

          <Composer
            onSendMessage={handleSendMessage}
            isGenerating={isGenerating}
            onStopGeneration={handleStopGeneration}
          />
        </main>
      </div>
    </div>
  );
}

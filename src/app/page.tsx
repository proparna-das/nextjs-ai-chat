"use client";

import { useState, useRef, useEffect, KeyboardEvent } from "react";
import "./globals.css";
import ChatHeader from "@/components/chat/ChatHeader";
import ChatSidebar from "@/components/chat/ChatSidebar";
import ChatMessages from "@/components/chat/ChatMessages";
import ChatInput from "@/components/chat/ChatInput";
import { Message, Conversation } from "@/components/chat/types";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function Home() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [selectedModel, setSelectedModel] = useState("ollama/qwen2.5:7b-instruct-q4_K_M");
  const [webSearch, setWebSearch] = useState(false);
  const isCloudModel = selectedModel.endsWith("-cloud");
  const [isMounted, setIsMounted] = useState(false);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [isOllamaUp, setIsOllamaUp] = useState(false);
  const [isOllamaChecking, setIsOllamaChecking] = useState(true);
  const [showOfflineDialog, setShowOfflineDialog] = useState(false);
  const endOfMessagesRef = useRef<HTMLDivElement>(null);

  const startNewChat = () => {
    const newChat: Conversation = {
      id: Date.now().toString(),
      title: "New Chat",
      messages: [
        {
          role: "assistant",
          content: "Hello, how can I help today?",
          isNew: false,
        },
      ],
    };
    setConversations((prev) => [
      newChat,
      ...prev.map((chat) => ({
        ...chat,
        messages: chat.messages.map((msg) => ({ ...msg, isNew: false })),
      })),
    ]);
    setActiveChatId(newChat.id);
    setIsChatLoading(false);
    setInput("");
  };

  useEffect(() => {
    setIsMounted(true);
    const stored = localStorage.getItem("ai-chat-conversations");
    if (stored) {
      try {
        const parsed: Conversation[] = JSON.parse(stored);
        if (parsed.length > 0) {
          const cleanConversations = parsed.map((chat) => ({
            ...chat,
            messages: chat.messages.map((msg) => ({ ...msg, isNew: false })),
          }));
          setConversations(cleanConversations);
          setActiveChatId(cleanConversations[0].id);
        }
      } catch (e) {
        console.error("Failed to parse stored chat conversations", e);
      }
    }

    // Ping Ollama status
    fetch("/api/ollama/status")
      .then((res) => res.json())
      .then((data) => {
        setIsOllamaUp(data.status === "online");
        if (data.status === "offline") {
          setShowOfflineDialog(true);
          if (selectedModel.startsWith("ollama/")) {
            setSelectedModel("mock"); // fallback to mock if Ollama is down
          }
        }
      })
      .catch(() => {
        setIsOllamaUp(false);
        setShowOfflineDialog(true);
      })
      .finally(() => setIsOllamaChecking(false));
  }, []);

  const activeChat = conversations.find((c) => c.id === activeChatId);
  const messages = activeChat?.messages || [];

  const handleSelectChat = (id: string) => {
    if (id === activeChatId) return;

    setConversations((prev) =>
      prev.map((chat) => ({
        ...chat,
        messages: chat.messages.map((msg) => ({ ...msg, isNew: false })),
      })),
    );

    setIsChatLoading(true);
    setActiveChatId(id);
    setTimeout(() => {
      setIsChatLoading(false);
    }, 400);
  };

  const handleDeleteChat = (id: string) => {
    const updated = conversations.filter((c) => c.id !== id);
    setConversations(updated);

    if (updated.length === 0) {
      setActiveChatId(null);
    } else if (activeChatId === id) {
      setActiveChatId(updated[0].id);
    }
  };

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (isMounted) {
      const convsToSave = conversations.map((chat) => ({
        ...chat,
        messages: chat.messages
          .filter((msg) => msg.content !== "Thinking...")
          .map((msg) => ({ ...msg, isNew: false })),
      }));
      localStorage.setItem(
        "ai-chat-conversations",
        JSON.stringify(convsToSave),
      );
    }
  }, [conversations, isMounted]);

  const handleSend = async () => {
    if (!input.trim() || !activeChatId) return;

    const userContent = input.trim();
    const userMessage: Message = { role: "user", content: userContent };
    const thinkingMessage: Message = {
      role: "assistant",
      content: "Thinking...",
    };

    const currentChat = conversations.find((c) => c.id === activeChatId);
    const apiMessages = [
      ...(currentChat?.messages || [])
        .filter((m) => m.content !== "Thinking...")
        .map(({ role, content }) => ({ role, content })),
      { role: "user" as const, content: userContent },
    ];

    const isFirstUserMessage =
      (currentChat?.messages || []).filter((m) => m.role === "user").length === 0;

    if (isFirstUserMessage) {
      fetch("/api/chat/title", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: selectedModel,
          message: userContent,
        }),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.title && activeChatId) {
            setConversations((prev) =>
              prev.map((c) =>
                c.id === activeChatId ? { ...c, title: data.title } : c
              )
            );
          }
        })
        .catch((err) => console.error("Failed to generate title:", err));
    }

    setConversations((prev) =>
      prev.map((chat) => {
        if (chat.id === activeChatId) {
          const newTitle = isFirstUserMessage
            ? userContent.substring(0, 30) +
              (userContent.length > 30 ? "..." : "")
            : chat.title;

          return {
            ...chat,
            title: newTitle,
            messages: [...chat.messages, userMessage, thinkingMessage],
          };
        }
        return chat;
      }),
    );
    setInput("");

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: selectedModel,
          messages: apiMessages,
          webSearch: isCloudModel ? webSearch : false,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "API request failed");
      }

      // Read the stream progressively
      const reader = res.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error("No response stream available");
      }

      // Replace "Thinking..." with empty content to start streaming into
      const chatId = activeChatId;
      setConversations((prev) =>
        prev.map((chat) => {
          if (chat.id === chatId) {
            const lastIndex = chat.messages.findLastIndex(
              (msg) =>
                msg.role === "assistant" && msg.content === "Thinking...",
            );
            if (lastIndex !== -1) {
              const newMessages = [...chat.messages];
              newMessages[lastIndex] = {
                role: "assistant",
                content: "",
                isNew: false,
              };
              return { ...chat, messages: newMessages };
            }
          }
          return chat;
        }),
      );

      // Read chunks and append to the message
      let done = false;
      let responseBuffer = "";

      while (!done) {
        const { value, done: streamDone } = await reader.read();
        done = streamDone;

        if (value) {
          responseBuffer += decoder.decode(value, { stream: true });

          let newlineIndex;
          while ((newlineIndex = responseBuffer.indexOf("\n")) !== -1) {
            const line = responseBuffer.slice(0, newlineIndex);
            responseBuffer = responseBuffer.slice(newlineIndex + 1);

            if (!line.trim()) continue;

            try {
              const parsed = JSON.parse(line);
              const chunkType = parsed.type;
              const chunkText = parsed.text;

              setConversations((prev) =>
                prev.map((chat) => {
                  if (chat.id === chatId) {
                    const lastAssistantIndex = chat.messages.findLastIndex(
                      (msg) => msg.role === "assistant"
                    );
                    if (lastAssistantIndex !== -1) {
                      const newMessages = [...chat.messages];
                      const msg = { ...newMessages[lastAssistantIndex] };

                      if (chunkType === "think") {
                        msg.thinking = (msg.thinking || "") + chunkText;
                      } else if (chunkType === "content") {
                        msg.content = (msg.content || "") + chunkText;
                      }

                      newMessages[lastAssistantIndex] = msg;
                      return { ...chat, messages: newMessages };
                    }
                  }
                  return chat;
                })
              );
            } catch (err) {
              console.error("Error parsing stream line:", line, err);
            }
          }
        }
      }
    } catch (error) {
      console.error("Failed to fetch AI response:", error);
      // Replace "Thinking..." or partial content with error message
      setConversations((prev) =>
        prev.map((chat) => {
          if (chat.id === activeChatId) {
            const lastIndex = chat.messages.findLastIndex(
              (msg) => msg.role === "assistant",
            );

            if (lastIndex !== -1) {
              const current = chat.messages[lastIndex];
              // Only replace if it's still thinking or empty
              if (current.content === "Thinking..." || current.content === "") {
                const newMessages = [...chat.messages];
                newMessages[lastIndex] = {
                  role: "assistant",
                  content: "Sorry, something went wrong. Please try again.",
                  isNew: false,
                };
                return { ...chat, messages: newMessages };
              }
            }
          }
          return chat;
        }),
      );
    }
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSend();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex h-screen bg-white text-black font-sans overflow-hidden">
      <ChatSidebar
        conversations={conversations}
        activeChatId={activeChatId}
        onSelectChat={handleSelectChat}
        onNewChat={startNewChat}
        onDeleteChat={handleDeleteChat}
      />
      <div className="flex-1 flex flex-col h-full bg-white relative overflow-hidden">
        <ChatHeader
          selectedModel={selectedModel}
          onModelChange={setSelectedModel}
          isOllamaUp={isOllamaUp}
          isOllamaChecking={isOllamaChecking}
        />
        <ChatMessages
          messages={messages}
          endRef={endOfMessagesRef}
          isLoading={isChatLoading}
          hasActiveChat={!!activeChatId}
          onNewChat={startNewChat}
        />
        {activeChatId && (
          <ChatInput
            input={input}
            setInput={setInput}
            onSubmit={onSubmit}
            onKeyDown={handleKeyDown}
            webSearch={webSearch}
            setWebSearch={setWebSearch}
            showWebSearch={isCloudModel}
          />
        )}
      </div>

      {/* Full screen loader while checking Ollama status */}
      {isOllamaChecking && (
        <div className="fixed inset-0 z-[100] bg-white flex flex-col items-center justify-center">
          <div className="flex flex-col items-center gap-4 text-gray-400">
            <svg
              className="animate-spin h-8 w-8 text-neutral-800"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
            <span className="text-sm font-medium tracking-wide text-neutral-600">
              Initializing Braincore AI...
            </span>
          </div>
        </div>
      )}

      {/* Ollama Offline Dialog */}
      <AlertDialog open={showOfflineDialog} onOpenChange={setShowOfflineDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Local AI is Offline</AlertDialogTitle>
            <AlertDialogDescription className="space-y-3">
              We couldn&apos;t connect to your local Ollama instance. To use the
              local AI models, you need to run Ollama on your machine. You can
              pull this project from our GitHub repository and follow the setup
              instructions to connect your local models.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction
              onClick={() => setShowOfflineDialog(false)}
              className="bg-black text-white hover:bg-neutral-800"
            >
              Continue in Demo Mode
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

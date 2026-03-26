import { RefObject } from "react";
import { Message } from "./types";
import { Bot, User, Loader2, ChevronDown, ChevronUp } from "lucide-react";
import ThinkingAnimation from "./ThinkingAnimation";
import TypewriterMessage from "./TypewriterMessage";
import MarkdownMessage from "./MarkdownMessage";
import { useState } from "react";

interface ChatMessagesProps {
  messages: Message[];
  endRef: RefObject<HTMLDivElement | null>;
  isLoading?: boolean;
  hasActiveChat?: boolean;
  onNewChat?: () => void;
}

// Extracted internal component for individual messages to handle local state
function MessageItem({ msg, isLast: _isLast }: { msg: Message; isLast: boolean }) {
  const [showThinking, setShowThinking] = useState(false);

  const isAssistant = msg.role === "assistant";
  const hasThinking = Boolean(msg.thinking && msg.thinking.length > 0);
  const isCurrentlyThinking = isAssistant && hasThinking && !msg.content;
  const isInitialThinkingPlaceholder =
    isAssistant && msg.content === "Thinking...";

  return (
    <div
      className={`flex flex-col ${
        msg.role === "user" ? "items-end" : "items-start"
      }`}
    >
      <span className="text-xs text-gray-400 mb-1 px-1 font-medium flex items-center gap-1">
        {msg.role === "user" ? (
          <>
            You <User size={12} />
          </>
        ) : (
          <>
            <Bot size={13} /> Braincore
          </>
        )}
      </span>
      <div
        className={`px-5 py-3.5 max-w-[85%] text-[15px] leading-relaxed whitespace-pre-wrap ${
          msg.role === "user"
            ? "bg-[#f4f4f5] text-black rounded-[1.3rem] rounded-br-[0.3rem]"
            : "bg-[#f4f4f5] text-black rounded-[1.3rem] rounded-bl-[0.3rem]"
        }`}
      >
        {isInitialThinkingPlaceholder ? (
          <ThinkingAnimation text="Thinking..." />
        ) : (
          <div className="flex flex-col gap-3">
            {hasThinking && (
              <div className="flex flex-col gap-2">
                {isCurrentlyThinking ? (
                  <div className="flex flex-col gap-2 opacity-70">
                    <ThinkingAnimation text="Analyzing..." />
                    <div className="text-[13px] border-l-2 border-slate-300 pl-3 italic text-neutral-600">
                      {msg.thinking}
                    </div>
                  </div>
                ) : (
                  <div className="bg-white/50 rounded-lg overflow-hidden border border-black/5">
                    <button
                      onClick={() => setShowThinking(!showThinking)}
                      className="w-full flex items-center justify-between px-3 py-2 text-[13px] text-neutral-600 font-medium hover:bg-black/5 transition-colors"
                    >
                      <span className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                        Thought Process
                      </span>
                      {showThinking ? (
                        <ChevronUp size={14} />
                      ) : (
                        <ChevronDown size={14} />
                      )}
                    </button>
                    {showThinking && (
                      <div className="p-3 pt-1 text-[13px] text-neutral-500 italic max-h-[300px] overflow-y-auto custom-scrollbar">
                        {msg.thinking}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
            {msg.content && (
              <div>
                {msg.isNew && isAssistant ? (
                  <TypewriterMessage content={msg.content} />
                ) : (
                  <MarkdownMessage content={msg.content} />
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ChatMessages({
  messages,
  endRef,
  isLoading,
  hasActiveChat = true,
  onNewChat,
}: ChatMessagesProps) {
  if (!hasActiveChat) {
    return (
      <main className="flex-1 overflow-y-auto px-4 py-8 flex items-center justify-center bg-white h-full">
        <div className="flex flex-col items-center gap-5 text-center">
          <div className="w-16 h-16 rounded-2xl bg-[#f4f4f5] flex items-center justify-center">
            <Bot size={32} className="text-gray-400" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-neutral-800 mb-1">
              No chats yet
            </h2>
            <p className="text-sm text-gray-400 max-w-xs">
              Start a new conversation to begin chatting with Braincore AI.
            </p>
          </div>
          {onNewChat && (
            <button
              onClick={onNewChat}
              className="bg-black text-white px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-neutral-800 transition-colors shadow-sm"
            >
              Start a chat
            </button>
          )}
        </div>
      </main>
    );
  }

  if (isLoading) {
    return (
      <main className="flex-1 overflow-y-auto px-4 py-8 flex items-center justify-center bg-white h-full">
        <div className="flex flex-col items-center gap-4 text-gray-400">
          <Loader2 className="animate-spin" size={28} />
          <span className="text-sm font-medium tracking-wide">
            Loading chat...
          </span>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 overflow-y-auto px-4 py-8 flex justify-center bg-white">
      <div className="w-full max-w-3xl flex flex-col gap-6">
        {messages.map((msg, index) => (
          <MessageItem
            key={index}
            msg={msg}
            isLast={index === messages.length - 1}
          />
        ))}
        <div ref={endRef} />
      </div>
    </main>
  );
}

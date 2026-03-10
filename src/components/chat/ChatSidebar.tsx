import { useState } from "react";
import { Bot, MessageSquare, Plus, Trash2 } from "lucide-react";
import { Conversation } from "./types";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface ChatSidebarProps {
  conversations: Conversation[];
  activeChatId: string | null;
  onSelectChat: (id: string) => void;
  onNewChat: () => void;
  onDeleteChat: (id: string) => void;
}

export default function ChatSidebar({
  conversations,
  activeChatId,
  onSelectChat,
  onNewChat,
  onDeleteChat,
}: ChatSidebarProps) {
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  return (
    <>
      <aside className="w-64 border-r border-gray-200 bg-[#f9f9fa] dark:bg-zinc-950 flex flex-col h-screen overflow-hidden shrink-0 hidden md:flex">
        <div className="flex items-center gap-2.5 px-5 pt-5 pb-3">
          <div className="w-8 h-8 rounded-lg bg-black text-white flex items-center justify-center shadow-md shadow-black/20 shrink-0">
            <Bot size={17} strokeWidth={2.5} />
          </div>
          <h1 className="text-[17px] font-semibold tracking-tight text-neutral-900 leading-none">
            Braincore AI
          </h1>
        </div>

        <div className="p-4 bg-transparent border-b border-gray-200/60 dark:border-zinc-800">
          <button
            onClick={onNewChat}
            className="w-full bg-black text-white dark:bg-white dark:text-black py-2.5 px-4 rounded-xl font-medium flex items-center justify-center gap-2 hover:opacity-90 transition-opacity text-sm shadow-sm"
          >
            <Plus size={16} strokeWidth={2.5} />
            New Chat
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4 custom-scrollbar">
          <h3 className="text-[11px] font-bold tracking-wider text-gray-500 uppercase px-2 mb-3">
            Conversations
          </h3>
          {conversations.length === 0 ? (
            <p className="text-xs text-gray-400 px-2 py-4 text-center">
              No chats yet
            </p>
          ) : (
            <div className="flex flex-col gap-1.5">
              {conversations.map((chat) => (
                <div
                  key={chat.id}
                  onClick={() => onSelectChat(chat.id)}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-200 group ${
                    activeChatId === chat.id
                      ? "bg-gray-200 dark:bg-zinc-800"
                      : "hover:bg-gray-200/60 dark:hover:bg-zinc-900"
                  }`}
                >
                  <div className="flex items-center gap-3 overflow-hidden">
                    <MessageSquare
                      size={16}
                      className={`shrink-0 ${
                        activeChatId === chat.id
                          ? "text-black dark:text-white"
                          : "text-gray-400"
                      }`}
                    />
                    <span
                      className={`truncate text-[14px] ${
                        activeChatId === chat.id
                          ? "font-semibold text-black dark:text-white"
                          : "text-gray-600 dark:text-gray-400 font-medium"
                      }`}
                    >
                      {chat.title}
                    </span>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeleteTarget(chat.id);
                    }}
                    title="Delete chat"
                    className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-md hover:bg-white dark:hover:bg-zinc-700"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>

      {/* Delete confirmation dialog */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete conversation?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this chat and all its messages. This
              action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteTarget(null)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleteTarget) {
                  onDeleteChat(deleteTarget);
                  setDeleteTarget(null);
                }
              }}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

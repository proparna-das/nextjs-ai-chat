import { Textarea } from "@/components/ui/textarea";
import { KeyboardEvent, useState } from "react";
import { Mic, Plus, ArrowUp, Globe } from "lucide-react";

interface ChatInputProps {
  input: string;
  setInput: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onKeyDown: (e: KeyboardEvent<HTMLTextAreaElement>) => void;
  webSearch?: boolean;
  setWebSearch?: (value: boolean) => void;
  showWebSearch?: boolean;
}

export default function ChatInput({
  input,
  setInput,
  onSubmit,
  onKeyDown,
  webSearch = false,
  setWebSearch,
  showWebSearch = false,
}: ChatInputProps) {
  const [isRecording, setIsRecording] = useState(false);

  const startVoiceRecording = async () => {
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
      setIsRecording(true);
      setTimeout(() => {
        setIsRecording(false);
        setInput(input + " Hello, this is a simulated voice input! ");
      }, 1500);
    } catch (err) {
      console.error("Microphone permission denied or unavailable", err);
      alert("Please allow microphone permissions to use voice mode.");
    }
  };

  return (
    <footer className="bg-white p-4 flex justify-center sticky bottom-0 z-10 w-full mb-6 relative left-0 right-0 max-w-5xl mx-auto">
      <form
        onSubmit={onSubmit}
        className="w-full flex items-end gap-2 bg-[#f4f4f5] dark:bg-black p-2 rounded-[1.5rem] border border-transparent shadow-sm mx-4 transition-all focus-within:ring-1 focus-within:ring-black/10 focus-within:shadow-md"
      >
        <div className="flex gap-2 mb-1.5 ml-1">
          <div
            title="Attach File"
            className="p-2 cursor-pointer flex justify-center items-center text-neutral-400 hover:text-neutral-900 transition-colors bg-white/50 rounded-full dark:hover:text-white dark:bg-zinc-800"
          >
            <Plus strokeWidth={2.5} size={20} />
          </div>
          {showWebSearch && setWebSearch && (
            <div
              onClick={() => setWebSearch(!webSearch)}
              title="Web Search"
              className={`p-2 cursor-pointer flex justify-center items-center rounded-full transition-colors ${
                webSearch
                  ? "text-blue-500 bg-blue-50 dark:bg-blue-900/30 dark:text-blue-400"
                  : "text-neutral-400 hover:text-neutral-900 bg-white/50 dark:hover:text-white dark:bg-zinc-800"
              }`}
            >
              <Globe strokeWidth={2.5} size={20} />
            </div>
          )}
        </div>

        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Ask anything..."
          className="flex-1 min-h-[46px] max-h-[160px] resize-none px-2 py-3.5 bg-transparent border-none focus-visible:ring-0 focus-visible:ring-offset-0 shadow-none text-[15.5px] font-normal tracking-wide custom-scrollbar dark:text-neutral-200"
          rows={1}
        />

        <div className="flex gap-2 mb-1.5 mr-1">
          {!input.trim() ? (
            <div
              onClick={startVoiceRecording}
              title="Voice input"
              className={`p-2.5 cursor-pointer flex justify-center items-center rounded-full transition-all duration-300 ${
                isRecording
                  ? "bg-red-500 text-white animate-pulse"
                  : "text-neutral-500 hover:text-neutral-900 bg-white/50 hover:bg-neutral-200/50 dark:hover:text-white dark:bg-zinc-800"
              }`}
            >
              <Mic strokeWidth={2.5} size={19} />
            </div>
          ) : (
            <button
              type="submit"
              title="Send message"
              className="rounded-full w-10 h-10 p-0 bg-black hover:bg-neutral-800 text-white flex justify-center items-center outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-black transition-colors cursor-pointer"
            >
              <ArrowUp strokeWidth={2.5} size={18} />
            </button>
          )}
        </div>
      </form>
    </footer>
  );
}

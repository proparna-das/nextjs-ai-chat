import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Github, Globe, Bot } from "lucide-react";
import ModelDetailsModal from "./ModelDetailsModal";

interface ChatHeaderProps {
  selectedModel: string;
  onModelChange: (model: any) => void;
  isOllamaUp?: boolean;
  isOllamaChecking?: boolean;
}

export default function ChatHeader({
  selectedModel,
  onModelChange,
  isOllamaUp = true,
  isOllamaChecking = false,
}: ChatHeaderProps) {
  return (
    <div className="w-full flex flex-col z-10 sticky top-0 bg-white/80 backdrop-blur-md border-b border-gray-200">
      {/* Top micro-bar */}
      <div className="w-full bg-[#f4f4f5] dark:bg-zinc-900 border-b border-gray-200 dark:border-zinc-800 text-[11px] font-medium text-gray-500 py-1.5 px-6 flex justify-between items-center h-8">
        <span className="flex items-center gap-1.5">
          Made by{" "}
          <span className="font-bold text-gray-700 dark:text-gray-300">
            Proparna Das
          </span>
        </span>
        <div className="flex items-center gap-4">
          <a
            href="https://proparna-das.vercel.app/"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 hover:text-black dark:hover:text-white transition-colors"
          >
            <Globe size={12} /> Portfolio
          </a>
          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 hover:text-black dark:hover:text-white transition-colors"
          >
            <Github size={12} /> GitHub
          </a>
        </div>
      </div>

      {/* Main Header */}
      <header className="flex items-center justify-between px-6 py-3.5 w-full max-w-7xl mx-auto">
        <div className="flex items-center gap-4 group cursor-default">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-black text-white flex justify-center items-center shadow-md shadow-black/20 group-hover:scale-105 transition-transform duration-300">
              <Bot size={18} strokeWidth={2.5} />
            </div>
            <h1 className="text-[19px] font-semibold tracking-tight text-neutral-900 hidden sm:block">
              Braincore AI
            </h1>
          </div>

          <div className="h-4 w-px bg-gray-300 hidden sm:block"></div>

          {/* Ollama Status Badge */}
          <div className="flex items-center gap-2 text-[12px] font-medium px-2.5 py-1 rounded-full bg-gray-100 border border-gray-200">
            {isOllamaChecking ? (
              <>
                <svg
                  className="animate-spin h-3 w-3 text-gray-500"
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
                <span className="text-gray-500">Checking local AI...</span>
              </>
            ) : isOllamaUp ? (
              <>
                <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
                <span className="text-emerald-700">Ollama Running</span>
              </>
            ) : (
              <>
                <div className="w-2 h-2 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]"></div>
                <span className="text-red-700">Ollama Offline</span>
              </>
            )}
          </div>

          {(selectedModel === "ollama/qwen3.5:397b-cloud" ||
            selectedModel === "ollama/qwen3-vl:235b-cloud") && (
            <div className="flex items-center gap-1.5 text-[11px] font-semibold px-2 py-0.5 rounded border border-indigo-200 bg-indigo-50 text-indigo-700 shadow-sm ml-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
              </span>
              Reasoning Mode
            </div>
          )}

          <ModelDetailsModal />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-500 hidden sm:inline">
            Model:
          </span>
          <Select value={selectedModel} onValueChange={onModelChange}>
            <SelectTrigger className="w-auto min-w-[200px] max-w-[300px] h-9 bg-transparent border-gray-200 shadow-none font-medium text-[13px] hover:bg-neutral-50 transition-colors focus:ring-0">
              <SelectValue placeholder="Select a model" />
            </SelectTrigger>
            <SelectContent>
              {/* Local model */}
              <SelectItem
                value="ollama/qwen2.5:7b-instruct-q4_K_M"
                disabled={!isOllamaUp}
              >
                Ollama — Qwen 2.5 7B (Local) {!isOllamaUp && "(Offline)"}
              </SelectItem>

              {/* Cloud models */}
              <SelectItem
                value="ollama/qwen3.5:397b-cloud"
                disabled={!isOllamaUp}
              >
                Ollama — Qwen 3.5 397B (Reasoning Cloud){" "}
                {!isOllamaUp && "(Offline)"}
              </SelectItem>

              <SelectItem
                value="ollama/qwen3-vl:235b-cloud"
                disabled={!isOllamaUp}
              >
                Ollama — Qwen 3 VL 235B (Reasoning Vision){" "}
                {!isOllamaUp && "(Offline)"}
              </SelectItem>

              {/* Mock fallback */}
              <SelectItem value="mock">Mock (Demo)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </header>
    </div>
  );
}

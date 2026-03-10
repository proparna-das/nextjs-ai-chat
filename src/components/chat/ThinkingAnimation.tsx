import { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";

export default function ThinkingAnimation({ text: propText }: { text?: string }) {
  const [text, setText] = useState("Analyzing...");

  useEffect(() => {
    if (propText) return; // Don't run timer if prop is provided
    
    const timer = setTimeout(() => {
      setText("Thinking...");
    }, 1200);

    return () => clearTimeout(timer);
  }, [propText]);

  return (
    <div className="flex items-center gap-2.5 text-neutral-500 py-1">
      <Loader2 className="animate-spin text-neutral-400" size={16} />
      <span className="text-[14.5px] font-medium tracking-wide animate-pulse">
        {propText || text}
      </span>
    </div>
  );
}

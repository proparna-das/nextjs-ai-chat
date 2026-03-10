import { useState, useEffect } from "react";

export default function TypewriterMessage({ content }: { content: string }) {
  const [displayedContent, setDisplayedContent] = useState("");
  const [isTyping, setIsTyping] = useState(true);

  useEffect(() => {
    setDisplayedContent("");
    setIsTyping(true);
    let i = 0;

    const timer = setInterval(() => {
      if (i < content.length) {
        setDisplayedContent(content.substring(0, i + 1));
        i++;
      } else {
        clearInterval(timer);
        setIsTyping(false);
      }
    }, 2);

    return () => clearInterval(timer);
  }, [content]);

  return (
    <span className="relative">
      {displayedContent}
      {isTyping && (
        <span className="inline-block w-1.5 h-[16px] ml-0.5 bg-neutral-400 animate-pulse align-middle rounded-sm" />
      )}
    </span>
  );
}

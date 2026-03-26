import { useState, useEffect } from "react";
import MarkdownMessage from "./MarkdownMessage";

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
    <div className="relative">
      <MarkdownMessage content={displayedContent + (isTyping ? " ▍" : "")} />
    </div>
  );
}

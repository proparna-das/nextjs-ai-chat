import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/cjs/styles/prism";
import { useState } from "react";
import { Copy, Check } from "lucide-react";

interface MarkdownMessageProps {
  content: string;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const CodeBlock = ({ inline, match, rest, children, syntaxStyle }: any) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(String(children).replace(/\n$/, ""));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (inline) {
    return (
      <code
        {...rest}
        className="bg-black/5 dark:bg-white/10 rounded px-1.5 py-0.5 font-mono text-sm"
      >
        {children}
      </code>
    );
  }

  return (
    <div className="rounded-md overflow-hidden my-4 border border-zinc-200/20">
      <div className="flex items-center justify-between px-4 py-2 bg-zinc-800 text-zinc-100 text-xs font-mono">
        <span>{match?.[1] || "text"}</span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-zinc-400 hover:text-zinc-100 transition-colors"
        >
          {copied ? (
            <Check size={14} className="text-green-500" />
          ) : (
            <Copy size={14} />
          )}
          <span>{copied ? "Copied!" : "Copy code"}</span>
        </button>
      </div>
      <SyntaxHighlighter
        {...rest}
        PreTag="div"
        language={match?.[1] || "text"}
        style={syntaxStyle}
        customStyle={{ margin: 0, borderRadius: 0 }}
      >
        {String(children).replace(/\n$/, "")}
      </SyntaxHighlighter>
    </div>
  );
};

export default function MarkdownMessage({ content }: MarkdownMessageProps) {
  return (
    <div className="prose prose-sm max-w-none dark:prose-invert prose-p:leading-relaxed prose-pre:p-0">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          code(props) {
            const {
              children,
              className,
              node: _node,
              ref: _ref,
              ...rest
            } = props;
            const match = /language-(\w+)/.exec(className || "");
            const inline = !match && !className?.includes("language-");

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const syntaxStyle: any = vscDarkPlus;

            return (
              <CodeBlock
                inline={inline}
                match={match}
                rest={rest}
                syntaxStyle={syntaxStyle}
              >
                {children}
              </CodeBlock>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

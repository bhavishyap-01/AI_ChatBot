"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Bot } from "lucide-react";
import type { ChatMessage } from "@/lib/types";
import CodeBlock from "@/components/CodeBlock";
import TypingIndicator from "@/components/TypingIndicator";

export default function MessageBubble({ message, waiting = false }: { message: ChatMessage; waiting?: boolean }) {
  const isUser = message.role === "user";
  return <article className={`flex w-full gap-3 ${isUser ? "justify-end" : "justify-start"}`}>
    {!isUser && <div aria-hidden="true" className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300"><Bot size={17} /></div>}
    <div className={`min-w-0 max-w-[min(85%,48rem)] rounded-2xl px-4 py-3 sm:px-5 ${isUser ? "rounded-br-md bg-violet-600 text-white" : "rounded-tl-md bg-white text-stone-800 shadow-[0_1px_3px_rgba(0,0,0,0.05)] dark:bg-zinc-900 dark:text-zinc-100"}`}>
      {isUser ? <p className="whitespace-pre-wrap break-words text-[0.9375rem] leading-7">{message.content}</p> : waiting && !message.content ? <TypingIndicator /> : <div className="markdown-content break-words text-[0.9375rem] leading-7">
        <ReactMarkdown remarkPlugins={[remarkGfm]} components={{
          a: ({ ...props }) => <a {...props} target="_blank" rel="noopener noreferrer" className="text-violet-700 underline decoration-violet-300 underline-offset-2 hover:text-violet-900 dark:text-violet-300 dark:decoration-violet-700" />,
          code: ({ className, children, ...props }) => {
            const match = /language-(\w+)/.exec(className || "");
            const value = String(children);
            return match ? <CodeBlock language={match[1]} code={value} /> : <code {...props} className="rounded bg-stone-100 px-1.5 py-0.5 font-mono text-[0.85em] text-violet-800 dark:bg-zinc-800 dark:text-violet-200">{children}</code>;
          },
          pre: ({ children }) => <>{children}</>,
          p: ({ children }) => <p className="my-2 first:mt-0 last:mb-0">{children}</p>,
          ul: ({ children }) => <ul className="my-3 list-disc space-y-1 pl-6">{children}</ul>,
          ol: ({ children }) => <ol className="my-3 list-decimal space-y-1 pl-6">{children}</ol>,
          h1: ({ children }) => <h1 className="mb-2 mt-5 text-xl font-semibold tracking-tight first:mt-0">{children}</h1>,
          h2: ({ children }) => <h2 className="mb-2 mt-5 text-lg font-semibold tracking-tight first:mt-0">{children}</h2>,
          h3: ({ children }) => <h3 className="mb-2 mt-4 text-base font-semibold first:mt-0">{children}</h3>,
          blockquote: ({ children }) => <blockquote className="my-3 border-l-2 border-violet-300 pl-4 text-stone-600 dark:text-zinc-400">{children}</blockquote>,
          table: ({ children }) => <div className="my-4 overflow-x-auto"><table className="w-full border-collapse text-left text-sm">{children}</table></div>,
          th: ({ children }) => <th className="border border-stone-200 bg-stone-50 px-3 py-2 font-semibold dark:border-zinc-700 dark:bg-zinc-800">{children}</th>,
          td: ({ children }) => <td className="border border-stone-200 px-3 py-2 dark:border-zinc-700">{children}</td>,
          hr: () => <hr className="my-4 border-stone-200 dark:border-zinc-700" />,
        }}>{message.content}</ReactMarkdown>
      </div>}
    </div>
  </article>;
}

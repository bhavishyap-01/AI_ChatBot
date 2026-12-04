"use client";

import { useEffect, useRef } from "react";
import { Sparkles } from "lucide-react";
import type { ChatMessage } from "@/lib/types";
import MessageBubble from "@/components/MessageBubble";

const suggestions = [
  { icon: "✦", label: "Explain something", prompt: "Explain a complex idea in a simple, intuitive way." },
  { icon: "⌘", label: "Write some code", prompt: "Help me write a small, well-documented Python function that finds duplicate items in a list." },
  { icon: "↗", label: "Plan my week", prompt: "Help me make a realistic, balanced plan for a productive week." },
  { icon: "◎", label: "Get inspired", prompt: "Give me five creative ideas for learning something new this month." },
];

export default function MessageList({ messages, loading, onSuggestion, onScroll }: {
  messages: ChatMessage[]; loading: boolean; onSuggestion: (prompt: string) => void; onScroll: (atBottom: boolean) => void;
}) {
  const endRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const shouldStick = useRef(true);

  useEffect(() => {
    if (shouldStick.current) endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading]);

  function handleScroll() {
    const el = scrollerRef.current;
    if (!el) return;
    shouldStick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 100;
    onScroll(shouldStick.current);
  }

  return <div ref={scrollerRef} onScroll={handleScroll} className="min-h-0 flex-1 overflow-y-auto">
    <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col px-4 py-8 sm:px-7 sm:py-10">
      {messages.length === 0 ? <div className="flex flex-1 flex-col items-center justify-center pb-8 pt-2 text-center">
        <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-[1.25rem] bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300"><Sparkles size={25} strokeWidth={1.7} /></div>
        <p className="mb-2 text-sm font-medium text-violet-700 dark:text-violet-300">A little room to think</p>
        <h1 className="text-3xl font-semibold tracking-[-0.04em] text-stone-900 dark:text-zinc-100 sm:text-4xl">What&apos;s on your mind?</h1>
        <p className="mt-3 max-w-sm text-sm leading-6 text-stone-500 dark:text-zinc-400">Ask anything, explore an idea, or pick a place to start.</p>
        <div className="mt-9 grid w-full max-w-[34rem] grid-cols-1 gap-2.5 sm:grid-cols-2">
          {suggestions.map((item) => <button key={item.label} onClick={() => onSuggestion(item.prompt)} className="group flex min-h-[4.25rem] items-center gap-3 rounded-xl border border-stone-200/80 bg-white/70 px-4 text-left transition hover:border-violet-200 hover:bg-white hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:border-zinc-800 dark:bg-zinc-900/70 dark:hover:border-violet-900 dark:hover:bg-zinc-900">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-stone-100 text-sm text-stone-500 transition group-hover:bg-violet-50 group-hover:text-violet-700 dark:bg-zinc-800 dark:text-zinc-400 dark:group-hover:bg-violet-950 dark:group-hover:text-violet-300">{item.icon}</span>
            <span className="text-sm font-medium text-stone-700 dark:text-zinc-300">{item.label}</span>
          </button>)}
        </div>
      </div> : <div className="flex flex-col gap-6 pb-8">
        {messages.map((message, index) => <MessageBubble key={`${index}-${message.role}`} message={message} waiting={loading && index === messages.length - 1 && message.role === "assistant"} />)}
      </div>}
      <div ref={endRef} />
    </div>
  </div>;
}

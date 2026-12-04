"use client";

import { useEffect, useRef } from "react";
import { ArrowUp, Square } from "lucide-react";

export default function ChatInput({ value, onChange, onSend, onStop, loading }: {
  value: string; onChange: (value: string) => void; onSend: () => void; onStop: () => void; loading: boolean;
}) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, [value]);

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      if (!loading && value.trim()) onSend();
    }
  }

  return <div className="border-t border-stone-200/70 bg-[#f9f8f6]/90 px-3 pb-3 pt-3 backdrop-blur-xl dark:border-zinc-800 dark:bg-zinc-950/90 sm:px-6 sm:pb-5 sm:pt-4">
    <div className="mx-auto max-w-3xl">
      <div className="flex items-end gap-2 rounded-[1.25rem] border border-stone-200 bg-white p-2 shadow-[0_4px_24px_rgba(40,30,20,0.06)] transition focus-within:border-violet-300 focus-within:ring-4 focus-within:ring-violet-500/10 dark:border-zinc-700 dark:bg-zinc-900 dark:focus-within:border-violet-700">
        <label className="sr-only" htmlFor="chat-input">Message Morrow</label>
        <textarea id="chat-input" ref={textareaRef} value={value} onChange={(e) => onChange(e.target.value)} onKeyDown={handleKeyDown} disabled={loading} rows={1} placeholder="Message Morrow..." aria-label="Message Morrow" className="max-h-[200px] min-h-10 flex-1 resize-none bg-transparent px-2 py-2 text-[0.9375rem] leading-6 text-stone-800 outline-none placeholder:text-stone-400 disabled:opacity-60 dark:text-zinc-100 dark:placeholder:text-zinc-500" />
        {loading ? <button onClick={onStop} aria-label="Stop generating" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-stone-100 text-stone-600 transition hover:bg-rose-100 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-rose-950 dark:hover:text-rose-300"><Square size={15} fill="currentColor" /></button>
          : <button onClick={onSend} disabled={!value.trim()} aria-label="Send message" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-600 text-white transition hover:bg-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-stone-400 dark:disabled:bg-zinc-800 dark:disabled:text-zinc-600"><ArrowUp size={19} strokeWidth={2.2} /></button>}
      </div>
      <p className="mt-2 text-center text-[0.6875rem] text-stone-400 dark:text-zinc-600">Morrow can make mistakes. Check important information.</p>
    </div>
  </div>;
}

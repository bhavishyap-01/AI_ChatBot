"use client";

import { useCallback, useRef, useState } from "react";
import { Bot, Plus, RotateCcw } from "lucide-react";
import type { ChatMessage } from "@/lib/types";
import MessageList from "@/components/MessageList";
import ChatInput from "@/components/ChatInput";

export default function Chat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [canRetry, setCanRetry] = useState(false);
  const controllerRef = useRef<AbortController | null>(null);

  const requestReply = useCallback(async (history: ChatMessage[]) => {
    const controller = new AbortController();
    controllerRef.current = controller;
    setLoading(true);
    setError(null);
    setCanRetry(false);
    setMessages([...history, { role: "assistant", content: "" }]);
    let received = "";
    try {
      const response = await fetch("/api/chat", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }), signal: controller.signal,
      });
      if (!response.ok) {
        const payload = await response.json().catch(() => ({})) as { error?: string };
        throw new Error(payload.error || `The request failed (${response.status}).`);
      }
      if (!response.body) throw new Error("The response stream was unavailable. Please try again.");
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        received += decoder.decode(value, { stream: true });
        setMessages([...history, { role: "assistant", content: received }]);
      }
      received += decoder.decode();
      setMessages([...history, { role: "assistant", content: received }]);
      if (!received) setError("The assistant returned an empty response. Please try again.");
      setCanRetry(!received);
    } catch (cause) {
      if (controller.signal.aborted) {
        setMessages(received ? [...history, { role: "assistant", content: received }] : history);
      } else {
        setError(cause instanceof Error ? cause.message : "Something went wrong. Please try again.");
        setCanRetry(true);
        if (received) setMessages([...history, { role: "assistant", content: received }]);
      }
    } finally {
      if (controllerRef.current === controller) controllerRef.current = null;
      setLoading(false);
    }
  }, []);

  function send(text = input) {
    const content = text.trim();
    if (!content || loading) return;
    const history: ChatMessage[] = [...messages, { role: "user", content }];
    setInput("");
    void requestReply(history);
  }

  function retry() {
    if (loading || messages.at(-1)?.role !== "assistant") return;
    const history = messages.slice(0, -1);
    if (history.at(-1)?.role === "user") void requestReply(history);
  }

  function newChat() {
    controllerRef.current?.abort();
    controllerRef.current = null;
    setMessages([]); setInput(""); setError(null); setCanRetry(false); setLoading(false);
  }

  return <main className="flex h-[100dvh] flex-col overflow-hidden bg-[#f9f8f6] text-stone-900 dark:bg-zinc-950 dark:text-zinc-100">
    <header className="z-10 flex h-[4.25rem] shrink-0 items-center justify-between border-b border-stone-200/70 bg-[#f9f8f6]/90 px-4 backdrop-blur-xl dark:border-zinc-800 dark:bg-zinc-950/90 sm:px-6">
      <a href="#" onClick={(event) => { event.preventDefault(); newChat(); }} aria-label="Morrow home" className="flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-600 text-white"><Bot size={17} /></span>
        <span className="text-[0.95rem] font-semibold tracking-[-0.02em]">morrow<span className="text-violet-600">.</span></span>
      </a>
      <button onClick={newChat} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-stone-200 bg-white/70 px-3 text-sm font-medium text-stone-600 transition hover:border-stone-300 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:bg-zinc-800"><Plus size={15} /> <span>New chat</span></button>
    </header>
    <MessageList messages={messages} loading={loading} onSuggestion={(prompt) => send(prompt)} onScroll={() => undefined} />
    {error && <div role="alert" className="mx-auto mb-3 flex w-[calc(100%-2rem)] max-w-3xl items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200">
      <span>{error}</span>{canRetry && <button onClick={retry} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-1 font-medium hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:hover:bg-rose-900"><RotateCcw size={13} />Retry</button>}
    </div>}
    <ChatInput value={input} onChange={setInput} onSend={() => send()} onStop={() => controllerRef.current?.abort()} loading={loading} />
  </main>;
}

"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneLight } from "react-syntax-highlighter/dist/cjs/styles/prism";

export default function CodeBlock({ language, code }: { language: string; code: string }) {
  const [copied, setCopied] = useState(false);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch { setCopied(false); }
  }

  return <div className="group my-4 overflow-hidden rounded-xl border border-stone-200 bg-[#faf9f7] dark:border-zinc-700 dark:bg-zinc-900">
    <div className="flex items-center justify-between border-b border-stone-200 px-4 py-2 dark:border-zinc-700">
      <span className="text-xs font-medium text-stone-500 dark:text-zinc-400">{language || "code"}</span>
      <button onClick={copyCode} aria-label={copied ? "Code copied" : "Copy code"} className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-stone-500 transition hover:bg-stone-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:text-zinc-400 dark:hover:bg-zinc-700">
        {copied ? <Check size={13} /> : <Copy size={13} />}{copied ? "Copied" : "Copy"}
      </button>
    </div>
    <SyntaxHighlighter language={language || "text"} style={oneLight} PreTag="div" customStyle={{ margin: 0, padding: "1rem", background: "transparent", fontSize: "0.8125rem", lineHeight: 1.7, overflowX: "auto" }} codeTagProps={{ style: { fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace" } }}>
      {code.replace(/\n$/, "")}
    </SyntaxHighlighter>
  </div>;
}

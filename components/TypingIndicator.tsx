export default function TypingIndicator() {
  return <span className="inline-flex items-center gap-1.5 py-1" aria-label="Assistant is typing">
    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet-400 [animation-delay:-0.3s]" />
    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet-400 [animation-delay:-0.15s]" />
    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet-400" />
  </span>;
}

"use client";

import { useEffect, useRef, useState } from "react";

type Message = { role: "user" | "assistant"; content: string };

const SUGGESTIONS = [
  "What projects has Mario built?",
  "Tell me about the trading bot",
  "Does he know Python?",
  "How do I contact him?",
];

const GREETING: Message = {
  role: "assistant",
  content:
    "Hi! 👋 I'm Mario's assistant. Ask me anything about his projects, skills, or background — or how to get in touch.",
};

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([GREETING]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading, open]);

  async function send(text: string) {
    const question = text.trim();
    if (!question || loading) return;

    const history: Message[] = [...messages, { role: "user", content: question }];
    // Strip the canned greeting before sending — the API requires a user-first history.
    const apiMessages = history.filter((m) => m !== GREETING);

    setMessages(history);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: apiMessages }),
      });

      if (!res.ok || !res.body) {
        const errText =
          res.status === 429
            ? "I'm getting a lot of questions right now — please try again in a moment."
            : "Sorry, something went wrong. Please try again, or email Mario directly.";
        setMessages((m) => [...m, { role: "assistant", content: errText }]);
        return;
      }

      // Stream the reply token-by-token into a single assistant message.
      setMessages((m) => [...m, { role: "assistant", content: "" }]);
      const reader = res.body.getReader();
      const decoder = new TextDecoder();

      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        setMessages((m) => {
          const copy = [...m];
          copy[copy.length - 1] = {
            role: "assistant",
            content: copy[copy.length - 1].content + chunk,
          };
          return copy;
        });
      }
    } catch {
      setMessages((m) => [
        ...m,
        { role: "assistant", content: "Network error — please check your connection and retry." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {/* Floating launcher button */}
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close chat" : "Open chat"}
        className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-accent text-2xl text-white shadow-lg transition hover:scale-105"
      >
        {open ? "✕" : "💬"}
      </button>

      {/* Chat panel */}
      {open && (
        <div
          className="fixed bottom-24 right-5 z-50 flex h-[32rem] w-[min(24rem,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border shadow-2xl animate-fade-up"
          style={{ borderColor: "var(--border)", background: "var(--bg-card)" }}
        >
          <header
            className="flex items-center gap-2 border-b px-4 py-3"
            style={{ borderColor: "var(--border)" }}
          >
            <span className="flex h-2.5 w-2.5 rounded-full bg-green-500" />
            <span className="text-sm font-semibold">Ask about Mario</span>
          </header>

          <div ref={scrollRef} className="chat-scroll flex-1 space-y-3 overflow-y-auto p-4">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${
                    m.role === "user" ? "bg-accent text-white" : ""
                  }`}
                  style={
                    m.role === "assistant"
                      ? { background: "var(--bg)", color: "var(--text)" }
                      : undefined
                  }
                >
                  {m.content || (loading && i === messages.length - 1 ? <TypingDots /> : "")}
                </div>
              </div>
            ))}
          </div>

          {/* Suggested questions (only before the first user message) */}
          {messages.filter((m) => m.role === "user").length === 0 && (
            <div className="flex flex-wrap gap-2 px-4 pb-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="rounded-full border px-3 py-1 text-xs transition hover:border-accent"
                  style={{ borderColor: "var(--border)" }}
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="flex items-center gap-2 border-t p-3"
            style={{ borderColor: "var(--border)" }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your question…"
              className="flex-1 rounded-lg border bg-transparent px-3 py-2 text-sm outline-none focus:border-accent"
              style={{ borderColor: "var(--border)" }}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="rounded-lg bg-accent px-3.5 py-2 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-40"
            >
              Send
            </button>
          </form>
        </div>
      )}
    </>
  );
}

function TypingDots() {
  return (
    <span className="inline-flex gap-1">
      <span className="h-2 w-2 animate-blink rounded-full bg-current" />
      <span className="h-2 w-2 animate-blink rounded-full bg-current [animation-delay:0.2s]" />
      <span className="h-2 w-2 animate-blink rounded-full bg-current [animation-delay:0.4s]" />
    </span>
  );
}

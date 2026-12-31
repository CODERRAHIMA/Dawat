"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ArrowUpRight,
  Bot,
  Loader2,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from "lucide-react";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
  "http://localhost:8080/api/v1";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const QUICK_PROMPTS = [
  "Wedding package for 150 guests under ৳800/person",
  "Corporate lunch menu combinations",
  "How do booking and Stripe payment work?",
];

const INITIAL_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Hi! I'm Dawat Assistant. Tell me your event type, guest count, budget per person, or food preference—I'll match live published Dawat packages or answer booking & payment questions.",
};

export default function DawatAssistantWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const msgCounterRef = useRef(0);

  useEffect(() => {
    if (!open) return;
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, isLoading, open]);

  const handleReset = () => {
    if (isLoading) return;
    setMessages([INITIAL_MESSAGE]);
    setErrorText(null);
    setInput("");
  };

  const sendMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || isLoading) return;

    msgCounterRef.current += 1;
    const userMsg: ChatMessage = {
      id: `u-${msgCounterRef.current}`,
      role: "user",
      content: text,
    };

    const historyPayload = messages
      .filter((m) => m.id !== "welcome")
      .slice(-8)
      .map(({ role, content }) => ({ role, content }));

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setErrorText(null);
    setIsLoading(true);

    try {
      const res = await fetch(`${API_BASE}/assistant/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history: historyPayload,
        }),
      });
      const json = await res.json().catch(() => ({}));

      if (!res.ok || !json?.data?.reply) {
        throw new Error(
          json?.message || "Could not get a reply from Dawat Assistant.",
        );
      }

      msgCounterRef.current += 1;
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${msgCounterRef.current}`,
          role: "assistant",
          content: String(json.data.reply),
        },
      ]);
    } catch (err) {
      setErrorText(
        err instanceof Error
          ? err.message
          : "Network error while contacting Dawat Assistant.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <div className="fixed right-6 bottom-8 z-50 sm:right-8 sm:bottom-10">
      {open ? (
        <section
          aria-label="Dawat Assistant chat"
          className="flex h-[34rem] w-[calc(100vw-3rem)] max-w-[24.5rem] flex-col overflow-hidden rounded-3xl border border-[#DFCBB2] bg-[#FFFCF7] shadow-[0_24px_64px_rgba(32,24,18,0.28)]"
        >
          <header className="flex items-center justify-between border-b border-[#4A3C31] bg-gradient-to-r from-[#2A221C] to-[#3B2F26] px-5 py-4 text-white">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-2xl bg-[#B77945] text-white shadow-sm ring-1 ring-white/20">
                <Bot size={19} />
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-serif text-[15px] font-bold leading-tight">
                    Dawat Assistant
                  </h2>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-medium text-emerald-200">
                    <span className="size-1.5 rounded-full bg-emerald-400" />
                    Live
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-[#E9DFD1]/80">
                  Packages, pricing & booking help
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {messages.length > 1 && (
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={isLoading}
                  title="New chat"
                  aria-label="Reset conversation"
                  className="rounded-xl p-2 text-[#E9DFD1]/80 transition hover:bg-white/10 hover:text-white disabled:opacity-40"
                >
                  <RotateCcw size={15} />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close Dawat Assistant"
                className="rounded-xl p-2 text-[#E9DFD1]/80 transition hover:bg-white/10 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>
          </header>

          <div
            ref={scrollRef}
            className="flex-1 space-y-3.5 overflow-y-auto bg-[#FFFCF7] p-4 text-[13px] leading-relaxed"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex items-end gap-2 ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {msg.role === "assistant" && (
                  <span className="mb-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-[#F5EBDD] text-[#B77945] ring-1 ring-[#E9DFD1]">
                    <Sparkles size={12} />
                  </span>
                )}
                <div
                  className={`max-w-[82%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 ${
                    msg.role === "user"
                      ? "rounded-br-md bg-[#B77945] text-white shadow-sm"
                      : "rounded-bl-md border border-[#E9DFD1] bg-[#F7EFE3] text-[#302821]"
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}

            {messages.length === 1 && !isLoading && (
              <div className="space-y-2 pt-1 pl-8">
                <p className="text-[10px] font-semibold tracking-wider text-[#8C7A69] uppercase">
                  Suggested questions
                </p>
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void sendMessage(prompt)}
                    className="group flex w-full items-center justify-between gap-2 rounded-2xl border border-[#DFCBB2] bg-white px-3.5 py-2.5 text-left text-xs font-medium text-[#302821] shadow-[0_2px_8px_rgba(48,40,33,0.04)] transition hover:border-[#B77945] hover:bg-[#F5EBDD]/50"
                  >
                    <span>{prompt}</span>
                    <ArrowUpRight
                      size={14}
                      className="shrink-0 text-[#B77945] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </button>
                ))}
              </div>
            )}

            {isLoading && (
              <div className="flex items-center gap-2 pl-8">
                <div className="inline-flex items-center gap-2 rounded-2xl border border-[#E9DFD1] bg-[#F7EFE3] px-3.5 py-2 text-xs text-[#6F655B]">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#B77945]" />
                  Checking live Dawat packages...
                </div>
              </div>
            )}

            {errorText && (
              <div className="rounded-2xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                {errorText}
              </div>
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            className="border-t border-[#E9DFD1] bg-[#FAF4EB] p-3.5"
          >
            <div className="flex items-center gap-2 rounded-2xl border border-[#D5C3AC] bg-white p-1.5 pl-3.5 shadow-inner focus-within:border-[#B77945] focus-within:ring-2 focus-within:ring-[#B77945]/20">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={isLoading}
                placeholder="Ask about packages, guests, budget..."
                className="h-9 flex-1 bg-transparent text-xs text-[#302821] placeholder:text-[#9A8A79] outline-none"
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                aria-label="Send message"
                className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#B77945] text-white transition hover:bg-[#98663A] disabled:opacity-45"
              >
                <Send size={15} />
              </button>
            </div>
          </form>
        </section>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open Dawat Assistant"
          className="group inline-flex cursor-pointer items-center gap-3 rounded-full border border-[#D5C3AC] bg-[#FFFCF7]/95 py-1.5 pr-4.5 pl-1.5 text-left text-[#302821] shadow-[0_14px_34px_rgba(20,14,10,0.32)] backdrop-blur-md transition duration-200 hover:-translate-y-0.5 hover:border-[#B77945] hover:bg-white"
        >
          <span className="flex size-9 items-center justify-center rounded-full bg-[#B77945] text-[#FFFCF7] shadow-sm transition group-hover:bg-[#9F6637]">
            <Sparkles size={16} strokeWidth={1.8} />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="inline-flex items-center gap-1.5 font-sans text-[13px] font-semibold tracking-tight text-[#302821]">
              Dawat Assistant
              <span className="size-1.5 rounded-full bg-emerald-500" />
            </span>
            <span className="text-[10.5px] font-normal text-[#6F655B]">
              Ask AI Concierge
            </span>
          </span>
        </button>
      )}
    </div>
  );
}

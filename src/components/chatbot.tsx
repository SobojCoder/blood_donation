
"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface ChatResponse {
  reply?: string;
  error?: string;
}

const INITIAL_MESSAGE: ChatMessage = {
  role: "assistant",
  content:
    "আসসালামু আলাইকুম! ❤️\nআমি আপনার Blood Donation Assistant। রক্তদান, Donation Request অথবা আমাদের Website সম্পর্কে যেকোনো প্রশ্ন করতে পারেন।",
};

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const [messages, setMessages] = useState<ChatMessage[]>([
    INITIAL_MESSAGE,
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, isLoading]);

  // Focus input when chatbot opens
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => inputRef.current?.focus(), 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const text = input.trim();

    if (!text || isLoading) return;

    const nextMessages: ChatMessage[] = [
      ...messages,
      { role: "user", content: text },
    ];

    setMessages(nextMessages);
    setInput("");
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: nextMessages,
        }),
      });

      const rawText = await response.text();
      let data: ChatResponse = {};

      if (rawText) {
        try {
          data = JSON.parse(rawText) as ChatResponse;
        } catch {
          throw new Error(
            response.ok
              ? "সার্ভার থেকে invalid response এসেছে। আবার চেষ্টা করুন।"
              : `Request failed (${response.status})`
          );
        }
      }

      const reply =
        typeof data.reply === "string" ? data.reply.trim() : "";

      // Always display any valid answer returned by the backend, even if the
      // response carries a non-2xx status.
      if (reply) {
        setMessages((previous) => [
          ...previous,
          {
            role: "assistant",
            content: reply,
          },
        ]);
      } else if (!response.ok) {
        throw new Error(data.error || `Request failed (${response.status})`);
      } else {
        throw new Error(
          data.error || "দুঃখিত, কোনো উত্তর পাওয়া যায়নি। আবার চেষ্টা করুন।"
        );
      }
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "দুঃখিত, আবার চেষ্টা করুন।"
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Custom Animation */}
      <style jsx global>{`
        @keyframes chatbot-pop {
          from {
            opacity: 0;
            transform: translateY(25px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes chatbot-pulse {
          0%, 100% {
            box-shadow: 0 0 0 0 rgba(220, 38, 38, 0.3);
          }
          50% {
            box-shadow: 0 0 0 12px rgba(220, 38, 38, 0);
          }
        }

        @keyframes chatbot-dot {
          0%, 60%, 100% {
            transform: translateY(0);
            opacity: 0.4;
          }
          30% {
            transform: translateY(-5px);
            opacity: 1;
          }
        }

        .chatbot-pop {
          animation: chatbot-pop 0.3s ease-out;
        }

        .chatbot-pulse {
          animation: chatbot-pulse 2s infinite;
        }

        .chatbot-dot {
          animation: chatbot-dot 1s infinite;
        }

        .chatbot-dot:nth-child(2) {
          animation-delay: 0.15s;
        }

        .chatbot-dot:nth-child(3) {
          animation-delay: 0.3s;
        }
      `}</style>

      {/* Chat Window */}
      {isOpen && (
        <section
          aria-label="Blood Donation Chat Assistant"
          className="chatbot-pop fixed bottom-24 right-4 z-[100] flex h-[min(590px,75vh)] w-[min(390px,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-2xl dark:border-gray-700 dark:bg-gray-950 sm:right-6"
        >
          {/* Header */}
          <div className="relative overflow-hidden bg-gradient-to-br from-red-700 via-red-600 to-rose-500 px-5 py-5 text-white">
            <div className="absolute -right-10 -top-12 h-36 w-36 rounded-full bg-white/10" />
            <div className="absolute -bottom-16 right-20 h-32 w-32 rounded-full bg-white/10" />

            <div className="relative flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/30 bg-white/20 text-2xl shadow-inner">
                  ❤️
                </div>

                <div>
                  <h3 className="text-base font-bold tracking-wide">
                    Blood Assistant
                  </h3>

                  <div className="mt-1 flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-green-300" />
                    <p className="text-xs text-red-100">
                      Here to help you
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close chatbot"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 text-xl transition hover:rotate-90 hover:bg-white/25"
              >
                ×
              </button>
            </div>

            <p className="relative mt-4 text-xs leading-relaxed text-red-100">
              Connecting people. Saving lives. ❤️
            </p>
          </div>

          {/* Chat Messages */}
          <div className="flex-1 space-y-5 overflow-y-auto bg-gray-50/80 p-4 dark:bg-gray-900">
            <div className="text-center">
              <span className="rounded-full bg-gray-200/80 px-3 py-1 text-[10px] font-medium text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                TODAY
              </span>
            </div>

            {messages.map((message, index) => {
              const isUser = message.role === "user";

              return (
                <div
                  key={index}
                  className={`flex items-end gap-2 ${
                    isUser ? "justify-end" : "justify-start"
                  }`}
                >
                  {!isUser && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-red-100 text-sm dark:bg-red-950">
                      ❤️
                    </div>
                  )}

                  <div
                    className={`max-w-[82%] whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-[13px] leading-relaxed shadow-sm ${
                      isUser
                        ? "rounded-br-sm bg-gradient-to-br from-red-600 to-rose-500 text-white"
                        : "rounded-bl-sm border border-gray-100 bg-white text-gray-700 dark:border-gray-800 dark:bg-gray-800 dark:text-gray-200"
                    }`}
                  >
                    {message.content}
                  </div>
                </div>
              );
            })}

            {/* Typing Indicator */}
            {isLoading && (
              <div className="flex items-end gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-red-100 text-sm dark:bg-red-950">
                  ❤️
                </div>

                <div className="flex items-center gap-1 rounded-2xl rounded-bl-sm border border-gray-100 bg-white px-4 py-4 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                  <span className="chatbot-dot h-2 w-2 rounded-full bg-red-500" />
                  <span className="chatbot-dot h-2 w-2 rounded-full bg-red-500" />
                  <span className="chatbot-dot h-2 w-2 rounded-full bg-red-500" />
                </div>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-600 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
                {error}
                <button
                  type="button"
                  onClick={() => setError("")}
                  className="ml-2 font-semibold underline"
                >
                  Dismiss
                </button>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Footer / Input */}
          <div className="border-t border-gray-100 bg-white p-4 dark:border-gray-800 dark:bg-gray-950">
            <form onSubmit={handleSubmit}>
              <div className="flex items-center gap-2 rounded-2xl border border-gray-200 bg-gray-50 p-1.5 transition focus-within:border-red-400 focus-within:ring-2 focus-within:ring-red-100 dark:border-gray-700 dark:bg-gray-900 dark:focus-within:ring-red-950">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder="আপনার প্রশ্ন লিখুন..."
                  disabled={isLoading}
                  maxLength={2000}
                  className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-gray-800 outline-none placeholder:text-gray-400 disabled:opacity-50 dark:text-white"
                />

                <button
                  type="submit"
                  disabled={!input.trim() || isLoading}
                  aria-label="Send message"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-600 text-white shadow-md transition hover:bg-red-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {isLoading ? (
                    <svg
                      className="h-5 w-5 animate-spin"
                      viewBox="0 0 24 24"
                      fill="none"
                    >
                      <circle
                        cx="12"
                        cy="12"
                        r="9"
                        stroke="currentColor"
                        strokeWidth="3"
                        className="opacity-25"
                      />
                      <path
                        d="M21 12a9 9 0 0 0-9-9"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                    </svg>
                  ) : (
                    <svg
                      className="h-5 w-5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="m22 2-7 20-4-9-9-4Z" />
                      <path d="M22 2 11 13" />
                    </svg>
                  )}
                </button>
              </div>
            </form>

            <p className="mt-3 text-center text-[10px] text-gray-400">
              Powered by AI • Blood Donation Platform ❤️
            </p>
          </div>
        </section>
      )}

      {/* Floating Chat Button */}
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-label={isOpen ? "Close chat" : "Open chat"}
        className={`fixed bottom-10 right-5 z-[100] flex items-center gap-3 rounded-full bg-gradient-to-r from-red-600 to-rose-500 px-5 py-3.5 text-white shadow-xl shadow-red-500/30 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-red-500/40 active:scale-95 ${
          !isOpen ? "chatbot-pulse" : ""
        }`}
      >
        {isOpen ? (
          <>
            <span className="text-lg">✕</span>
            <span className="text-sm font-semibold">Close Chat</span>
          </>
        ) : (
          <>
            <span className="text-xl">💬</span>
            <span className="text-sm font-semibold">Chat with us</span>
          </>
        )}
      </button>
    </>
  );
}

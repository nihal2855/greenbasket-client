"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
    AlertCircle,
    Bot,
    Loader2,
    Send,
    Sparkles,
    Trash2,
    X,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

const INITIAL_MESSAGE = {
    role: "model",
    text: "Hi! I am the GreenBasket AI Grocery Assistant. Ask me for meal-based shopping lists, weekly groceries, product units, or alternatives for out-of-stock items.",
};

const QUICK_PROMPTS = [
    "Suggest a weekly grocery list for 2 people",
    "What can I buy instead of Sagar Bananas?",
    "Give me ingredients for chicken curry",
    "Explain rice and dal quantities for 4 servings",
];

function renderBoldText(line, lineIndex) {
    const parts = line.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, idx) => {
        if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
            return (
                <strong key={`${lineIndex}-${idx}`} className="font-bold text-[#111827]">
                    {part.slice(2, -2)}
                </strong>
            );
        }
        return <span key={`${lineIndex}-${idx}`}>{part}</span>;
    });
}

function FormattedReply({ text }) {
    const lines = String(text || "").split("\n");
    return (
        <div className="space-y-1 text-sm leading-relaxed text-[#1f2937]">
            {lines.map((line, index) => {
                if (!line.trim()) {
                    return <div key={index} className="h-1.5" />;
                }
                return <p key={index}>{renderBoldText(line, index)}</p>;
            })}
        </div>
    );
}

export default function GroceryAssistant() {
    const [open, setOpen] = useState(false);
    const [messages, setMessages] = useState([INITIAL_MESSAGE]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");
    const endRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => {
        function handleOpen() {
            setOpen(true);
        }
        window.addEventListener("gb:open-ai", handleOpen);
        return () => window.removeEventListener("gb:open-ai", handleOpen);
    }, []);

    useEffect(() => {
        if (open) {
            endRef.current?.scrollIntoView({ behavior: "smooth" });
            inputRef.current?.focus();
        }
    }, [open, messages, loading]);

    async function sendMessage(rawText) {
        const trimmed = String(rawText ?? input).trim();
        if (!trimmed || loading) return;

        setErrorMsg("");
        setInput("");

        const historyPayload = messages
            .slice(-6)
            .map((m) => ({ role: m.role, text: m.text }));

        setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
        setLoading(true);

        try {
            const data = await apiFetch("/api/ai/chat", {
                method: "POST",
                body: { message: trimmed, history: historyPayload },
            });

            setMessages((prev) => [
                ...prev,
                {
                    role: "model",
                    text:
                        data?.reply ||
                        "Sorry, I could not generate a helpful reply right now. Please try again.",
                },
            ]);
        } catch (err) {
            setErrorMsg(
                err?.status === 429
                    ? "The AI assistant reached its temporary usage limit. Please wait a moment and try again."
                    : err?.message || "Unable to reach the AI assistant right now."
            );
        } finally {
            setLoading(false);
        }
    }

    function handleSubmit(event) {
        event.preventDefault();
        sendMessage(input);
    }

    function handleClear() {
        setMessages([INITIAL_MESSAGE]);
        setErrorMsg("");
    }

    return (
        <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
            <AnimatePresence>
                {open && (
                    <motion.section
                        initial={{ opacity: 0, y: 20, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.96 }}
                        transition={{ duration: 0.2 }}
                        aria-label="GreenBasket AI Grocery Assistant"
                        className="mb-3 w-[calc(100vw-2.5rem)] sm:w-[390px] h-[540px] max-h-[78vh] rounded-3xl border border-[#dcece0] bg-white shadow-2xl flex flex-col overflow-hidden"
                    >
                        <header className="bg-[#15803d] text-white px-4 py-3.5 flex items-center justify-between gap-3 shrink-0">
                            <div className="flex items-center gap-2.5 min-w-0">
                                <div className="h-9 w-9 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
                                    <Sparkles className="h-5 w-5" />
                                </div>
                                <div className="min-w-0">
                                    <h2 className="text-sm font-extrabold leading-tight truncate">
                                        GreenBasket AI Assistant
                                    </h2>
                                    <p className="text-[11px] text-emerald-100 truncate">
                                        Live catalogue & meal helper
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-1">
                                <button
                                    type="button"
                                    onClick={handleClear}
                                    title="Clear chat"
                                    aria-label="Clear chat"
                                    className="h-8 w-8 rounded-lg hover:bg-white/15 flex items-center justify-center transition-colors cursor-pointer"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setOpen(false)}
                                    aria-label="Close AI Assistant"
                                    className="h-8 w-8 rounded-lg hover:bg-white/15 flex items-center justify-center transition-colors cursor-pointer"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>
                        </header>

                        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-[#f8faf8]">
                            {messages.map((msg, idx) => (
                                <div
                                    key={idx}
                                    className={`flex gap-2 ${msg.role === "user" ? "justify-end" : "justify-start"
                                        }`}
                                >
                                    {msg.role === "model" && (
                                        <div className="h-7 w-7 rounded-lg bg-[#e6f6ea] text-[#15803d] flex items-center justify-center shrink-0 mt-0.5">
                                            <Bot className="h-4 w-4" />
                                        </div>
                                    )}
                                    <div
                                        className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 shadow-xs ${msg.role === "user"
                                                ? "bg-[#15803d] text-white text-sm whitespace-pre-wrap rounded-tr-sm"
                                                : "bg-white border border-[#dcece0] rounded-tl-sm"
                                            }`}
                                    >
                                        {msg.role === "user" ? msg.text : <FormattedReply text={msg.text} />}
                                    </div>
                                </div>
                            ))}

                            {messages.length === 1 && !loading && (
                                <div className="pt-1 space-y-1.5">
                                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#6b7280]">
                                        Try asking
                                    </p>
                                    <div className="flex flex-wrap gap-1.5">
                                        {QUICK_PROMPTS.map((prompt) => (
                                            <button
                                                key={prompt}
                                                type="button"
                                                onClick={() => sendMessage(prompt)}
                                                className="rounded-xl border border-[#dcece0] bg-white px-3 py-1.5 text-xs font-medium text-[#15803d] hover:bg-[#f4fbf6] hover:border-[#15803d] transition-colors text-left cursor-pointer"
                                            >
                                                {prompt}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {loading && (
                                <div className="flex items-center gap-2">
                                    <div className="h-7 w-7 rounded-lg bg-[#e6f6ea] text-[#15803d] flex items-center justify-center shrink-0">
                                        <Bot className="h-4 w-4" />
                                    </div>
                                    <div className="rounded-2xl rounded-tl-sm border border-[#dcece0] bg-white px-4 py-2.5 flex items-center gap-2 text-xs font-medium text-[#4b5563]">
                                        <Loader2 className="h-3.5 w-3.5 animate-spin text-[#15803d]" />
                                        Checking live grocery catalogue...
                                    </div>
                                </div>
                            )}

                            {errorMsg && (
                                <div className="rounded-2xl border border-red-200 bg-red-50 px-3.5 py-2.5 flex items-start gap-2 text-xs text-red-700">
                                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                                    <span>{errorMsg}</span>
                                </div>
                            )}

                            <div ref={endRef} />
                        </div>

                        <form
                            onSubmit={handleSubmit}
                            className="border-t border-[#dcece0] bg-white p-3 flex items-center gap-2 shrink-0"
                        >
                            <input
                                ref={inputRef}
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                maxLength={800}
                                placeholder="Ask about groceries, meals, units..."
                                className="flex-1 rounded-xl border border-[#dcece0] bg-[#f8faf8] px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#6b7280] focus:outline-none focus:border-[#15803d] focus:bg-white transition-colors"
                            />
                            <button
                                type="submit"
                                disabled={loading || !input.trim()}
                                aria-label="Send message"
                                className="h-10 w-10 rounded-xl bg-[#15803d] text-white flex items-center justify-center hover:bg-[#166534] disabled:opacity-50 disabled:cursor-not-allowed transition-colors shrink-0 cursor-pointer"
                            >
                                {loading ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                    <Send className="h-4 w-4" />
                                )}
                            </button>
                        </form>
                    </motion.section>
                )}
            </AnimatePresence>

            <motion.button
                type="button"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setOpen((prev) => !prev)}
                aria-label="Toggle GreenBasket AI Grocery Assistant"
                className="inline-flex items-center gap-2 rounded-full bg-[#15803d] hover:bg-[#166534] text-white font-bold text-sm px-4 py-3.5 shadow-xl shadow-emerald-900/25 transition-colors cursor-pointer"
            >
                {open ? (
                    <X className="h-5 w-5" />
                ) : (
                    <>
                        <Sparkles className="h-5 w-5" />
                        <span className="hidden sm:inline">AI Assistant</span>
                    </>
                )}
            </motion.button>
        </div>
    );
}

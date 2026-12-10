"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MessageCircle, X, Send, ExternalLink, Sparkles } from "lucide-react";
import { OFFICIAL_WHATSAPP, OFFICIAL_WHATSAPP_INTL } from "@/components/PaymentQr";

export interface TestSeriesFooterAndChatProps {
  onNavigate: (hash: string) => void;
}

interface ChatMessage {
  id: string;
  sender: "bot" | "user";
  text: string;
}

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: "welcome",
    sender: "bot",
    text: "Assalam-o-Alaikum! Welcome to PaperWala Test Series 2027. Ask about free demo chapters, custom schedules, or Early Bird Pro (Rs 1,000/class).",
  },
];

export function TestSeriesFooterAndChat({ onNavigate }: TestSeriesFooterAndChatProps) {
  const [chatOpen, setChatOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);

  const handleSend = (textOverride?: string) => {
    const q = (textOverride ?? draft).trim();
    if (!q) return;
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: "user",
      text: q,
    };

    const lower = q.toLowerCase();
    let replyText =
      `For instant activation or custom academy support, message our team on WhatsApp (${OFFICIAL_WHATSAPP}) or open Plans & Pricing.`;
    if (lower.includes("free") || lower.includes("demo")) {
      replyText =
        "Chapters 1 & 2 of every subject across Class 9, Class 10, 1st Year, and 2nd Year are 100% free in the demo — with full bilingual A4 PDF printing!";
    } else if (lower.includes("price") || lower.includes("pro") || lower.includes("1000") || lower.includes("plan")) {
      replyText =
        "Early Bird Pro is Rs 1,000 per class (75% off Rs 4,000), or Rs 2,500 for all 4 classes (9th, 10th, 1st Year, 2nd Year) with editable Word (.docx) export & your own academy header.";
    } else if (lower.includes("schedule")) {
      replyText =
        "Open any class (e.g. Class 9) and click 'Test schedule' to generate a custom multi-page A4 date-sheet across selected subjects and patterns.";
    }

    const botMsg: ChatMessage = {
      id: `b-${Date.now() + 1}`,
      sender: "bot",
      text: replyText,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    if (!textOverride) setDraft("");
  };

  return (
    <>
      <footer
        className="ts-footer ts-no-print"
        style={{
          borderTop: "1px solid var(--ts-line)",
          background: "var(--ts-card)",
          color: "var(--ts-muted)",
        }}
      >
        <div
          style={{ maxWidth: 1180, margin: "0 auto", padding: "20px 16px" }}
          className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-medium"
        >
          <div className="text-center sm:text-left">
            &copy; 2026 PaperWala &bull; PaperWala Test Series 2027 (9th, 10th, 1st Year, 2nd Year)
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 font-semibold" style={{ color: "var(--ts-ink-2)" }}>
            <button
              type="button"
              onClick={() => onNavigate("dashboard")}
              className="bg-transparent border-0 p-0 cursor-pointer hover:underline"
              style={{ color: "inherit", font: "inherit" }}
            >
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => onNavigate("plans")}
              className="bg-transparent border-0 p-0 cursor-pointer hover:underline"
              style={{ color: "inherit", font: "inherit" }}
            >
              Plans &amp; Pricing
            </button>
            <Link href="/" className="hover:underline" style={{ color: "inherit" }}>
              PaperWala Studio
            </Link>
            <Link href="/about" className="hover:underline" style={{ color: "inherit" }}>
              About
            </Link>
            <Link href="/contact" className="hover:underline" style={{ color: "inherit" }}>
              Contact
            </Link>
          </div>
        </div>
      </footer>

      {/* Support Chat Drawer */}
      {chatOpen && (
        <div
          className="ts-no-print fixed bottom-20 right-4 sm:right-5 z-50 w-[calc(100vw-2rem)] max-w-[360px] rounded-2xl overflow-hidden shadow-2xl flex flex-col"
          style={{
            background: "var(--ts-card)",
            border: "1px solid var(--ts-line)",
            color: "var(--ts-ink)",
          }}
        >
          <div
            className="px-4 py-3 flex items-center justify-between gap-2 text-white"
            style={{ background: "linear-gradient(135deg, #12224a 0%, #2350c8 100%)" }}
          >
            <div className="flex items-center gap-2 min-w-0">
              <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-extrabold truncate">PaperWala Test Series Support</div>
                <div className="text-[10px] opacity-80 truncate">WhatsApp: {OFFICIAL_WHATSAPP}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setChatOpen(false)}
              aria-label="Close support chat"
              className="p-1 rounded-lg bg-white/15 hover:bg-white/25 text-white cursor-pointer border-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div
            className="p-3 space-y-2.5 max-h-64 overflow-y-auto text-xs"
            style={{ background: "var(--ts-bg)" }}
          >
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className="max-w-[85%] px-3 py-2 rounded-xl leading-relaxed"
                  style={
                    m.sender === "user"
                      ? { background: "var(--ts-accent)", color: "#ffffff" }
                      : {
                          background: "var(--ts-card)",
                          color: "var(--ts-ink)",
                          border: "1px solid var(--ts-line)",
                        }
                  }
                >
                  {m.text}
                </div>
              </div>
            ))}
          </div>

          <div
            className="px-3 py-2 flex flex-wrap gap-1.5"
            style={{ borderTop: "1px solid var(--ts-line)", background: "var(--ts-card)" }}
          >
            {["Free demo?", "Pro pricing?", "Test schedule?"].map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => handleSend(chip)}
                className="px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer border-0"
                style={{ background: "var(--ts-accent-soft)", color: "var(--ts-accent)" }}
              >
                {chip}
              </button>
            ))}
            <a
              href={`https://wa.me/${OFFICIAL_WHATSAPP_INTL}?text=${encodeURIComponent(
                "Assalam-o-Alaikum! I have a question about PaperWala Test Series 2027."
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold text-white no-underline"
              style={{ background: "#0b7a55" }}
            >
              <span>WhatsApp</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-2.5 flex items-center gap-2"
            style={{ borderTop: "1px solid var(--ts-line)", background: "var(--ts-card)" }}
          >
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Ask a quick question..."
              className="flex-1 px-3 py-2 rounded-lg text-xs outline-none"
              style={{
                background: "var(--ts-bg)",
                color: "var(--ts-ink)",
                border: "1px solid var(--ts-line)",
              }}
            />
            <button
              type="submit"
              aria-label="Send message"
              className="ts-btn ts-btn-primary px-3 py-2"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Support Chat FAB */}
      <button
        type="button"
        onClick={() => setChatOpen((prev) => !prev)}
        className="ts-fab ts-no-print"
        aria-label="Toggle Support Chat"
      >
        <MessageCircle className="w-4 h-4" />
        <span>Support</span>
      </button>
    </>
  );
}

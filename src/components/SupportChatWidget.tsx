"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  ExternalLink,
  Loader2,
  Lock,
  LogIn,
  MessageCircle,
  MessageSquarePlus,
  PhoneCall,
  Send,
  ShieldCheck,
  Sparkles,
  User,
  UserPlus,
  X,
} from "lucide-react";
import {
  OFFICIAL_WHATSAPP,
  OFFICIAL_WHATSAPP_INTL,
} from "@/components/PaymentQr";
import { fetchClientMe, invalidateClientMeCache } from "@/lib/client-auth-cache";
import type {
  SupportConversation,
  SupportMessage,
} from "@/lib/support-chat";

const ClientAuthModal = dynamic(
  () => import("@/components/ClientAuthModal").then((mod) => mod.ClientAuthModal),
  { ssr: false }
);

const QUICK_TOPICS = [
  "Subscription & Payment",
  "Send Payment Receipt",
  "Paper Generation",
  "Question Bank",
  "Technical Help",
];

const LEGACY_VISITOR_TOKEN_KEY = "pw_support_visitor_token_v1";
const LEGACY_CHAT_CACHE_KEY = "pw_support_cache_v1";

function getAccountCacheKey(userId: string) {
  return `pw_support_user_cache_v2_${userId}`;
}

interface LinkedUserAccount {
  id: string;
  fullName: string;
  email: string;
  phone?: string | null;
  academyName?: string | null;
  planName?: string | null;
  subscriptionStatus?: string | null;
}

export function SupportChatWidget() {
  const pathname = usePathname() || "";
  const router = useRouter();

  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const [loggedUser, setLoggedUser] = useState<LinkedUserAccount | null>(null);
  const [conversation, setConversation] = useState<SupportConversation | null>(
    null
  );
  const [conversations, setConversations] = useState<SupportConversation[]>([]);
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [copiedPhone, setCopiedPhone] = useState(false);

  // New conversation form state
  const [subject, setSubject] = useState("Subscription & Payment");
  const [draft, setDraft] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [forceNewForm, setForceNewForm] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const conversationRef = useRef<SupportConversation | null>(null);

  useEffect(() => {
    conversationRef.current = conversation;
  }, [conversation]);

  useEffect(() => {
    const onToggle = () => {
      setIsOpen((prev) => {
        const next = !prev;
        if (next) {
          fetchChat(true);
        }
        return next;
      });
    };
    window.addEventListener("paperwala:toggle-support-chat", onToggle);
    return () => window.removeEventListener("paperwala:toggle-support-chat", onToggle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hideWidget =
    pathname.startsWith("/admin") ||
    pathname === "/login" ||
    pathname.startsWith("/test-series");

  const saveAccountCache = useCallback(
    (
      userId: string,
      conv: SupportConversation | null,
      msgs: SupportMessage[],
      convList: SupportConversation[]
    ) => {
      if (typeof window === "undefined" || !userId) return;
      try {
        window.localStorage.removeItem(LEGACY_CHAT_CACHE_KEY);
        window.localStorage.setItem(
          getAccountCacheKey(userId),
          JSON.stringify({
            conversation: conv,
            messages: msgs,
            conversations: convList,
          })
        );
      } catch {
        // ignore storage quota errors
      }
    },
    []
  );

  const clearInMemoryChatState = useCallback(() => {
    setLoggedUser(null);
    setConversation(null);
    setConversations([]);
    setMessages([]);
    setUnreadCount(0);
    setForceNewForm(false);
    setErrorMsg(null);
  }, []);

  const fetchChat = useCallback(
    async (markRead: boolean, targetConversationId?: string | null) => {
      if (hideWidget) return;
      try {
        let legacyVisitorToken = "";
        if (typeof window !== "undefined") {
          try {
            legacyVisitorToken =
              window.localStorage.getItem(LEGACY_VISITOR_TOKEN_KEY) || "";
          } catch {
            // ignore storage errors
          }
        }

        const convId =
          targetConversationId !== undefined
            ? targetConversationId || ""
            : conversationRef.current?.id || "";

        const params = new URLSearchParams();
        if (markRead) params.set("markRead", "1");
        if (convId) params.set("conversationId", convId);
        if (legacyVisitorToken) params.set("visitorToken", legacyVisitorToken);

        const res = await fetch(`/api/support-chat?${params.toString()}`, {
          headers: legacyVisitorToken
            ? { "x-support-token": legacyVisitorToken }
            : undefined,
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = await res.json();

        if (data.requireLogin || !data.account) {
          clearInMemoryChatState();
          return;
        }

        const account: LinkedUserAccount = data.account;
        setLoggedUser(account);

        // Once claimed by the account, clear legacy anonymous token
        if (typeof window !== "undefined" && legacyVisitorToken) {
          try {
            window.localStorage.removeItem(LEGACY_VISITOR_TOKEN_KEY);
            window.localStorage.removeItem(LEGACY_CHAT_CACHE_KEY);
          } catch {
            // ignore
          }
        }

        const nextConv: SupportConversation | null = data.conversation || null;
        const nextList: SupportConversation[] = Array.isArray(
          data.conversations
        )
          ? data.conversations
          : nextConv
          ? [nextConv]
          : [];
        const nextMsgs: SupportMessage[] = Array.isArray(data.messages)
          ? data.messages
          : [];

        setConversation(nextConv);
        setConversations(nextList);
        setMessages(nextMsgs);
        setUnreadCount(
          markRead
            ? nextList.reduce(
                (sum, c) =>
                  sum + (c.id === nextConv?.id ? 0 : Number(c.unreadByUser || 0)),
                0
              )
            : Number(
                data.totalUnread ?? nextConv?.unreadByUser ?? 0
              )
        );
        saveAccountCache(account.id, nextConv, nextMsgs, nextList);
      } catch {
        // ignore transient network errors
      }
    },
    [hideWidget, clearInMemoryChatState, saveAccountCache]
  );

  const isOpenRef = useRef(isOpen);
  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  // Initial load (deferred to idle so it never blocks first paint/LCP) & listen for login/logout events
  useEffect(() => {
    if (hideWidget) return;
    let cancelled = false;

    async function init() {
      setLoading(true);
      try {
        const meData = await fetchClientMe();
        if (cancelled) return;

        if (!meData?.client?.id) {
          // Not logged in — skip calling /api/support-chat completely
          clearInMemoryChatState();
          return;
        }

        if (typeof window !== "undefined") {
          try {
            const cachedRaw = window.localStorage.getItem(
              getAccountCacheKey(meData.client.id)
            );
            if (cachedRaw) {
              const parsed = JSON.parse(cachedRaw);
              if (parsed?.conversation && Array.isArray(parsed?.messages)) {
                setConversation(parsed.conversation);
                setMessages(parsed.messages);
                if (Array.isArray(parsed.conversations)) {
                  setConversations(parsed.conversations);
                }
              }
            }
          } catch {
            // ignore invalid cache
          }
        }

        await fetchChat(isOpenRef.current);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    let idleHandle: number | null = null;
    let timeoutHandle: ReturnType<typeof setTimeout> | null = null;
    if (typeof window !== "undefined" && "requestIdleCallback" in window) {
      idleHandle = (window as Window & { requestIdleCallback: (cb: () => void, opts?: { timeout: number }) => number }).requestIdleCallback(
        () => {
          if (!cancelled) init();
        },
        { timeout: 1500 }
      );
    } else {
      timeoutHandle = setTimeout(() => {
        if (!cancelled) init();
      }, 400);
    }

    const handleAuthChanged = () => {
      conversationRef.current = null;
      fetchClientMe().then((meData) => {
        if (cancelled) return;
        if (!meData?.client?.id) {
          clearInMemoryChatState();
          return;
        }
        fetchChat(isOpenRef.current, null);
      });
    };

    if (typeof window !== "undefined") {
      window.addEventListener("pw-auth-changed", handleAuthChanged);
    }

    return () => {
      cancelled = true;
      if (idleHandle !== null && typeof window !== "undefined" && "cancelIdleCallback" in window) {
        (window as Window & { cancelIdleCallback: (id: number) => void }).cancelIdleCallback(idleHandle);
      }
      if (timeoutHandle !== null) {
        clearTimeout(timeoutHandle);
      }
      if (typeof window !== "undefined") {
        window.removeEventListener("pw-auth-changed", handleAuthChanged);
      }
    };
  }, [hideWidget, fetchChat, clearInMemoryChatState]);

  // Poll for admin replies while user is logged in (paused when browser tab is hidden)
  useEffect(() => {
    if (hideWidget || !loggedUser) return;
    const intervalMs = isOpen ? 5000 : 30000;
    const timer = setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      fetchChat(isOpen);
    }, intervalMs);

    const handleVisibility = () => {
      if (typeof document !== "undefined" && !document.hidden && isOpen) {
        fetchChat(true);
      }
    };
    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", handleVisibility);
    }

    return () => {
      clearInterval(timer);
      if (typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", handleVisibility);
      }
    };
  }, [hideWidget, isOpen, loggedUser, fetchChat]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  if (hideWidget) return null;

  const showStarterForm = !conversation || forceNewForm;

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(OFFICIAL_WHATSAPP);
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const buildWhatsAppHref = () => {
    const sender = loggedUser?.fullName || "Educator";
    const contact = loggedUser?.phone || loggedUser?.email || "";
    const msgBody =
      draft.trim() ||
      `Assalam-o-Alaikum PaperWala Support! I need help regarding ${subject}.`;
    const fullText = `${msgBody}\n\nAccount: ${sender}${
      contact ? `\nLogin: ${contact}` : ""
    }${loggedUser?.academyName ? `\nInstitute: ${loggedUser.academyName}` : ""}`;
    return `https://wa.me/${OFFICIAL_WHATSAPP_INTL}?text=${encodeURIComponent(
      fullText
    )}`;
  };

  const handleSelectConversation = async (convId: string) => {
    setForceNewForm(false);
    setErrorMsg(null);
    await fetchChat(true, convId);
  };

  const handleSend = async (e?: React.FormEvent | React.KeyboardEvent) => {
    if (e) e.preventDefault();
    if (!loggedUser) {
      setAuthModalOpen(true);
      return;
    }

    const content = draft.trim();
    if (!content || sending) return;

    setErrorMsg(null);
    setSending(true);
    try {
      const payload = showStarterForm
        ? {
            action: forceNewForm ? "new_conversation" : "send_message",
            subject,
            content,
          }
        : {
            action: "send_message",
            conversationId: conversation?.id,
            content,
          };

      const res = await fetch("/api/support-chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.status === 401 || data.requireLogin) {
        clearInMemoryChatState();
        setAuthModalOpen(true);
        return;
      }

      if (!res.ok) {
        setErrorMsg(data.error || "Could not send message.");
        return;
      }

      setDraft("");
      setForceNewForm(false);

      if (data.conversation) {
        const nextMessages: SupportMessage[] = Array.isArray(data.messages)
          ? data.messages
          : data.message
          ? [...messages, data.message]
          : messages;
        const nextList: SupportConversation[] = Array.isArray(
          data.conversations
        )
          ? data.conversations
          : [data.conversation];

        setConversation(data.conversation);
        setConversations(nextList);
        setMessages(nextMessages);
        saveAccountCache(
          loggedUser.id,
          data.conversation,
          nextMessages,
          nextList
        );
      } else {
        await fetchChat(true);
      }
    } catch {
      setErrorMsg("Network error. Please try again or use WhatsApp above.");
    } finally {
      setSending(false);
    }
  };

  // Avoid overlapping the sticky bottom dock on /select-questions
  const positionClass =
    pathname === "/select-questions"
      ? "bottom-24 right-3 sm:bottom-24 sm:right-6"
      : "bottom-4 right-3 sm:bottom-6 sm:right-6";

  return (
    <>
      <div
        className={`fixed ${positionClass} z-[90] no-print print:hidden pointer-events-none flex flex-col items-end`}
      >
        {/* Chat Window */}
        {isOpen && (
          <div className="pointer-events-auto mb-3 w-[calc(100vw-1.5rem)] max-w-[400px] max-h-[82vh] flex flex-col rounded-3xl bg-white dark:bg-[#151e35] border border-[#dfe4ed] dark:border-[#2a3450] shadow-[0_24px_60px_-12px_rgba(19,33,63,0.35)] overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200">
            {/* Header */}
            <div className="bg-[#2350c8] dark:bg-[#12224a] px-4 py-3.5 text-white flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
                  <MessageCircle className="w-5 h-5 text-white" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-sm font-black tracking-tight truncate">
                      PaperWala Support
                    </h3>
                    <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse shrink-0" />
                  </div>
                  <p className="text-[11px] text-[#d5e0fa] truncate">
                    {loggedUser
                      ? `Linked to ${loggedUser.fullName}`
                      : `Account Support & WhatsApp (${OFFICIAL_WHATSAPP})`}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {loggedUser && conversation && !forceNewForm && (
                  <button
                    type="button"
                    onClick={() => setForceNewForm(true)}
                    className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                    title="Start New Support Ticket"
                  >
                    <MessageSquarePlus className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                  aria-label="Close Support Chat"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Linked User Account Identity Bar (when signed in) */}
            {loggedUser && (
              <div className="px-3.5 py-2 bg-[#12224a] text-white flex items-center justify-between gap-2 text-[11px] shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-5 h-5 rounded-lg bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300 font-black text-[10px] shrink-0">
                    {loggedUser.fullName.charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0 truncate">
                    <span className="font-extrabold text-white">
                      {loggedUser.fullName}
                    </span>
                    <span className="text-slate-400 mx-1.5">&bull;</span>
                    <span className="text-emerald-300 font-medium">
                      {loggedUser.phone || loggedUser.email}
                    </span>
                  </div>
                </div>
                {loggedUser.planName && (
                  <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/30 text-[10px] font-bold text-emerald-200 shrink-0">
                    {loggedUser.planName}
                  </span>
                )}
              </div>
            )}

            {/* Instant WhatsApp Support Strip (03473576122) */}
            <div className="px-3.5 py-2.5 bg-[#e9eefc] dark:bg-[#1a2852] border-b border-[#dfe4ed] dark:border-[#2a3450] flex items-center justify-between gap-2 shrink-0">
              <div className="min-w-0">
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 flex items-center gap-1">
                  <PhoneCall className="w-3 h-3 text-emerald-600 shrink-0" />
                  <span>Official WhatsApp Support</span>
                </div>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="font-mono text-xs font-black text-slate-900">
                    {OFFICIAL_WHATSAPP}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyPhone}
                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-white border border-emerald-200 text-[10px] font-bold text-emerald-800 hover:bg-emerald-100 transition-colors cursor-pointer"
                    title="Copy Official WhatsApp Number"
                  >
                    {copiedPhone ? (
                      <>
                        <Check className="w-2.5 h-2.5 text-emerald-600" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-2.5 h-2.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <a
                href={buildWhatsAppHref()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white font-black text-[11px] shadow-xs transition-all shrink-0"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp Chat</span>
                <ExternalLink className="w-3 h-3 opacity-85" />
              </a>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-3.5 sm:p-4 space-y-3 bg-[#f4f6fb] dark:bg-[#0e1527] min-h-[250px] max-h-[390px]">
              {loading && !loggedUser && !conversation ? (
                <div className="py-14 flex flex-col items-center justify-center text-slate-400 gap-2">
                  <Loader2 className="w-6 h-6 animate-spin text-emerald-600" />
                  <span className="text-xs font-semibold">
                    Checking your account session...
                  </span>
                </div>
              ) : !loggedUser ? (
                /* Login-gated prompt when user is not signed in */
                <div className="py-4 px-2 space-y-4 text-center">
                  <div className="w-12 h-12 mx-auto rounded-2xl bg-[#2350c8] text-white flex items-center justify-center shadow-md shadow-[#2350c8]/25">
                    <Lock className="w-5 h-5" />
                  </div>

                  <div className="space-y-1.5">
                    <h4 className="text-sm font-black text-slate-900">
                      Sign In Required for Live Chat
                    </h4>
                    <p className="text-xs text-slate-600 leading-relaxed max-w-[300px] mx-auto">
                      Support conversations are securely linked to your{" "}
                      <strong className="text-slate-800">PaperWala login account</strong>{" "}
                      so you can view replies, ticket history, and subscription updates on any device.
                    </p>
                  </div>

                  <div className="space-y-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setAuthModalOpen(true)}
                      id="btn-support-chat-signin"
                      className="w-full py-2.5 px-4 rounded-xl bg-[#2350c8] hover:bg-[#1a3c9c] text-white font-black text-xs shadow-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <LogIn className="w-4 h-4" />
                      <span>Sign In to Start Chat</span>
                    </button>

                    <Link
                      href="/register"
                      onClick={() => setIsOpen(false)}
                      className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-emerald-50 border border-slate-200 text-slate-800 hover:text-emerald-900 font-extrabold text-xs flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <UserPlus className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Create New Educator Account</span>
                    </Link>
                  </div>

                  <div className="pt-2 border-t border-slate-200/80 flex items-center justify-center gap-1.5 text-[11px] text-slate-500 font-medium">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>
                      Need help before registering? Tap{" "}
                      <strong className="text-emerald-700">WhatsApp Chat</strong> above.
                    </span>
                  </div>
                </div>
              ) : showStarterForm ? (
                <div className="space-y-3">
                  <div className="p-3 rounded-2xl bg-white border border-emerald-100 shadow-2xs space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-black text-emerald-800">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>
                        Assalam-o-Alaikum, {loggedUser.fullName.split(" ")[0]}!
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      Your message will be linked directly to your account (
                      <strong className="text-slate-800">
                        {loggedUser.email}
                      </strong>
                      ). Select a topic below to message our support team.
                    </p>
                    {loggedUser.academyName && (
                      <div className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500 pt-0.5">
                        <Building2 className="w-3 h-3 text-emerald-600" />
                        <span>{loggedUser.academyName}</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500">
                      Select Topic
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {QUICK_TOPICS.map((topic) => (
                        <button
                          key={topic}
                          type="button"
                          onClick={() => setSubject(topic)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                            subject === topic
                              ? "bg-emerald-600 text-white border-emerald-600 shadow-2xs"
                              : "bg-white text-slate-700 border-slate-200 hover:border-emerald-400"
                          }`}
                        >
                          {topic}
                        </button>
                      ))}
                    </div>
                  </div>

                  {forceNewForm && conversation && (
                    <button
                      type="button"
                      onClick={() => setForceNewForm(false)}
                      className="text-[11px] font-bold text-emerald-700 hover:underline cursor-pointer"
                    >
                      &larr; Back to active conversation
                    </button>
                  )}
                </div>
              ) : (
                <>
                  {/* Ticket Switcher if user has multiple support tickets on their account */}
                  {conversations.length > 1 && (
                    <div className="relative">
                      <select
                        value={conversation.id}
                        onChange={(e) => handleSelectConversation(e.target.value)}
                        aria-label="Select support ticket"
                        className="w-full appearance-none pl-3 pr-8 py-2 rounded-xl bg-white border border-slate-200 text-[11px] font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
                      >
                        {conversations.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.subject} ({c.status === "resolved" ? "Resolved" : "Open"})
                            {c.unreadByUser > 0 ? ` • ${c.unreadByUser} new` : ""}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white border border-slate-200 text-[11px]">
                    <span className="font-bold text-slate-700 truncate">
                      Topic:{" "}
                      <span className="text-slate-900">
                        {conversation.subject}
                      </span>
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full font-extrabold text-[10px] shrink-0 ${
                        conversation.status === "resolved"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {conversation.status === "resolved" ? "Resolved" : "Open"}
                    </span>
                  </div>

                  {messages.map((msg) => {
                    if (msg.senderRole === "system") {
                      return (
                        <div key={msg.id} className="flex justify-center">
                          <div className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200/80 text-[11px] text-emerald-900 font-medium text-center max-w-[92%] leading-relaxed">
                            {msg.content}
                          </div>
                        </div>
                      );
                    }

                    const isUser = msg.senderRole === "user";
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${
                          isUser ? "items-end" : "items-start"
                        }`}
                      >
                        <span className="text-[10px] font-bold text-slate-400 mb-0.5 px-1 flex items-center gap-1">
                          {isUser ? (
                            <>
                              <User className="w-2.5 h-2.5 text-emerald-600" />
                              <span>{loggedUser.fullName}</span>
                            </>
                          ) : (
                            <span>{msg.senderName || "PaperWala Support"}</span>
                          )}
                        </span>
                        <div
                          className={`px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed max-w-[85%] whitespace-pre-wrap break-words shadow-2xs ${
                            isUser
                              ? "bg-[#2350c8] text-white rounded-br-sm"
                              : "bg-white border border-slate-200 text-slate-800 rounded-bl-sm"
                          }`}
                        >
                          {msg.content}
                        </div>
                      </div>
                    );
                  })}

                  {conversation.status === "resolved" && (
                    <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-2 text-[11px] text-emerald-900">
                      <span className="flex items-center gap-1.5 font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        Ticket marked resolved
                      </span>
                      <button
                        type="button"
                        onClick={() => setForceNewForm(true)}
                        className="font-black text-emerald-700 hover:underline cursor-pointer"
                      >
                        New Ticket
                      </button>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </>
              )}
            </div>

            {/* Input Footer (only active when user is signed in) */}
            {loggedUser && (
              <form
                onSubmit={handleSend}
                className="p-3 bg-white dark:bg-[#151e35] border-t border-[#dfe4ed] dark:border-[#2a3450] space-y-2 shrink-0"
              >
                {errorMsg && (
                  <p className="text-[11px] font-bold text-rose-600 px-1">
                    {errorMsg}
                  </p>
                )}
                <div className="flex items-end gap-2">
                  <textarea
                    rows={2}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSend(e);
                      }
                    }}
                    placeholder={
                      showStarterForm
                        ? "Type your question or message here..."
                        : "Reply to PaperWala Support..."
                    }
                    className="flex-1 resize-none px-3 py-2 rounded-xl bg-[#f4f6fb] dark:bg-[#0a101f] border border-[#dfe4ed] dark:border-[#2a3450] text-xs font-medium text-[#13213f] dark:text-[#e8ecf5] placeholder:text-[#66708a] focus:outline-none focus:ring-2 focus:ring-[#2350c8] focus:bg-white"
                  />
                  <button
                    type="submit"
                    disabled={sending || !draft.trim()}
                    className="px-3.5 py-2.5 rounded-xl bg-[#2350c8] hover:bg-[#1a3c9c] disabled:opacity-45 text-white font-extrabold text-xs flex items-center gap-1.5 shadow-[0_10px_26px_rgba(35,80,200,0.38)] transition-all cursor-pointer shrink-0"
                    aria-label="Send message"
                  >
                    {sending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Send</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* Floating Toggle Button */}
        <button
          type="button"
          onClick={() => {
            const next = !isOpen;
            setIsOpen(next);
            if (next) fetchChat(true);
          }}
          aria-label={isOpen ? "Close Support Chat" : "Open Support Chat"}
          className="pointer-events-auto relative inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[#2350c8] hover:bg-[#1a3c9c] dark:bg-[#5179ea] dark:hover:bg-[#3d66db] text-white font-bold text-[13.5px] border border-white/20 shadow-[0_10px_26px_rgba(35,80,200,0.38)] transition-colors cursor-pointer"
        >
          {isOpen ? (
            <X className="w-4 h-4" />
          ) : (
            <MessageCircle className="w-4 h-4" />
          )}
          <span className="hidden sm:inline">{isOpen ? "Close" : "Support"}</span>
          {!isOpen && unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#b4321f] text-white text-[10px] font-black flex items-center justify-center border border-white">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </button>
      </div>

      {/* Inline Sign-In Modal triggered directly from Support Chat */}
      {authModalOpen && (
        <ClientAuthModal
          isOpen={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
          onSuccess={() => {
            setAuthModalOpen(false);
            invalidateClientMeCache();
            fetchChat(true, null);
            router.refresh();
          }}
        />
      )}
    </>
  );
}

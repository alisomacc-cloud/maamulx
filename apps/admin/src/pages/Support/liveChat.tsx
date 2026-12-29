import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  AlertCircle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  Circle,
  Loader2,
  Lock,
  Unlock,
  MessageCircle,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import { supabase } from "../../lib/supabase";
import { useApp } from "../../contexts/appContext";

type ChatRow = {
  id: string;
  business_id: string;
  created_by: string;
  assigned_to: string | null;
  status: "open" | "in_progress" | "closed";
  last_message_at: string | null;
  created_at: string;
  business_name?: string;
  requester_name?: string;
};

type ChatMessage = {
  id: string;
  chat_id: string;
  sender_id: string;
  message: string;
  is_read: boolean;
  created_at: string;
  sender_name?: string;
};

type UserRow = { id: string; name: string | null; email?: string | null };
type BusinessRow = { id: string; name: string };

export default function LiveChat() {
  const { darkMode, language } = useApp();
  const [chats, setChats] = useState<ChatRow[]>([]);
  const [selected, setSelected] = useState<ChatRow | null>(null);
  const [mobileShowThread, setMobileShowThread] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [updatingChatStatus, setUpdatingChatStatus] = useState(false);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "open" | "in_progress" | "closed">("all");
  const [error, setError] = useState("");
  const [currentUserId, setCurrentUserId] = useState("");
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const t =
    language === "so"
      ? {
          badge: "MaamulX Platform",
          title: "Live Chat",
          subtitle: "La xiriir ganacsiyada si toos ah, waqtiga-dhabta ah.",
          search: "Raadi school ama user...",
          empty: "Weli ma jiraan wada sheekaysiyo.",
          choose: "Dooro chat si aad u bilowdo jawaab celinta.",
          placeholder: "Qor fariintaada...",
          send: "Dir",
          online: "Xiriir toos ah",
          closed: "Xiran",
          backToChats: "Ku noqo chats",
          refresh: "Cusbooneysii",
          conversations: "Wada sheekaysiyada",
          all: "Dhammaan",
          open: "Furan",
          inProgress: "Socda",
          back: "Liiska",
          closedNotice: "Wada sheekaysigan waa la xiray.",
          closeChat: "Xir chat-ka",
          reopenChat: "Dib u fur chat-ka",
          chatClosedSuccess: "Chat-ka waa la xiray.",
          chatReopenedSuccess: "Chat-ka dib ayaa loo furay.",
          statusUpdateFailed: "Xaaladda chat-ka lama beddeli karin.",
          realtimeNote: "Fariimuhu waxay u gaarayaan si toos ah inta wada sheekaysigu furan yahay.",
        }
      : language === "am"
        ? {
            badge: "MaamulX Platform",
            title: "ቀጥታ ውይይት",
            subtitle: "ከቢዝነሶች ጋር በቀጥታ ይገናኙ።",
            search: "ትምህርት ቤት ወይም ተጠቃሚ ፈልግ...",
            empty: "ገና ውይይት የለም።",
            choose: "መልስ ለመላክ ውይይት ይምረጡ።",
            placeholder: "መልእክትዎን ይጻፉ...",
            send: "ላክ",
            online: "ቀጥታ ግንኙነት",
            closed: "ተዘግቷል",
            backToChats: "ወደ ውይይቶች ተመለስ",
            refresh: "አድስ",
            conversations: "ውይይቶች",
            all: "ሁሉም",
            open: "ክፍት",
            inProgress: "በሂደት ላይ",
            back: "ዝርዝር",
            closedNotice: "ይህ ውይይት ተዘግቷል።",
            closeChat: "ውይይቱን ዝጋ",
            reopenChat: "ውይይቱን እንደገና ክፈት",
            chatClosedSuccess: "ውይይቱ ተዘግቷል።",
            chatReopenedSuccess: "ውይይቱ እንደገና ተከፍቷል።",
            statusUpdateFailed: "የውይይቱን ሁኔታ መቀየር አልተቻለም።",
            realtimeNote: "ውይይቱ ንቁ እስከሆነ ድረስ መልዕክቶች በቀጥታ ይደርሳሉ።",
          }
        : {
            badge: "MaamulX Platform",
            title: "Live Chat",
            subtitle: "Connect with businesses directly through real-time support.",
            search: "Search school or user...",
            empty: "No conversations yet.",
            choose: "Choose a conversation to start replying.",
            placeholder: "Type your message...",
            send: "Send",
            online: "Live connection",
            closed: "Closed",
            backToChats: "Back to chats",
            refresh: "Refresh",
            conversations: "Conversations",
            all: "All",
            open: "Open",
            inProgress: "In progress",
            back: "Chats",
            closedNotice: "This conversation is closed.",
            closeChat: "Close chat",
            reopenChat: "Reopen chat",
            chatClosedSuccess: "The chat has been closed.",
            chatReopenedSuccess: "The chat has been reopened.",
            statusUpdateFailed: "Unable to update the chat status.",
            realtimeNote: "Messages are delivered in real time while the conversation is active.",
          };

  const notify = (msg: string, type: "success" | "error" | "info" = "info") => {
    setToast({ message: msg, type });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const dark = darkMode;
  const darkPanel = dark
    ? "bg-slate-900/50 border-slate-800 text-white"
    : "bg-white/80 border-slate-200 text-slate-900";
  const card = dark
    ? "bg-[#111827]/90 border-slate-700/80 text-slate-100"
    : "bg-white/95 border-slate-200 text-slate-900";
  const muted = dark ? "text-slate-400" : "text-slate-500";
  const field = `w-full rounded-xl border px-3 py-2.5 text-sm outline-none transition ${
    dark
      ? "bg-slate-950 border-slate-700 text-white placeholder:text-slate-500 focus:border-emerald-500"
      : "bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-emerald-500"
  }`;
  const buttonSecondary = `inline-flex items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-semibold transition disabled:opacity-50 ${
    dark
      ? "border-slate-700 bg-slate-900/60 text-slate-100 hover:bg-slate-800"
      : "border-slate-200 bg-white/80 text-slate-800 hover:bg-slate-50"
  }`;

  const loadChats = useCallback(async () => {
    setLoading(true);
    setError("");
    const { data, error: queryError } = await supabase
      .from("platform_live_chats")
      .select("id,business_id,created_by,assigned_to,status,last_message_at,created_at")
      .order("last_message_at", { ascending: false, nullsFirst: false });

    if (queryError) {
      setError(queryError.message);
      setLoading(false);
      return;
    }

    const rows = (data ?? []) as ChatRow[];
    const businessIds = [...new Set(rows.map((row) => row.business_id))];
    const userIds = [...new Set(rows.map((row) => row.created_by))];

    const [businessResult, userResult] = await Promise.all([
      businessIds.length
        ? supabase.from("businesses").select("id,name").in("id", businessIds)
        : Promise.resolve({ data: [] } as any),
      userIds.length
        ? supabase.from("users").select("id,name").in("id", userIds)
        : Promise.resolve({ data: [] } as any),
    ]);

    const businessMap = new Map<string, BusinessRow>(
      ((businessResult.data ?? []) as BusinessRow[]).map((item) => [item.id, item])
    );
    const userMap = new Map<string, UserRow>(
      ((userResult.data ?? []) as UserRow[]).map((item) => [item.id, item])
    );

    const enriched = rows.map((row) => ({
      ...row,
      business_name: businessMap.get(row.business_id)?.name ?? "Unknown business",
      requester_name: userMap.get(row.created_by)?.name ?? "Business user",
    }));

    setChats(enriched);
    setSelected((previous) =>
      previous
        ? enriched.find((item) => item.id === previous.id) ?? null
        : null
    );
    setLoading(false);
  }, []);

  const loadMessages = useCallback(async (chatId: string) => {
    setMessagesLoading(true);
    const { data, error: queryError } = await supabase
      .from("platform_live_chat_messages")
      .select("id,chat_id,sender_id,message,is_read,created_at")
      .eq("chat_id", chatId)
      .order("created_at", { ascending: true });

    if (queryError) {
      setError(queryError.message);
      setMessagesLoading(false);
      return;
    }

    const rows = (data ?? []) as ChatMessage[];
    const senderIds = [...new Set(rows.map((row) => row.sender_id))];
    const { data: people } = senderIds.length
      ? await supabase.from("users").select("id,name").in("id", senderIds)
      : { data: [] as UserRow[] };

    const peopleMap = new Map<string, UserRow>(
      ((people ?? []) as UserRow[]).map((person) => [person.id, person])
    );

    setMessages(
      rows.map((row) => ({
        ...row,
        sender_name: peopleMap.get(row.sender_id)?.name ?? "User",
      }))
    );
    setMessagesLoading(false);
  }, []);

  useEffect(() => {
    void supabase.auth.getUser().then(({ data }) => setCurrentUserId(data.user?.id ?? ""));
    void loadChats();

    const channel = supabase
      .channel("admin-live-chat-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "platform_live_chats" },
        () => void loadChats()
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "platform_live_chat_messages" },
        (payload: any) => {
          if (payload.new?.chat_id === selected?.id) void loadMessages(selected.id);
          void loadChats();
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [loadChats, loadMessages, selected?.id]);

  useEffect(() => {
    if (selected?.id) void loadMessages(selected.id);
    else setMessages([]);
  }, [selected?.id, loadMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, selected?.id]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return chats.filter((chat) => {
      const matchesStatus = statusFilter === "all" || chat.status === statusFilter;
      const matchesText =
        !q ||
        [chat.business_name, chat.requester_name, chat.id].some((value) =>
          String(value ?? "").toLowerCase().includes(q)
        );
      return matchesStatus && matchesText;
    });
  }, [chats, search, statusFilter]);

  const sendMessage = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selected || !message.trim() || sending || selected.status === "closed") return;

    setSending(true);
    setError("");

    const { data: auth } = await supabase.auth.getUser();
    const senderId = auth.user?.id;
    if (!senderId) {
      setError("Your session has expired. Please sign in again.");
      setSending(false);
      return;
    }

    const { error: insertError } = await supabase
      .from("platform_live_chat_messages")
      .insert({
        chat_id: selected.id,
        sender_id: senderId,
        message: message.trim(),
      });

    if (insertError) {
      setError(insertError.message);
      notify(insertError.message, "error");
    } else {
      setMessage("");
      if (selected.status === "open") {
        await supabase
          .from("platform_live_chats")
          .update({ status: "in_progress", assigned_to: senderId })
          .eq("id", selected.id);
      } else if (!selected.assigned_to) {
        await supabase
          .from("platform_live_chats")
          .update({ assigned_to: senderId })
          .eq("id", selected.id);
      }
      await loadMessages(selected.id);
      await loadChats();
    }

    setSending(false);
  };


  // Platform admins can close a conversation or reopen it later.
  // Reopening sets it to "open"; existing messages remain untouched.
  const updateChatStatus = async (nextStatus: "open" | "closed") => {
    if (!selected || updatingChatStatus || selected.status === nextStatus) return;

    setUpdatingChatStatus(true);
    setError("");

    try {
      const { error: updateError } = await supabase
        .from("platform_live_chats")
        .update({ status: nextStatus })
        .eq("id", selected.id);

      if (updateError) throw updateError;

      setSelected((previous) =>
        previous?.id === selected.id ? { ...previous, status: nextStatus } : previous
      );
      setChats((previous) =>
        previous.map((chat) =>
          chat.id === selected.id ? { ...chat, status: nextStatus } : chat
        )
      );
      setMessage("");
      notify(
        nextStatus === "closed" ? t.chatClosedSuccess : t.chatReopenedSuccess,
        "success"
      );
    } catch (updateError: any) {
      const messageText = updateError?.message || t.statusUpdateFailed;
      setError(messageText);
      notify(messageText, "error");
    } finally {
      setUpdatingChatStatus(false);
    }
  };

  const statusBadge = (status: ChatRow["status"]) => {
    if (status === "closed") {
      return (
        <span className="inline-flex shrink-0 rounded-full border border-slate-500/25 bg-slate-500/10 px-2.5 py-0.5 text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
          {t.closed}
        </span>
      );
    }
    if (status === "in_progress") {
      return (
        <span className="inline-flex shrink-0 rounded-full border border-sky-500/25 bg-sky-500/10 px-2.5 py-0.5 text-[10px] font-bold uppercase text-sky-500">
          {t.inProgress}
        </span>
      );
    }
    return (
      <span className="inline-flex shrink-0 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold uppercase text-emerald-500">
        {t.open}
      </span>
    );
  };

  return (
    <div
      className={`relative min-h-screen overflow-hidden p-4 font-sans transition-colors duration-300 sm:p-6 md:p-8 ${
        dark ? "bg-[#0B1120] text-[#F8FAFC]" : "bg-[#F8FAFC] text-[#0F172A]"
      }`}
    >
      {/* Toast notification matching Plans */}
      {toast && (
        <div className="fixed right-3 top-3 z-[300] w-[calc(100%-1.5rem)] max-w-sm sm:right-5 sm:top-5">
          <div
            className={`flex items-start gap-3 rounded-2xl border p-4 shadow-2xl backdrop-blur-xl ${
              toast.type === "success"
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                : toast.type === "error"
                  ? "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300"
                  : "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300"
            }`}
            role="status"
            aria-live="polite"
          >
            {toast.type === "success" ? (
              <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
            ) : (
              <AlertCircle size={19} className="mt-0.5 shrink-0" />
            )}
            <p className="min-w-0 flex-1 break-words text-sm font-semibold">
              {toast.message}
            </p>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="shrink-0 rounded-lg p-1 hover:bg-black/5"
              aria-label="Close notification"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      {/* MaamulX emerald ambient background matching Plans */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        {dark && (
          <>
            <div
              className="absolute animate-pulse rounded-full blur-[24px]"
              style={{
                bottom: "-720px",
                left: "-150px",
                width: "750px",
                height: "750px",
                background:
                  "radial-gradient(circle at 50% 50%, rgba(209,250,229,1) 0%, rgba(16,185,129,.95) 25%, rgba(5,150,105,.5) 50%, rgba(11,17,32,0) 75%)",
                boxShadow:
                  "inset -15px 15px 50px rgba(255,255,255,.8), 0 0 80px rgba(16,185,129,.6)",
              }}
            />
            <div
              className="absolute right-[-100px] top-[20%] h-[400px] w-[400px] rounded-full opacity-40 blur-[40px]"
              style={{
                background:
                  "radial-gradient(circle, rgba(16,185,129,.8) 0%, rgba(139,92,246,.2) 60%, transparent 100%)",
                boxShadow: "0 0 100px rgba(16,185,129,.4)",
              }}
            />
          </>
        )}
        {!dark && (
          <>
            <div className="absolute -left-[100px] top-[15%] h-[260px] w-[260px] rounded-full bg-[#D1FAE5] opacity-80 blur-[4px] shadow-[0_0_30px_rgba(16,185,129,0.2)]" />
            <div className="absolute -right-[80px] top-[18%] h-[220px] w-[220px] rounded-full bg-[#D1FAE5] opacity-80 blur-[4px] shadow-[0_0_30px_rgba(16,185,129,0.2)]" />
          </>
        )}
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(ellipse 900px 300px at 10% 85%, rgba(16,185,129,${
              dark ? ".22" : ".08"
            }), transparent)`,
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(${
              dark ? "rgba(255,255,255,.07)" : "rgba(15,23,42,.035)"
            } 1.4px, transparent 1.4px)`,
            backgroundSize: "28px 28px",
          }}
        />
        <svg
          className="h-full w-full"
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          fill="none"
        >
          <defs>
            <linearGradient id="liveChatWaveGrad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#10B981" stopOpacity=".2" />
              <stop offset="35%" stopColor="#34D399" stopOpacity="1" />
              <stop offset="70%" stopColor="#10B981" stopOpacity=".8" />
              <stop offset="100%" stopColor="#059669" stopOpacity=".2" />
            </linearGradient>
            <filter id="liveChatGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation={dark ? "6" : "2"} result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>
          <g
            filter="url(#liveChatGlow)"
            style={{
              stroke: "url(#liveChatWaveGrad)",
              strokeWidth: dark ? "2px" : "1.2px",
              fill: "none",
              opacity: dark ? 0.95 : 0.65,
            }}
          >
            <path d="M-50 820 C 300 820, 550 880, 850 840 C 1150 800, 1350 550, 1500 380" />
            <path
              d="M-50 805 C 300 805, 550 870, 850 825 C 1150 780, 1350 535, 1500 365"
              opacity=".7"
            />
            <path
              d="M-50 790 C 300 790, 550 860, 850 810 C 1150 760, 1350 520, 1500 350"
              opacity=".4"
            />
          </g>
        </svg>
      </div>

      <div className="relative z-10 mx-auto max-w-7xl space-y-6">
        {/* Header card matching Plans */}
        <header
          className={`flex flex-col gap-4 rounded-2xl border p-5 shadow-xl backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between sm:p-6 ${darkPanel}`}
        >
          <div className="min-w-0">
            <div className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-500">
              <Sparkles size={14} /> {t.badge}
            </div>
            <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
              {t.title}
            </h1>
            <p className={`mt-1 text-sm ${muted}`}>{t.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-bold text-emerald-500">
              <Circle size={8} fill="currentColor" /> {t.online}
            </span>
            <button
              type="button"
              onClick={() => void loadChats()}
              disabled={loading}
              className={buttonSecondary}
            >
              <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
              {t.refresh}
            </button>
          </div>
        </header>

        {error && (
          <div className="flex items-start gap-2.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-sm font-semibold text-rose-500">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <span className="min-w-0 flex-1 break-words">{error}</span>
          </div>
        )}

        {/* Main workspace */}
        <div
          className={`grid min-h-[640px] grid-cols-1 overflow-hidden rounded-2xl border shadow-2xl backdrop-blur-xl xl:grid-cols-[350px_minmax(0,1fr)] ${card}`}
        >
          {/* Conversations sidebar */}
          <aside
            className={`flex min-h-[320px] flex-col border-b xl:border-b-0 xl:border-r ${
              dark ? "border-slate-800" : "border-slate-200"
            } ${mobileShowThread ? "hidden xl:flex" : "flex"}`}
          >
            <div
              className={`space-y-3 border-b p-4 ${
                dark ? "border-slate-800" : "border-slate-200"
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-black">{t.conversations}</h2>
                  <p className={`text-xs ${muted}`}>{chats.length} total</p>
                </div>
                <div
                  className={`rounded-xl p-2 ${
                    dark ? "bg-emerald-500/10" : "bg-emerald-50"
                  }`}
                >
                  <MessageCircle className="text-emerald-500" size={19} />
                </div>
              </div>

              <div className="relative">
                <Search
                  size={16}
                  className={`absolute left-3 top-1/2 -translate-y-1/2 ${muted}`}
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t.search}
                  className={`${field} pl-9`}
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ["all", t.all],
                    ["open", t.open],
                    ["in_progress", t.inProgress],
                    ["closed", t.closed],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setStatusFilter(key)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                      statusFilter === key
                        ? "bg-emerald-600 text-white shadow-sm shadow-emerald-600/25"
                        : dark
                          ? "bg-slate-900 text-slate-300 hover:bg-slate-800"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              {loading ? (
                <div className={`flex items-center justify-center gap-2 p-8 text-sm ${muted}`}>
                  <Loader2 size={17} className="animate-spin text-emerald-500" />
                  Loading chats...
                </div>
              ) : filtered.length === 0 ? (
                <div className={`p-8 text-center text-sm ${muted}`}>
                  <MessageCircle size={32} className="mx-auto mb-2 opacity-40" />
                  {t.empty}
                </div>
              ) : (
                filtered.map((chat) => {
                  const isSelected = selected?.id === chat.id;
                  return (
                    <button
                      key={chat.id}
                      type="button"
                      onClick={() => {
                        setSelected(chat);
                        setMobileShowThread(true);
                      }}
                      className={`w-full border-b p-4 text-left transition ${
                        dark ? "border-slate-800/80" : "border-slate-100"
                      } ${
                        isSelected
                          ? dark
                            ? "border-l-4 border-l-emerald-500 bg-emerald-500/10"
                            : "border-l-4 border-l-emerald-600 bg-emerald-50/80"
                          : dark
                            ? "hover:bg-white/[0.03]"
                            : "hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-black">
                          {chat.business_name}
                        </span>
                        {statusBadge(chat.status)}
                      </div>
                      <p className={`mt-1 flex items-center gap-1.5 text-xs ${muted}`}>
                        <UserRound size={12} className="shrink-0" />
                        <span className="truncate">{chat.requester_name}</span>
                      </p>
                      <p className={`mt-2 text-[10px] ${muted}`}>
                        {new Date(chat.last_message_at || chat.created_at).toLocaleString()}
                      </p>
                    </button>
                  );
                })
              )}
            </div>
          </aside>

          {/* Chat thread section */}
          <section
            className={`flex min-h-[560px] min-w-0 flex-col ${
              mobileShowThread ? "flex" : "hidden xl:flex"
            }`}
          >
            {!selected ? (
              <div
                className={`flex flex-1 flex-col items-center justify-center p-8 text-center ${muted}`}
              >
                <div
                  className={`mb-3 rounded-2xl p-4 ${
                    dark ? "bg-emerald-500/10" : "bg-emerald-50"
                  }`}
                >
                  <MessageCircle size={38} className="text-emerald-500 opacity-75" />
                </div>
                <p className="font-semibold">{t.choose}</p>
              </div>
            ) : (
              <>
                <header
                  className={`flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5 ${
                    dark ? "border-slate-800" : "border-slate-200"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSelected(null);
                        setMessages([]);
                        setMessage("");
                        setMobileShowThread(false);
                      }}
                      className={`${buttonSecondary} shrink-0 px-2.5 py-2`}
                      aria-label={t.backToChats}
                      title={t.backToChats}
                    >
                      <ArrowLeft size={16} />
                      <span className="hidden sm:inline">{t.backToChats}</span>
                    </button>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="truncate text-lg font-black">
                          {selected.business_name}
                        </h2>
                        {statusBadge(selected.status)}
                      </div>
                      <p className={`mt-1 flex flex-wrap items-center gap-3 text-xs ${muted}`}>
                        <span className="inline-flex items-center gap-1">
                          <Building2 size={13} />
                          {selected.requester_name}
                        </span>
                        <span className="inline-flex items-center gap-1 text-emerald-500 font-semibold">
                          <ShieldCheck size={13} />
                          MaamulX Support
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
                    {selected.status === "closed" ? (
                      <button
                        type="button"
                        onClick={() => void updateChatStatus("open")}
                        disabled={updatingChatStatus}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-bold text-emerald-600 transition hover:bg-emerald-500/15 disabled:cursor-not-allowed disabled:opacity-50 dark:text-emerald-400 sm:text-sm"
                      >
                        {updatingChatStatus ? (
                          <Loader2 size={15} className="animate-spin" />
                        ) : (
                          <Unlock size={15} />
                        )}
                        {t.reopenChat}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void updateChatStatus("closed")}
                        disabled={updatingChatStatus}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-500/15 disabled:cursor-not-allowed disabled:opacity-50 dark:text-rose-400 sm:text-sm"
                      >
                        {updatingChatStatus ? (
                          <Loader2 size={15} className="animate-spin" />
                        ) : (
                          <Lock size={15} />
                        )}
                        {t.closeChat}
                      </button>
                    )}
                  </div>
                </header>

                <div
                  className={`flex-1 space-y-4 overflow-y-auto p-4 sm:p-6 ${
                    dark ? "bg-slate-950/55" : "bg-slate-50/75"
                  }`}
                >
                  {messagesLoading ? (
                    <div className={`flex justify-center py-10 ${muted}`}>
                      <Loader2 className="animate-spin text-emerald-500" />
                    </div>
                  ) : messages.length === 0 ? (
                    <p className={`py-12 text-center text-sm ${muted}`}>
                      No messages in this conversation yet.
                    </p>
                  ) : (
                    messages.map((item) => {
                      const mine = item.sender_id === currentUserId;
                      return (
                        <div
                          key={item.id}
                          className={`flex ${mine ? "justify-end" : "justify-start"}`}
                        >
                          <div
                            className={`max-w-[min(88%,680px)] rounded-2xl p-3.5 shadow-sm ${
                              mine
                                ? "bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-emerald-600/20"
                                : dark
                                  ? "border border-slate-700/80 bg-[#111827]"
                                  : "border border-slate-200 bg-white"
                            }`}
                          >
                            <div
                              className={`mb-1.5 flex items-center justify-between gap-3 text-[10px] ${
                                mine ? "text-emerald-50/85" : muted
                              }`}
                            >
                              <span className="font-bold">
                                {mine ? "You · MaamulX" : item.sender_name}
                              </span>
                              <span>{new Date(item.created_at).toLocaleString()}</span>
                            </div>
                            <p className="whitespace-pre-wrap break-words text-sm leading-6">
                              {item.message}
                            </p>
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>

                <form
                  onSubmit={sendMessage}
                  className={`border-t p-3 sm:p-4 ${
                    dark ? "border-slate-800 bg-slate-900/40" : "border-slate-200 bg-white/80"
                  }`}
                >
                  {selected.status === "closed" ? (
                    <div
                      className={`rounded-xl border border-slate-500/20 bg-slate-500/10 p-3 text-center text-sm ${muted}`}
                    >
                      {t.closedNotice}
                    </div>
                  ) : (
                    <div className="flex items-end gap-2">
                      <textarea
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        rows={2}
                        placeholder={t.placeholder}
                        className={`max-h-36 min-h-[48px] flex-1 resize-y ${field}`}
                      />
                      <button
                        type="submit"
                        disabled={!message.trim() || sending}
                        className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {sending ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : (
                          <Send size={16} />
                        )}
                        <span className="hidden sm:inline">{t.send}</span>
                      </button>
                    </div>
                  )}
                  <p className={`mt-2 flex items-center gap-1.5 text-[10px] ${muted}`}>
                    <Activity size={12} className="text-emerald-500" />
                    {t.realtimeNote}
                  </p>
                </form>
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
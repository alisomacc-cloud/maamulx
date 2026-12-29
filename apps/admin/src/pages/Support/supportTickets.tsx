import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Loader2,
  MessageSquare,
  RefreshCw,
  Search,
  Send,
  Sparkles,
  Ticket,
  UserRound,
  X,
} from "lucide-react";
import { supabase } from "../../lib/supabase";
import { useApp } from "../../contexts/appContext";

type TicketRow = {
  id: string;
  business_id: string;
  created_by: string;
  subject: string;
  category: string;
  priority: string;
  status: string;
  assigned_to: string | null;
  last_message_at: string | null;
  created_at: string;
  business_name?: string;
  requester_name?: string;
  requester_email?: string;
};

type MessageRow = {
  id: string;
  ticket_id: string;
  sender_id: string;
  message: string;
  created_at: string;
  sender_name?: string;
  sender_email?: string;
};

type ProfileRow = { id: string; name: string | null; email: string | null };
type BusinessRow = { id: string; name: string; email?: string | null };

const STATUS_OPTIONS = [
  { value: "open", label: "Open" },
  { value: "in_progress", label: "In Progress" },
  { value: "waiting_for_school", label: "Waiting for School" },
  { value: "resolved", label: "Resolved" },
  { value: "closed", label: "Closed" },
];

const PRIORITY_OPTIONS = [
  { value: "low", label: "Low" },
  { value: "normal", label: "Normal" },
  { value: "high", label: "High" },
  { value: "urgent", label: "Urgent" },
];

const labelStatus = (value: string) =>
  STATUS_OPTIONS.find((item) => item.value === value)?.label ?? value;
const labelPriority = (value: string) =>
  PRIORITY_OPTIONS.find((item) => item.value === value)?.label ?? value;

export default function SupportTickets() {
  const { darkMode, language } = useApp();
  const [tickets, setTickets] = useState<TicketRow[]>([]);
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [selected, setSelected] = useState<TicketRow | null>(null);
  const [mobileShowThread, setMobileShowThread] = useState(false);
  const [loading, setLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [reply, setReply] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [error, setError] = useState("");
  const [currentUserId, setCurrentUserId] = useState("");
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const dark = darkMode;
  const t =
    language === "so"
      ? {
          badge: "MaamulX Platform",
          title: "Taageerada & Codsiyada",
          subtitle: "Maamul codsiyada taageerada ee dhammaan ganacsiyada.",
          search: "Raadi ticket, school ama qof...",
          all: "Dhammaan",
          reply: "Qor jawaabtaada...",
          send: "Dir jawaab",
          select: "Dooro ticket si aad u aragto wada sheekaysiga.",
          empty: "Wax ticket ah lama helin.",
          loading: "Waa la soo rarayaa...",
          refresh: "Cusbooneysii",
          back: "Liiska",
          replyNote: "Jawaabaha waxaa arki kara ganacsiga furay ticket-kan.",
          updatedToast: "Ticket-ka waa la cusboonaysiiyay.",
        }
      : language === "am"
        ? {
            badge: "MaamulX Platform",
            title: "የድጋፍ ትኬቶች",
            subtitle: "ከሁሉም ቢዝነሶች የመጡ የድጋፍ ጥያቄዎችን ያስተዳድሩ።",
            search: "ትኬት፣ ትምህርት ቤት ወይም ሰው ፈልግ...",
            all: "ሁሉም",
            reply: "መልስዎን ይጻፉ...",
            send: "መልስ ላክ",
            select: "ውይይቱን ለማየት ትኬት ይምረጡ።",
            empty: "ምንም ትኬት አልተገኘም።",
            loading: "በመጫን ላይ...",
            refresh: "አድስ",
            back: "ዝርዝር",
            replyNote: "መልሶች ትኬቱን ለከፈተው ቢዝነስ ይታያሉ።",
            updatedToast: "ትኬቱ ተዘምኗል።",
          }
        : {
            badge: "MaamulX Platform",
            title: "Support Tickets",
            subtitle: "Manage support requests from all businesses on the platform.",
            search: "Search ticket, school or requester...",
            all: "All",
            reply: "Write your reply...",
            send: "Send reply",
            select: "Select a ticket to view the conversation.",
            empty: "No tickets found.",
            loading: "Loading...",
            refresh: "Refresh",
            back: "Tickets",
            replyNote: "Replies are visible to the business that opened this ticket.",
            updatedToast: "Ticket updated.",
          };

  const notify = (
    msg: string,
    type: "success" | "error" | "info" = "info"
  ) => {
    setToast({ message: msg, type });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4500);
    return () => window.clearTimeout(timer);
  }, [toast]);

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

  const loadTickets = useCallback(
    async (keepSelection = true) => {
      setLoading(true);
      setError("");
      const { data, error: queryError } = await supabase
        .from("platform_support_tickets")
        .select(
          "id,business_id,created_by,subject,category,priority,status,assigned_to,last_message_at,created_at"
        )
        .order("last_message_at", { ascending: false, nullsFirst: false });

      if (queryError) {
        setError(queryError.message);
        setLoading(false);
        return;
      }

      const rows = (data ?? []) as TicketRow[];
      const businessIds = [
        ...new Set(rows.map((row) => row.business_id).filter(Boolean)),
      ];
      const userIds = [
        ...new Set(rows.map((row) => row.created_by).filter(Boolean)),
      ];

      const [businessResult, userResult] = await Promise.all([
        businessIds.length
          ? supabase
              .from("businesses")
              .select("id,name,email")
              .in("id", businessIds)
          : Promise.resolve({ data: [], error: null } as any),
        userIds.length
          ? supabase.from("users").select("id,name,email").in("id", userIds)
          : Promise.resolve({ data: [], error: null } as any),
      ]);

      const businessMap = new Map<string, BusinessRow>(
        ((businessResult.data ?? []) as BusinessRow[]).map((item) => [
          item.id,
          item,
        ])
      );
      const userMap = new Map<string, ProfileRow>(
        ((userResult.data ?? []) as ProfileRow[]).map((item) => [
          item.id,
          item,
        ])
      );

      const enriched = rows.map((row) => ({
        ...row,
        business_name:
          businessMap.get(row.business_id)?.name ?? "Unknown business",
        requester_name: userMap.get(row.created_by)?.name ?? "Unknown user",
        requester_email: userMap.get(row.created_by)?.email ?? "",
      }));

      setTickets(enriched);
      if (keepSelection && selected) {
        const refreshed = enriched.find((item) => item.id === selected.id);
        setSelected(refreshed ?? null);
      } else if (!selected && enriched.length) {
        setSelected(enriched[0]);
      }
      setLoading(false);
    },
    [selected]
  );

  const loadMessages = useCallback(async (ticketId: string) => {
    setMessagesLoading(true);
    const { data, error: queryError } = await supabase
      .from("platform_support_messages")
      .select("id,ticket_id,sender_id,message,created_at")
      .eq("ticket_id", ticketId)
      .order("created_at", { ascending: true });

    if (queryError) {
      setError(queryError.message);
      setMessagesLoading(false);
      return;
    }

    const rows = (data ?? []) as MessageRow[];
    const senderIds = [
      ...new Set(rows.map((row) => row.sender_id).filter(Boolean)),
    ];
    const { data: people } = senderIds.length
      ? await supabase.from("users").select("id,name,email").in("id", senderIds)
      : { data: [] as ProfileRow[] };
    const peopleMap = new Map<string, ProfileRow>(
      ((people ?? []) as ProfileRow[]).map((person) => [person.id, person])
    );
    setMessages(
      rows.map((row) => ({
        ...row,
        sender_name: peopleMap.get(row.sender_id)?.name ?? "User",
        sender_email: peopleMap.get(row.sender_id)?.email ?? "",
      }))
    );
    setMessagesLoading(false);
  }, []);

  useEffect(() => {
    void supabase.auth
      .getUser()
      .then(({ data }) => setCurrentUserId(data.user?.id ?? ""));
    void loadTickets(false);

    const channel = supabase
      .channel("admin-support-tickets-live")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "platform_support_tickets" },
        () => void loadTickets()
      )
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "platform_support_messages",
        },
        (payload: any) => {
          const ticketId = payload.new?.ticket_id;
          if (ticketId && selected?.id === ticketId) void loadMessages(ticketId);
          void loadTickets();
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [loadTickets, loadMessages, selected?.id]);

  useEffect(() => {
    if (selected?.id) void loadMessages(selected.id);
    else setMessages([]);
  }, [selected?.id, loadMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, selected?.id]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tickets.filter((ticket) => {
      const matchesText =
        !q ||
        [
          ticket.subject,
          ticket.business_name,
          ticket.requester_name,
          ticket.requester_email,
          ticket.id,
          ticket.category,
        ].some((value) =>
          String(value ?? "")
            .toLowerCase()
            .includes(q)
        );
      return (
        matchesText &&
        (statusFilter === "all" || ticket.status === statusFilter) &&
        (priorityFilter === "all" || ticket.priority === priorityFilter)
      );
    });
  }, [tickets, search, statusFilter, priorityFilter]);

  const updateTicket = async (patch: Partial<TicketRow>) => {
    if (!selected) return;
    setError("");
    const { error: updateError } = await supabase
      .from("platform_support_tickets")
      .update({
        ...patch,
        updated_at: new Date().toISOString(),
        ...(patch.status === "closed" || patch.status === "resolved"
          ? { closed_at: new Date().toISOString() }
          : {}),
      })
      .eq("id", selected.id);

    if (updateError) {
      setError(updateError.message);
      notify(updateError.message, "error");
      return;
    }
    await loadTickets();
    notify(t.updatedToast, "success");
  };

  const sendReply = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selected || !reply.trim() || sending) return;
    setSending(true);
    setError("");

    const { data: authData } = await supabase.auth.getUser();
    const senderId = authData.user?.id;
    if (!senderId) {
      setError("Your session has expired. Please sign in again.");
      setSending(false);
      return;
    }

    const { error: insertError } = await supabase
      .from("platform_support_messages")
      .insert({
        ticket_id: selected.id,
        sender_id: senderId,
        message: reply.trim(),
      });

    if (insertError) {
      setError(insertError.message);
      notify(insertError.message, "error");
    } else {
      setReply("");
      await loadMessages(selected.id);
      await loadTickets();
    }
    setSending(false);
  };

  const stats = useMemo(
    () => ({
      total: tickets.length,
      open: tickets.filter((item) => item.status === "open").length,
      progress: tickets.filter((item) => item.status === "in_progress").length,
      urgent: tickets.filter(
        (item) =>
          item.priority === "urgent" &&
          !["resolved", "closed"].includes(item.status)
      ).length,
    }),
    [tickets]
  );

  const priorityIcon = (priority: string) =>
    priority === "urgent" || priority === "high" ? (
      <ArrowUp size={12} className="inline" />
    ) : (
      <ArrowDown size={12} className="inline" />
    );

  return (
    <div
      className={`relative min-h-screen overflow-hidden p-4 font-sans transition-colors duration-300 sm:p-6 md:p-8 ${
        dark ? "bg-[#0B1120] text-[#F8FAFC]" : "bg-[#F8FAFC] text-[#0F172A]"
      }`}
    >
      {/* Toast notification matching Plans & LiveChat */}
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

      {/* MaamulX emerald ambient background matching Plans & LiveChat */}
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
            <linearGradient
              id="ticketsWaveGrad"
              x1="0%"
              y1="100%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#10B981" stopOpacity=".2" />
              <stop offset="35%" stopColor="#34D399" stopOpacity="1" />
              <stop offset="70%" stopColor="#10B981" stopOpacity=".8" />
              <stop offset="100%" stopColor="#059669" stopOpacity=".2" />
            </linearGradient>
            <filter
              id="ticketsGlow"
              x="-20%"
              y="-20%"
              width="140%"
              height="140%"
            >
              <feGaussianBlur stdDeviation={dark ? "6" : "2"} result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>
          <g
            filter="url(#ticketsGlow)"
            style={{
              stroke: "url(#ticketsWaveGrad)",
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
        {/* Header card matching Plans & LiveChat */}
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
          <button
            type="button"
            onClick={() => void loadTickets()}
            disabled={loading}
            className={buttonSecondary}
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            {t.refresh}
          </button>
        </header>

        {/* Stats cards */}
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {[
            {
              label: "Total tickets",
              value: stats.total,
              icon: Ticket,
              color: "text-emerald-500",
            },
            {
              label: "Open",
              value: stats.open,
              icon: AlertCircle,
              color: "text-amber-500",
            },
            {
              label: "In progress",
              value: stats.progress,
              icon: Clock3,
              color: "text-sky-500",
            },
            {
              label: "Urgent",
              value: stats.urgent,
              icon: AlertCircle,
              color: "text-rose-500",
            },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className={`rounded-2xl border p-4 shadow-sm backdrop-blur-xl sm:p-5 ${card}`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-semibold sm:text-sm ${muted}`}>
                    {stat.label}
                  </span>
                  <div
                    className={`rounded-xl p-2 ${
                      dark ? "bg-emerald-500/10" : "bg-emerald-50"
                    }`}
                  >
                    <Icon size={17} className={stat.color} />
                  </div>
                </div>
                <div className="mt-2 text-2xl font-black tabular-nums sm:text-3xl">
                  {stat.value}
                </div>
              </div>
            );
          })}
        </div>

        {error && (
          <div className="flex items-start gap-2.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-sm font-semibold text-rose-500">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <span className="min-w-0 flex-1 break-words">{error}</span>
          </div>
        )}

        {/* Main split workspace */}
        <div
          className={`grid min-h-[620px] grid-cols-1 overflow-hidden rounded-2xl border shadow-2xl backdrop-blur-xl xl:grid-cols-[390px_minmax(0,1fr)] ${card}`}
        >
          {/* Ticket list */}
          <section
            className={`flex min-h-[360px] flex-col border-b xl:border-b-0 xl:border-r ${
              dark ? "border-slate-800" : "border-slate-200"
            } ${mobileShowThread ? "hidden xl:flex" : "flex"}`}
          >
            <div
              className={`space-y-3 border-b p-4 ${
                dark ? "border-slate-800" : "border-slate-200"
              }`}
            >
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
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className={`min-w-0 rounded-xl border px-2.5 py-2 text-xs font-semibold outline-none focus:border-emerald-500 ${field}`}
                >
                  <option value="all">{t.all} status</option>
                  {STATUS_OPTIONS.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
                <select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                  className={`min-w-0 rounded-xl border px-2.5 py-2 text-xs font-semibold outline-none focus:border-emerald-500 ${field}`}
                >
                  <option value="all">{t.all} priority</option>
                  {PRIORITY_OPTIONS.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              {loading ? (
                <div
                  className={`flex items-center justify-center gap-2 p-8 text-sm ${muted}`}
                >
                  <Loader2
                    className="animate-spin text-emerald-500"
                    size={17}
                  />
                  {t.loading}
                </div>
              ) : filtered.length === 0 ? (
                <div className={`p-8 text-center text-sm ${muted}`}>
                  {t.empty}
                </div>
              ) : (
                filtered.map((ticket) => {
                  const active = selected?.id === ticket.id;
                  return (
                    <button
                      key={ticket.id}
                      type="button"
                      onClick={() => {
                        setSelected(ticket);
                        setMobileShowThread(true);
                      }}
                      className={`w-full border-b p-4 text-left transition ${
                        dark ? "border-slate-800/80" : "border-slate-100"
                      } ${
                        active
                          ? dark
                            ? "border-l-4 border-l-emerald-500 bg-emerald-500/10"
                            : "border-l-4 border-l-emerald-600 bg-emerald-50/80"
                          : dark
                            ? "hover:bg-white/[0.03]"
                            : "hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="line-clamp-1 text-sm font-black">
                          {ticket.subject}
                        </span>
                        <span
                          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            ticket.priority === "urgent"
                              ? "bg-rose-500/15 text-rose-500"
                              : ticket.priority === "high"
                                ? "bg-orange-500/15 text-orange-500"
                                : "bg-slate-500/10 text-slate-500 dark:text-slate-400"
                          }`}
                        >
                          {priorityIcon(ticket.priority)}
                          {labelPriority(ticket.priority)}
                        </span>
                      </div>
                      <div
                        className={`mt-2 flex items-center gap-1.5 text-xs ${muted}`}
                      >
                        <Building2 size={13} className="shrink-0" />
                        <span className="truncate">{ticket.business_name}</span>
                      </div>
                      <div
                        className={`mt-1 flex items-center justify-between gap-2 text-[11px] ${muted}`}
                      >
                        <span className="truncate">{ticket.requester_name}</span>
                        <span className="shrink-0">
                          {new Date(
                            ticket.last_message_at || ticket.created_at
                          ).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="mt-2">
                        <span className="inline-flex rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold text-emerald-500">
                          {labelStatus(ticket.status)}
                        </span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </section>

          {/* Ticket conversation */}
          <section
            className={`flex min-h-[560px] min-w-0 flex-col ${
              !mobileShowThread && selected ? "hidden xl:flex" : "flex"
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
                  <MessageSquare
                    size={38}
                    className="text-emerald-500 opacity-75"
                  />
                </div>
                <p className="font-semibold">{t.select}</p>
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
                      onClick={() => setMobileShowThread(false)}
                      className={`${buttonSecondary} px-2.5 py-2 xl:hidden`}
                      aria-label={t.back}
                    >
                      <ArrowLeft size={16} />
                    </button>
                    <div className="min-w-0">
                      <h2 className="truncate text-lg font-black">
                        {selected.subject}
                      </h2>
                      <p
                        className={`mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs ${muted}`}
                      >
                        <span className="inline-flex items-center gap-1">
                          <Building2 size={13} />
                          {selected.business_name}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <UserRound size={13} />
                          {selected.requester_name}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <CalendarDays size={13} />
                          {new Date(selected.created_at).toLocaleString()}
                        </span>
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:w-auto">
                    <select
                      aria-label="Ticket status"
                      value={selected.status}
                      onChange={(e) =>
                        void updateTicket({ status: e.target.value })
                      }
                      className={`rounded-xl border px-2.5 py-2 text-xs font-semibold outline-none focus:border-emerald-500 ${field}`}
                    >
                      {STATUS_OPTIONS.map((item) => (
                        <option key={item.value} value={item.value}>
                          {item.label}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label="Ticket priority"
                      value={selected.priority}
                      onChange={(e) =>
                        void updateTicket({ priority: e.target.value })
                      }
                      className={`rounded-xl border px-2.5 py-2 text-xs font-semibold outline-none focus:border-emerald-500 ${field}`}
                    >
                      {PRIORITY_OPTIONS.map((item) => (
                        <option key={item.value} value={item.value}>
                          {item.label}
                        </option>
                      ))}
                    </select>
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
                    <p className={`py-10 text-center text-sm ${muted}`}>
                      No messages yet.
                    </p>
                  ) : (
                    messages.map((msg) => {
                      const mine =
                        msg.sender_id === currentUserId ||
                        msg.sender_id === selected.assigned_to;
                      return (
                        <div
                          key={msg.id}
                          className={`flex ${
                            mine ? "justify-end" : "justify-start"
                          }`}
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
                              className={`mb-1.5 flex flex-wrap items-center gap-2 text-[10px] ${
                                mine ? "text-emerald-50/85" : muted
                              }`}
                            >
                              <span className="text-xs font-bold">
                                {msg.sender_name}
                              </span>
                              <span>
                                {new Date(msg.created_at).toLocaleString()}
                              </span>
                            </div>
                            <p className="whitespace-pre-wrap break-words text-sm leading-6">
                              {msg.message}
                            </p>
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>

                <form
                  onSubmit={sendReply}
                  className={`border-t p-3 sm:p-4 ${
                    dark
                      ? "border-slate-800 bg-slate-900/40"
                      : "border-slate-200 bg-white/80"
                  }`}
                >
                  <div className="flex items-end gap-2">
                    <textarea
                      value={reply}
                      onChange={(e) => setReply(e.target.value)}
                      rows={2}
                      placeholder={t.reply}
                      className={`max-h-36 min-h-[48px] flex-1 resize-y ${field}`}
                    />
                    <button
                      type="submit"
                      disabled={!reply.trim() || sending}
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
                  <p className={`mt-2 text-[10px] ${muted}`}>{t.replyNote}</p>
                </form>
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
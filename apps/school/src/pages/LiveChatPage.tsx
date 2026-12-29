
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  MessageCircle,
  Headphones,
  Send,
  Search,
  RefreshCw,
  MassageCircle,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  User,
  Clock,
  Plus,
  ArrowLeft,
  X,
  MessageSquare,
  CheckCheck,
  Wifi,
  WifiOff,
} from "lucide-react";
import { useApp } from "../contexts/appContext";
import { supabase } from "../lib/supabase";

type ChatStatus = "open" | "pending" | "resolved" | "closed";

type ChatThread = {
  id: string;
  business_id: string;
  created_by: string;
  assigned_to: string | null;
  status: ChatStatus;
  last_message_at: string | null;
  created_at: string;
  business_name: string;
  last_message?: string;
  last_sender_id?: string;
  unread_count?: number;
};

type LiveMessage = {
  id: string;
  chat_id: string;
  sender_id: string;
  message: string;
  is_read: boolean;
  created_at: string;
  sender_name?: string;
};

type UserProfile = {
  id: string;
  business_id: string | null;
  name: string | null;
};

const READ_STORAGE_KEY = "maamulx_livechat_last_read_v2";

const loadReadMap = (): Record<string, string> => {
  try {
    const raw = localStorage.getItem(READ_STORAGE_KEY);
    if (!raw) return {};

    const parsed = JSON.parse(raw);

    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }

    return parsed;
  } catch {
    return {};
  }
};

const saveReadMap = (map: Record<string, string>) => {
  try {
    localStorage.setItem(READ_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore local storage errors.
  }
};

const formatDate = (date?: string | null) => {
  if (!date) return "";

  return new Date(date).toLocaleString(undefined, {
    dateStyle: "short",
    timeStyle: "short",
  });
};

export const LiveChatPage: React.FC = () => {
  const { darkMode, language } = useApp();

  const lang =
    language === "en" || language === "am" ? language : "so";

  const copy = {
    en: {
      title: "Live Support Chat",
      subtitle: "Talk directly with MaamulX support.",
      refresh: "Refresh",
      newChat: "New conversation",
      search: "Search conversations...",
      noChats: "No conversations yet.",
      selectChat: "Select a conversation to view messages.",
      write: "Write your message...",
      send: "Send",
      loading: "Loading conversations...",
      failed: "Could not load chat data.",
      signIn: "Please sign in again.",
      newBadge: "NEW",
      open: "Open",
      pending: "Pending",
      resolved: "Resolved",
      closed: "Closed",
      online: "Connected",
      offline: "Connecting...",
      startTitle: "Start a conversation",
      startDescription:
        "Send a message to the MaamulX support team.",
      createFailed: "Could not create a conversation.",
      sendFailed: "Could not send your message.",
      emptyMessage: "Please write a message first.",
      noBusiness: "Your account is not linked to a business.",
      support: "MaamulX Support",
      you: "You",
      unread: "Unread messages",
      today: "Today",
      chatCreated: "Conversation created successfully.",
      closedNotice: "This conversation is closed.",
      noMessages: "No messages yet. Start the conversation.",
      creating: "Creating...",
      status: "Status",
      backToChats: "Back to chats",
    },
    so: {
      title: "Wadahadalka Tooska ah",
      subtitle: "Si toos ah ula xiriir kooxda taageerada MaamulX.",
      refresh: "Cusbooneysii",
      newChat: "Wadahadal cusub",
      search: "Raadi wada sheekaysiga...",
      noChats: "Weli ma jiraan wada sheekaysiyo.",
      selectChat: "Dooro wada sheekaysi si aad u aragto fariimaha.",
      write: "Halkan ku qor fariintaada...",
      send: "Dir",
      loading: "Wada sheekaysiyada ayaa la soo rarayaa...",
      failed: "Xogta chat-ka lama soo rari karin.",
      signIn: "Fadlan mar kale gal akoonkaaga.",
      newBadge: "CUSUB",
      open: "Furan",
      pending: "Sugaya",
      resolved: "La xalliyey",
      closed: "Xiran",
      online: "Wuu xiran yahay",
      offline: "Waa la xiriirayaa...",
      startTitle: "Bilow wada sheekaysi",
      startDescription:
        "Fariin u dir kooxda taageerada MaamulX.",
      createFailed: "Wadahadal cusub lama abuuri karin.",
      sendFailed: "Fariinta lama diri karin.",
      emptyMessage: "Marka hore qor fariin.",
      noBusiness: "Akoonkaagu kuma xirna ganacsi.",
      support: "Taageerada MaamulX",
      you: "Adiga",
      unread: "Fariimo cusub",
      today: "Maanta",
      chatCreated: "Wadahadal cusub waa la sameeyay.",
      closedNotice: "Wadahadalkan waa la xiray.",
      noMessages: "Weli fariimo ma jiraan. Bilow wada sheekaysiga.",
      creating: "Waa la abuurayaa...",
      status: "Xaaladda",
      backToChats: "Ku noqo wada sheekaysiyada",
    },
    am: {
      title: "ቀጥታ የድጋፍ ውይይት",
      subtitle: "ከMaamulX የድጋፍ ቡድን ጋር በቀጥታ ይወያዩ።",
      refresh: "አድስ",
      newChat: "አዲስ ውይይት",
      search: "ውይይቶችን ፈልግ...",
      noChats: "ምንም ውይይት የለም።",
      selectChat: "መልዕክቶችን ለማየት ውይይት ይምረጡ።",
      write: "መልዕክትዎን ይጻፉ...",
      send: "ላክ",
      loading: "ውይይቶች በመጫን ላይ...",
      failed: "የውይይት መረጃ መጫን አልተቻለም።",
      signIn: "እባክዎ እንደገና ይግቡ።",
      newBadge: "አዲስ",
      open: "ክፍት",
      pending: "በመጠባበቅ ላይ",
      resolved: "ተፈትቷል",
      closed: "ተዘግቷል",
      online: "ተገናኝቷል",
      offline: "በመገናኘት ላይ...",
      startTitle: "ውይይት ይጀምሩ",
      startDescription: "ለMaamulX የድጋፍ ቡድን መልዕክት ይላኩ።",
      createFailed: "አዲስ ውይይት መፍጠር አልተቻለም።",
      sendFailed: "መልዕክቱን መላክ አልተቻለም።",
      emptyMessage: "እባክዎ መጀመሪያ መልዕክት ይጻፉ።",
      noBusiness: "መለያዎ ከንግድ ጋር አልተገናኘም።",
      support: "MaamulX ድጋፍ",
      you: "እርስዎ",
      unread: "ያልተነበቡ መልዕክቶች",
      today: "ዛሬ",
      chatCreated: "ውይይቱ በተሳካ ሁኔታ ተፈጥሯል።",
      closedNotice: "ይህ ውይይት ተዘግቷል።",
      noMessages: "ገና መልዕክቶች የሉም።",
      creating: "በመፍጠር ላይ...",
      status: "ሁኔታ",
      backToChats: "ወደ ውይይቶች ተመለስ",
    },
  }[lang];

  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [creating, setCreating] = useState(false);
  const [messagesLoading, setMessagesLoading] = useState(false);

  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);

  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [businessId, setBusinessId] = useState<string | null>(null);
  const [businessName, setBusinessName] = useState("School");

  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [messages, setMessages] = useState<LiveMessage[]>([]);

  const [draft, setDraft] = useState("");
  const [search, setSearch] = useState("");
  const [realtimeConnected, setRealtimeConnected] = useState(false);
  const [mobileShowChat, setMobileShowChat] = useState(false);

  const [readMap, setReadMap] = useState<Record<string, string>>(
    loadReadMap
  );

  const bottomRef = useRef<HTMLDivElement | null>(null);
  const activeThreadRef = useRef<string | null>(null);
  const currentUserRef = useRef<string | null>(null);

  useEffect(() => {
    activeThreadRef.current = activeThreadId;
  }, [activeThreadId]);

  useEffect(() => {
    currentUserRef.current = currentUserId;
  }, [currentUserId]);

  const notify = useCallback(
    (
      message: string,
      type: "success" | "error" | "info" = "info"
    ) => {
      setToast({ message, type });
    },
    []
  );

  useEffect(() => {
    if (!toast) return;

    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const panelClass = darkMode
    ? "border-slate-800 bg-slate-900/70 text-white"
    : "border-slate-200 bg-white/90 text-slate-900";

  const muted = darkMode ? "text-slate-400" : "text-slate-500";

  const inputClass = `w-full rounded-xl border px-3.5 py-3 text-sm outline-none transition ${
    darkMode
      ? "border-slate-700 bg-slate-950 text-white placeholder:text-slate-500 focus:border-sky-500"
      : "border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:border-sky-500"
  }`;
  const skeletonTone = darkMode ? "bg-white/[0.09]" : "bg-slate-200/80";

  const statusLabel = (status?: ChatStatus) => {
    switch (status) {
      case "pending":
        return copy.pending;
      case "resolved":
        return copy.resolved;
      case "closed":
        return copy.closed;
      default:
        return copy.open;
    }
  };

  const statusClass = (status?: ChatStatus) => {
    switch (status) {
      case "closed":
        return "bg-rose-500/10 text-rose-500";
      case "resolved":
        return "bg-emerald-500/10 text-emerald-500";
      case "pending":
        return "bg-amber-500/10 text-amber-500";
      default:
        return "bg-sky-500/10 text-sky-500";
    }
  };

  const markRead = useCallback((chatId: string, at: string) => {
    setReadMap((previous) => {
      const next = {
        ...previous,
        [chatId]: at,
      };

      saveReadMap(next);
      return next;
    });
  }, []);

  // Load authenticated user and their business.
  const loadProfile = useCallback(async () => {
    const { data: auth, error: authError } =
      await supabase.auth.getUser();

    if (authError) throw authError;

    const user = auth.user;

    if (!user) {
      throw new Error(copy.signIn);
    }

    setCurrentUserId(user.id);

    const { data: profile, error: profileError } = await supabase
      .from("users")
      .select("id,business_id,name")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError) throw profileError;

    const userProfile = profile as UserProfile | null;

    if (!userProfile?.business_id) {
      throw new Error(copy.noBusiness);
    }

    setBusinessId(userProfile.business_id);

    const { data: business, error: businessError } = await supabase
      .from("businesses")
      .select("id,name")
      .eq("id", userProfile.business_id)
      .maybeSingle();

    if (businessError) throw businessError;

    setBusinessName(business?.name || "School");

    return {
      userId: user.id,
      businessId: userProfile.business_id,
    };
  }, [copy.noBusiness, copy.signIn]);

  // Load conversations belonging to this business only.
  const loadThreads = useCallback(async (quiet = false) => {
    if (!quiet) setLoading(true);

    try {
      const currentBusinessId = businessId;

      if (!currentBusinessId) return;

      const { data, error } = await supabase
        .from("platform_live_chats")
        .select("*")
        .eq("business_id", currentBusinessId)
        .order("last_message_at", {
          ascending: false,
          nullsFirst: false,
        });

      if (error) throw error;

      const chatRows = (data || []) as ChatThread[];

      if (chatRows.length === 0) {
        setThreads([]);
        setActiveThreadId(null);
        setMessages([]);
        return;
      }

      const chatIds = chatRows.map((chat) => chat.id);

      const { data: messageRows, error: messageError } = await supabase
        .from("platform_live_chat_messages")
        .select("id,chat_id,sender_id,message,is_read,created_at")
        .in("chat_id", chatIds)
        .order("created_at", { ascending: false });

      if (messageError) throw messageError;

      const latestByChat = new Map<string, LiveMessage>();
      const unreadCounts = new Map<string, number>();

      for (const message of (messageRows || []) as LiveMessage[]) {
        if (!latestByChat.has(message.chat_id)) {
          latestByChat.set(message.chat_id, message);
        }

        if (
          message.sender_id !== currentUserId &&
          !message.is_read
        ) {
          unreadCounts.set(
            message.chat_id,
            (unreadCounts.get(message.chat_id) || 0) + 1
          );
        }
      }

      const enriched = chatRows.map((chat) => {
        const latest = latestByChat.get(chat.id);

        return {
          ...chat,
          last_message: latest?.message || "",
          last_sender_id: latest?.sender_id || "",
          last_message_at:
            latest?.created_at || chat.last_message_at,
          unread_count: unreadCounts.get(chat.id) || 0,
          business_name: businessName || "School",
        };
      });

      enriched.sort((a, b) =>
        String(b.last_message_at || b.created_at).localeCompare(
          String(a.last_message_at || a.created_at)
        )
      );

      setThreads(enriched);

      setActiveThreadId((previous) => {
        if (previous && enriched.some((chat) => chat.id === previous)) {
          return previous;
        }

        return enriched[0]?.id || null;
      });
    } catch (error: any) {
      notify(error?.message || copy.failed, "error");
    } finally {
      if (!quiet) setLoading(false);
    }
  }, [businessId, businessName, currentUserId, copy.failed, notify]);

  // Load messages for the selected conversation.
  const loadMessages = useCallback(
    async (chatId: string) => {
      setMessagesLoading(true);

      try {
        const { data, error } = await supabase
          .from("platform_live_chat_messages")
          .select("*")
          .eq("chat_id", chatId)
          .order("created_at", { ascending: true });

        if (error) throw error;

        const rows = (data || []) as LiveMessage[];

        const senderIds = [
          ...new Set(rows.map((message) => message.sender_id)),
        ];

        const { data: users, error: usersError } = senderIds.length
          ? await supabase
              .from("users")
              .select("id,name")
              .in("id", senderIds)
          : { data: [], error: null };

        if (usersError) throw usersError;

        const nameMap = new Map(
          (users || []).map((user: any) => [user.id, user.name])
        );

        const enriched = rows.map((message) => ({
          ...message,
          sender_name:
            nameMap.get(message.sender_id) ||
            (message.sender_id === currentUserId
              ? copy.you
              : copy.support),
        }));

        setMessages(enriched);

        const unreadIds = enriched
          .filter(
            (message) =>
              message.sender_id !== currentUserId &&
              !message.is_read
          )
          .map((message) => message.id);

        // Mark received messages as read in the database.
        if (unreadIds.length > 0 && currentUserId) {
          const { error: readError } = await supabase
            .from("platform_live_chat_messages")
            .update({ is_read: true })
            .in("id", unreadIds)
            .neq("sender_id", currentUserId);

          if (readError) {
            console.warn("Could not update message read status:", readError);
          }
        }

        const latestAt = enriched.length
          ? enriched[enriched.length - 1].created_at
          : new Date().toISOString();

        markRead(chatId, latestAt);
      } catch (error: any) {
        notify(error?.message || copy.failed, "error");
      } finally {
        setMessagesLoading(false);
      }
    },
    [currentUserId, copy.failed, copy.support, copy.you, markRead, notify]
  );

  const initialize = useCallback(async () => {
    setLoading(true);

    try {
      await loadProfile();
    } catch (error: any) {
      notify(error?.message || copy.failed, "error");
    } finally {
      setLoading(false);
    }
  }, [copy.failed, loadProfile, notify]);

  useEffect(() => {
    void initialize();
  }, [initialize]);

  useEffect(() => {
    if (!businessId || !currentUserId) return;

    void loadThreads();
  }, [businessId, currentUserId, loadThreads]);

  useEffect(() => {
    if (!activeThreadId) {
      setMessages([]);
      return;
    }

    void loadMessages(activeThreadId);
  }, [activeThreadId, loadMessages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, activeThreadId]);

  // Realtime: messages and conversation updates.
  useEffect(() => {
    if (!businessId) return;

    const channel = supabase
      .channel(`school-live-chat-${businessId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "platform_live_chat_messages",
        },
        (payload) => {
          const row = (payload.new || payload.old) as LiveMessage;

          if (!row?.chat_id) return;

          if (row.chat_id === activeThreadRef.current) {
            void loadMessages(row.chat_id);
          }

          void loadThreads(true);
        }
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "platform_live_chats",
          filter: `business_id=eq.${businessId}`,
        },
        () => {
          void loadThreads(true);
        }
      )
      .subscribe((status) => {
        setRealtimeConnected(status === "SUBSCRIBED");
      });

    return () => {
      setRealtimeConnected(false);
      void supabase.removeChannel(channel);
    };
  }, [businessId, loadMessages, loadThreads]);

  // Create a new conversation.
  const createConversation = async () => {
    if (!currentUserId || !businessId) {
      notify(copy.noBusiness, "error");
      return;
    }

    setCreating(true);

    try {
      const { data, error } = await supabase
        .from("platform_live_chats")
        .insert({
          business_id: businessId,
          created_by: currentUserId,
          status: "open",
        })
        .select("*")
        .single();

      if (error) throw error;

      const newChat = {
        ...data,
        business_name: businessName,
        last_message: "",
        unread_count: 0,
      } as ChatThread;

      setThreads((previous) => [newChat, ...previous]);
      setActiveThreadId(newChat.id);
      setMessages([]);
      setMobileShowChat(true);

      notify(copy.chatCreated, "success");
    } catch (error: any) {
      notify(error?.message || copy.createFailed, "error");
    } finally {
      setCreating(false);
    }
  };

  // Send a message.
  const sendMessage = async (event?: React.FormEvent) => {
    event?.preventDefault();

    const messageText = draft.trim();

    if (!messageText) {
      notify(copy.emptyMessage, "info");
      return;
    }

    if (!activeThreadId || !currentUserId) return;

    const activeChat = threads.find(
      (chat) => chat.id === activeThreadId
    );

    if (activeChat?.status === "closed") {
      notify(copy.closedNotice, "error");
      return;
    }

    setSending(true);

    try {
      const { error } = await supabase
        .from("platform_live_chat_messages")
        .insert({
          chat_id: activeThreadId,
          sender_id: currentUserId,
          message: messageText,
          is_read: false,
        });

      if (error) throw error;

      setDraft("");

      // The database trigger updates last_message_at.
      await Promise.all([loadMessages(activeThreadId), loadThreads(true)]);
    } catch (error: any) {
      notify(error?.message || copy.sendFailed, "error");
    } finally {
      setSending(false);
    }
  };


  const filteredThreads = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return threads;

    return threads.filter((chat) =>
      [
        chat.business_name,
        chat.last_message,
        chat.status,
      ].some((value) =>
        String(value || "").toLowerCase().includes(query)
      )
    );
  }, [threads, search]);

  const activeThread = useMemo(
    () => threads.find((chat) => chat.id === activeThreadId) || null,
    [threads, activeThreadId]
  );

  const unreadTotal = threads.reduce(
    (sum, chat) => sum + (chat.unread_count || 0),
    0
  );

  return (
    <div
      className={`relative isolate min-h-full w-full overflow-x-clip ${
        darkMode ? "bg-[#0B1120] text-[#F8FAFC]" : "bg-[#F8FAFC] text-[#0F172A]"
      }`}
    >
      {/* Background glow */}
     <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        {darkMode && (
          <>
            <div
              className="absolute animate-pulse rounded-full blur-[24px] filter"
              style={{
                bottom: "-720px",
                left: "-150px",
                width: "750px",
                height: "750px",
                background:
                  "radial-gradient(circle at 50% 50%, rgba(191, 219, 254, 1) 0%, rgba(59, 130, 246, 0.95) 25%, rgba(29, 78, 216, 0.5) 50%, rgba(11, 17, 32, 0) 75%)",
                boxShadow:
                  "inset -15px 15px 50px rgba(255, 255, 255, 0.8), 0 0 80px rgba(59, 130, 246, 0.6)",
              }}
            />
            <div
              className="absolute right-[-100px] top-[20%] h-[400px] w-[400px] rounded-full opacity-40 blur-[40px] filter"
              style={{
                background:
                  "radial-gradient(circle, rgba(59, 130, 246, 0.8) 0%, rgba(139, 92, 246, 0.2) 60%, transparent 100%)",
                boxShadow: "0 0 100px rgba(59, 130, 246, 0.4)",
              }}
            />
          </>
        )}

        {!darkMode && (
          <>
            <div className="absolute -left-[100px] top-[15%] h-[260px] w-[260px] rounded-full bg-[#DBEAFE] opacity-80 blur-[4px] shadow-[0_0_30px_rgba(59,130,246,0.2)]" />
            <div className="absolute -right-[80px] top-[18%] h-[220px] w-[220px] rounded-full bg-[#DBEAFE] opacity-80 blur-[4px] shadow-[0_0_30px_rgba(59,130,246,0.2)]" />
          </>
        )}

        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(ellipse 900px 300px at 10% 85%, rgba(59, 130, 246, ${
              darkMode ? "0.22" : "0.08"
            }), transparent)`,
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(${
              darkMode
                ? "rgba(255, 255, 255, 0.07)"
                : "rgba(15, 23, 42, 0.035)"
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
              id="waveRibbonGrad"
              x1="0%"
              y1="100%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.2" />
              <stop offset="35%" stopColor="#60A5FA" stopOpacity="1" />
              <stop offset="70%" stopColor="#3B82F6" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0.2" />
            </linearGradient>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur
                stdDeviation={darkMode ? "6" : "2"}
                result="blur"
              />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>
          <g
            filter="url(#glow)"
            style={{
              stroke: "url(#waveRibbonGrad)",
              strokeWidth: darkMode ? "2px" : "1.2px",
              fill: "none",
              opacity: darkMode ? 0.95 : 0.65,
            }}
          >
            <path d="M-50 820 C 300 820, 550 880, 850 840 C 1150 800, 1350 550, 1500 380" />
            <path
              d="M-50 805 C 300 805, 550 870, 850 825 C 1150 780, 1350 535, 1500 365"
              opacity="0.7"
            />
            <path
              d="M-50 790 C 300 790, 550 860, 850 810 C 1150 760, 1350 520, 1500 350"
              opacity="0.4"
            />
          </g>
        </svg>
      </div>

      {/* Toast */}
      {toast && (
        <div className="fixed right-4 top-4 z-[300] max-w-sm">
          <div
            className={`flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-sm font-semibold shadow-2xl backdrop-blur-xl ${
              toast.type === "error"
                ? "border-rose-500/30 bg-rose-500/10 text-rose-500"
                : toast.type === "success"
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-500"
                : "border-sky-500/30 bg-sky-500/10 text-sky-500"
            }`}
          >
            {toast.type === "error" ? (
              <AlertCircle size={18} />
            ) : (
              <CheckCircle2 size={18} />
            )}
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="ml-2 opacity-70 hover:opacity-100"
            >
              <X size={15} />
            </button>
          </div>
        </div>
      )}
  <div className={`relative z-10 mx-auto my-2 w-full max-w-[1500px] rounded-2xl border px-3 py-4 sm:my-3 sm:rounded-3xl sm:px-6 sm:py-6 lg:px-7 ${darkMode ? "bg-gradient-to-r from-blue-0/950 via-[#0B1120] to-[#0B1120] border-blue-500/30" : "bg-blue-10 border-blue-200"
      }`}>
      <div className="relative mx-auto max-w-[1600px] space-y-5">
        {/* HEADER — aligned with the Support page header */}
        <div className="mb-5 flex min-w-0 flex-col gap-4 sm:mb-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-sky-400/20 bg-sky-500/10 text-sky-500 shadow-[0_0_24px_-8px_rgba(14,165,233,.45)] sm:h-12 sm:w-12">
              <MessageCircle size={24} />
            </div>
            <div className="min-w-0">
              <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
                {copy.title}
              </h1>
              <p className={`mt-1 text-xs sm:text-sm ${muted}`}>
                {copy.subtitle}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full border border-sky-500/20 bg-sky-500/10 px-2.5 py-1 text-[10px] font-bold text-sky-500">
                  <Sparkles size={12} /> MaamulX Support
                </span>
                <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${
                  realtimeConnected
                    ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-500"
                    : "border-amber-500/20 bg-amber-500/10 text-amber-500"
                }`}>
                  {realtimeConnected ? <Wifi size={12} /> : <WifiOff size={12} />}
                  {realtimeConnected ? copy.online : copy.offline}
                </span>
                {unreadTotal > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-sky-500/20 bg-sky-500/10 px-2.5 py-1 text-[10px] font-semibold text-sky-500">
                    <MessageSquare size={12} /> {unreadTotal} {copy.unread}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">
            <button
              type="button"
              onClick={() => void loadThreads()}
              disabled={loading}
              className={`inline-flex min-h-10 min-w-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 py-2.5 text-[11px] font-semibold transition duration-200 hover:-translate-y-0.5 hover:border-sky-400 sm:gap-2 sm:px-3 sm:text-sm ${
                darkMode
                  ? "border-slate-700 bg-slate-900/60 hover:bg-slate-800"
                  : "border-slate-200 bg-white/80 hover:bg-slate-50"
              }`}
            >
              <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
              {copy.refresh}
            </button>
            <button
              type="button"
              onClick={() => void createConversation()}
              disabled={creating || !businessId}
              className="inline-flex min-h-10 min-w-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-2.5 py-2.5 text-[11px] font-bold text-white shadow-lg shadow-sky-500/25 transition duration-200 hover:-translate-y-0.5 hover:brightness-110 disabled:opacity-50 sm:gap-2 sm:px-4 sm:text-sm"
            >
              {creating ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
              <span className="truncate">{creating ? copy.creating : copy.newChat}</span>
            </button>
          </div>
        </div>

        {/* Chat workspace */}
        <div
          className={`grid h-[min(72dvh,720px)] min-h-[460px] min-w-0 grid-cols-1 overflow-hidden rounded-2xl border shadow-2xl backdrop-blur-xl sm:min-h-[520px] lg:h-[min(68vh,720px)] lg:min-h-[560px] lg:grid-cols-[340px_minmax(0,1fr)] ${panelClass}`}
        >
          {/* Conversation list */}
          <aside
            className={`${mobileShowChat ? "hidden lg:flex" : "flex"} h-full min-h-0 min-w-0 flex-col border-b border-slate-500/10 lg:border-b-0 lg:border-r`}
          >
            <div className="border-b border-slate-500/10 p-3 sm:p-4">
              <div className="relative">
                <Search
                  size={16}
                  className={`absolute left-3 top-1/2 -translate-y-1/2 ${muted}`}
                />

                <input
                  className={`${inputClass} pl-9`}
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder={copy.search}
                />
              </div>
            </div>

            <div className="min-h-0 flex-1 divide-y divide-slate-500/10 overflow-y-auto overscroll-contain">
              {loading ? (
                <div className="space-y-0 divide-y divide-slate-500/10 p-2">
                  {[0, 1, 2, 3].map((item) => (
                    <div key={item} className="flex animate-pulse items-start gap-3 p-3">
                      <div className={`h-11 w-11 shrink-0 rounded-2xl ${skeletonTone}`} />
                      <div className="min-w-0 flex-1 space-y-2 pt-1">
                        <div className={`h-3 w-2/5 rounded-full ${skeletonTone}`} />
                        <div className={`h-2.5 w-4/5 rounded-full ${skeletonTone}`} />
                        <div className="flex items-center justify-between gap-3 pt-1">
                          <div className={`h-5 w-14 rounded-full ${skeletonTone}`} />
                          <div className={`h-2 w-20 rounded-full ${skeletonTone}`} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredThreads.length === 0 ? (
                <div className={`flex flex-col items-center p-8 text-center ${muted}`}>
                  <MessageCircle size={35} className="mb-3 opacity-40" />
                  <p className="text-sm font-semibold">{copy.noChats}</p>
                </div>
              ) : (
                filteredThreads.map((chat) => {
                  const selected = chat.id === activeThreadId;
                  const unread = (chat.unread_count || 0) > 0;

                  return (
                    <button
                      key={chat.id}
                      type="button"
                      onClick={() => {
                        setActiveThreadId(chat.id);
                        setMobileShowChat(true);
                      }}
                      className={`w-full p-4 text-left transition ${
                        selected
                          ? darkMode
                            ? "bg-sky-500/10"
                            : "bg-sky-50"
                          : darkMode
                          ? "hover:bg-slate-800/50"
                          : "hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500/20 to-blue-600/20 text-sky-500">
                          <MessageCircle size={19} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate text-sm font-black">
                              {copy.support}
                            </span>

                            {unread && (
                              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-sky-500 px-1.5 text-[10px] font-black text-white">
                                {chat.unread_count}
                              </span>
                            )}
                          </div>

                          <p className={`mt-1 truncate text-xs ${muted}`}>
                            {chat.last_message || copy.startTitle}
                          </p>

                          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${statusClass(
                                chat.status
                              )}`}
                            >
                              {statusLabel(chat.status)}
                            </span>

                            <span className={`text-[10px] ${muted}`}>
                              {formatDate(chat.last_message_at || chat.created_at)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </aside>

          {/* Message area */}
          <section
            className={`${mobileShowChat ? "flex" : "hidden lg:flex"} h-full min-h-0 min-w-0 flex-col`}
          >
            {!activeThread ? (
              <div className={`flex flex-1 flex-col items-center justify-center p-8 text-center ${muted}`}>
                <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-sky-500/10 text-sky-500">
                  <MessageCircle size={35} />
                </div>

                <h2 className="text-lg font-black">{copy.startTitle}</h2>
                <p className="mt-2 max-w-sm text-sm">{copy.startDescription}</p>

                <button
                  type="button"
                  onClick={() => void createConversation()}
                  disabled={creating}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-3 text-sm font-bold text-white disabled:opacity-50"
                >
                  <Plus size={17} />
                  {copy.newChat}
                </button>
              </div>
            ) : (
              <>
                {/* Selected conversation header */}
                <div className={`flex shrink-0 flex-wrap items-center gap-3 border-b border-slate-500/10 px-3 py-3 sm:px-5 sm:py-4 ${darkMode ? "bg-slate-950/25" : "bg-slate-50/70"}`}>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveThreadId(null);
                      setMobileShowChat(false);
                      setMessages([]);
                      setDraft("");
                    }}
                    aria-label={copy.backToChats}
                    title={copy.backToChats}
                    className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition ${darkMode ? "border-slate-700 bg-slate-900/70 text-slate-200 hover:bg-slate-800" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"}`}
                  >
                    <ArrowLeft size={16} />
                    <span className="hidden sm:inline">{copy.backToChats}</span>
                  </button>

                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-sky-400/20 bg-sky-500/10 text-sky-500 shadow-[0_0_24px_-8px_rgba(14,165,233,.35)]">
                    <Headphones size={20} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="truncate text-sm font-black sm:text-base">{copy.support}</h2>
                      <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${statusClass(activeThread.status)}`}>
                        {statusLabel(activeThread.status)}
                      </span>
                    </div>
                    <p className={`mt-1 truncate text-xs ${muted}`}>{businessName}</p>
                  </div>


                </div>

                {/* Messages */}
                <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-3 sm:p-5">
                  {messagesLoading ? (
                    <div className="space-y-5 py-2">
                      {[0, 1, 2, 3].map((item) => (
                        <div key={item} className={`flex animate-pulse ${item % 2 === 0 ? "justify-start" : "justify-end"}`}>
                          <div className={`w-[78%] max-w-[420px] space-y-2 rounded-2xl border p-3.5 sm:w-[65%] ${
                            darkMode ? "border-slate-700 bg-slate-800/70" : "border-slate-200 bg-white"
                          }`}>
                            <div className={`h-2.5 w-1/4 rounded-full ${skeletonTone}`} />
                            <div className={`h-3 w-full rounded-full ${skeletonTone}`} />
                            <div className={`h-3 w-4/5 rounded-full ${skeletonTone}`} />
                            <div className={`ml-auto h-2 w-16 rounded-full ${skeletonTone}`} />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : messages.length === 0 ? (
                    <div className={`flex h-full flex-col items-center justify-center text-center ${muted}`}>
                      <MessageCircle size={35} className="mb-3 opacity-40" />
                      <p className="text-sm">{copy.noMessages}</p>
                    </div>
                  ) : (
                    messages.map((message) => {
                      const isMine = message.sender_id === currentUserId;

                      return (
                        <div
                          key={message.id}
                          className={`flex ${
                            isMine ? "justify-end" : "justify-start"
                          }`}
                        >
                          <div
                            className={`max-w-[88%] rounded-2xl px-3.5 py-3 shadow-sm sm:max-w-[75%] sm:px-4 ${
                              isMine
                                ? "rounded-br-md bg-gradient-to-br from-sky-500 to-blue-600 text-white"
                                : darkMode
                                ? "rounded-bl-md border border-slate-700 bg-slate-800 text-slate-100"
                                : "rounded-bl-md border border-slate-200 bg-white text-slate-900"
                            }`}
                          >
                            <div className="mb-1.5 flex items-center justify-between gap-5 text-[10px] font-bold opacity-70">
                              <span>
                                {isMine ? copy.you : message.sender_name}
                              </span>

                              <span className="flex items-center gap-1">
                                {formatDate(message.created_at)}
                                {isMine && (
                                  <CheckCheck size={13} />
                                )}
                              </span>
                            </div>

                            <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
                              {message.message}
                            </p>
                          </div>
                        </div>
                      );
                    })
                  )}

                  <div ref={bottomRef} />
                </div>

                {/* Composer */}
                {activeThread.status === "closed" ? (
                  <div className="border-t border-slate-500/10 p-4 text-center text-sm font-semibold text-rose-500">
                    {copy.closedNotice}
                  </div>
                ) : (
                  <form
                    onSubmit={sendMessage}
                    className="flex shrink-0 items-end gap-2 border-t border-slate-500/10 p-3 sm:p-4"
                  >
                    <textarea
                      rows={1}
                      className={`${inputClass} max-h-32 min-h-[46px] resize-y`}
                      value={draft}
                      onChange={(event) => setDraft(event.target.value)}
                      onKeyDown={(event) => {
                        if (
                          event.key === "Enter" &&
                          !event.shiftKey &&
                          !event.nativeEvent.isComposing
                        ) {
                          event.preventDefault();
                          if (!sending && draft.trim()) {
                            void sendMessage();
                          }
                        }
                      }}
                      placeholder={copy.write}
                    />

                    <button
                      type="submit"
                      disabled={sending || !draft.trim()}
                      className="flex h-[46px] shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-4 text-sm font-bold text-white shadow-lg shadow-sky-500/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {sending ? (
                        <Loader2 size={17} className="animate-spin" />
                      ) : (
                        <Send size={17} />
                      )}
                      <span className="hidden sm:inline">{copy.send}</span>
                    </button>
                  </form>
                )}
              </>
            )}
          </section>
        </div>


        <div className={`flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] ${muted}`}>
          <span className="flex items-center gap-1.5">
            <Clock size={12} />
            {businessName}
          </span>
          <span>MaamulX • Live Support</span>
        </div>
      </div>
      </div>
    </div>
  );
};

export default LiveChatPage;

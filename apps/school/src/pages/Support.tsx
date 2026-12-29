import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCheck,
  Clock,
  Headphones,
  Loader2,
  MessageCircle,
  Plus,
  RefreshCw,
  Send,
  ShieldCheck,
  Ticket,
  Wifi,
  WifiOff,
  X,
  CloudUpload,
} from "lucide-react";

import { supabase } from "../lib/supabase";
import { useAuthStore } from "../lib/authStore";
import { useApp } from "../contexts/appContext";

/* =========================================================
   TYPES
========================================================= */

type TicketStatus =
  | "open"
  | "in_progress"
  | "waiting_for_school"
  | "resolved"
  | "closed";

type TicketPriority = "low" | "normal" | "high" | "urgent";

type TicketCategory =
  | "general"
  | "technical"
  | "subscription"
  | "payment"
  | "account"
  | "feature_request"
  | "other";

interface SupportTicket {
  id: string;
  business_id: string;
  created_by: string;
  subject: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  assigned_to: string | null;
  last_message_at: string | null;
  created_at: string;
  updated_at: string;
  closed_at: string | null;
  offline_pending?: boolean;
}

interface SupportMessage {
  id: string;
  ticket_id: string;
  sender_id: string;
  message: string;
  created_at: string;
  offline_pending?: boolean;
}

type QueueItem =
  | {
      id: string;
      type: "message";
      ticketId: string;
      senderId: string;
      message: string;
      createdAt: string;
    }
  | {
      id: string;
      type: "create_ticket";
      tempTicketId: string;
      businessId: string;
      createdBy: string;
      subject: string;
      category: TicketCategory;
      priority: TicketPriority;
      message: string;
      createdAt: string;
    };

const DB_NAME = "maamulx-support-offline-v1";
const DB_VERSION = 1;
const CACHE_STORE = "cache";
const QUEUE_STORE = "outbox";

const CATEGORY_LABELS: Record<TicketCategory, string> = {
  general: "General",
  technical: "Technical Issue",
  subscription: "Subscription",
  payment: "Payment",
  account: "Account",
  feature_request: "Feature Request",
  other: "Other",
};

const STATUS_LABELS: Record<TicketStatus, string> = {
  open: "Open",
  in_progress: "In Progress",
  waiting_for_school: "Waiting for School",
  resolved: "Resolved",
  closed: "Closed",
};

const PRIORITY_LABELS: Record<TicketPriority, string> = {
  low: "Low",
  normal: "Normal",
  high: "High",
  urgent: "Urgent",
};

const statusStyles: Record<TicketStatus, string> = {
  open: "bg-sky-500/10 text-sky-600 border-sky-500/20",
  in_progress: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  waiting_for_school: "bg-amber-500/10 text-amber-600 border-amber-500/20",
  resolved: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
  closed: "bg-slate-500/10 text-slate-500 border-slate-500/20",
};

const priorityStyles: Record<TicketPriority, string> = {
  low: "text-slate-500",
  normal: "text-sky-600",
  high: "text-orange-600",
  urgent: "text-red-600",
};

/* =========================================================
   INDEXEDDB OFFLINE STORAGE
   Keeps a local cache and durable outbox without changing
   the existing MaamulX Dexie database/schema.
========================================================= */

let dbPromise: Promise<IDBDatabase> | null = null;

function openSupportDB(): Promise<IDBDatabase> {
  if (typeof indexedDB === "undefined") {
    return Promise.reject(new Error("IndexedDB is not available."));
  }

  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(CACHE_STORE)) {
          db.createObjectStore(CACHE_STORE);
        }
        if (!db.objectStoreNames.contains(QUEUE_STORE)) {
          db.createObjectStore(QUEUE_STORE, { keyPath: "id" });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
      request.onblocked = () => reject(new Error("Support offline storage is blocked."));
    });
  }

  return dbPromise;
}

async function cacheGet<T>(key: string): Promise<T | null> {
  try {
    const db = await openSupportDB();
    return await new Promise((resolve, reject) => {
      const request = db.transaction(CACHE_STORE, "readonly")
        .objectStore(CACHE_STORE).get(key);
      request.onsuccess = () => resolve((request.result as T) ?? null);
      request.onerror = () => reject(request.error);
    });
  } catch {
    return null;
  }
}

async function cacheSet(key: string, value: unknown): Promise<void> {
  try {
    const db = await openSupportDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(CACHE_STORE, "readwrite");
      tx.objectStore(CACHE_STORE).put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } catch (error) {
    console.warn("Support cache unavailable:", error);
  }
}

async function queueAdd(item: QueueItem): Promise<void> {
  const db = await openSupportDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(QUEUE_STORE, "readwrite");
    tx.objectStore(QUEUE_STORE).put(item);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

async function queueAll(): Promise<QueueItem[]> {
  const db = await openSupportDB();
  return new Promise((resolve, reject) => {
    const request = db.transaction(QUEUE_STORE, "readonly")
      .objectStore(QUEUE_STORE).getAll();
    request.onsuccess = () => resolve(
      (request.result as QueueItem[]).sort((a, b) =>
        a.createdAt.localeCompare(b.createdAt)
      )
    );
    request.onerror = () => reject(request.error);
  });
}

async function queueRemove(id: string): Promise<void> {
  const db = await openSupportDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(QUEUE_STORE, "readwrite");
    tx.objectStore(QUEUE_STORE).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

function makeId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `local-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function CheckCircleIcon() {
  return <Check size={17} className="shrink-0" />;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function Support() {
  const { profile, user } = useAuthStore();
  const { darkMode, language } = useApp();

  const businessId = profile?.business_id || "";
  const currentUserId = user?.id || profile?.id || "";
  const isSuperAdmin =
    Boolean(profile?.is_super_admin) ||
    profile?.roles?.name === "super_admin";
  const isSomali = language === "so";

  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [loading, setLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [creating, setCreating] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [search, setSearch] = useState("");
  const [newSubject, setNewSubject] = useState("");
  const [newCategory, setNewCategory] = useState<TicketCategory>("general");
  const [newPriority, setNewPriority] = useState<TicketPriority>("normal");
  const [newMessage, setNewMessage] = useState("");
  const [isOnline, setIsOnline] = useState(
    typeof navigator === "undefined" ? true : navigator.onLine
  );
  const [pendingCount, setPendingCount] = useState(0);
  const [isOtherTyping, setIsOtherTyping] = useState(false);
  const [mobileChatOpen, setMobileChatOpen] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const ticketsRef = useRef<SupportTicket[]>([]);
  const messagesRef = useRef<SupportMessage[]>([]);
  const syncLockRef = useRef(false);
  const typingChannelRef = useRef<any>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const typingStopRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Hide the application navbar while the create-ticket dialog is open.
  // Sidebar/aside navigation is intentionally left visible.
  useEffect(() => {
    if (!showCreateModal) return;

    document.body.classList.add("support-create-modal-open");
    return () => {
      document.body.classList.remove("support-create-modal-open");
    };
  }, [showCreateModal]);

  const t = {
    title: isSomali ? "Xarunta Caawimaadda" : "Support Center",
    subtitle: isSomali
      ? "La xiriir kooxda MaamulX Platform Support."
      : "Contact the MaamulX Platform Support team.",
    newTicket: isSomali ? "Codsi Cusub" : "New Ticket",
    allTickets: isSomali ? "Dhammaan Codsiyada" : "All Tickets",
    noTickets: isSomali ? "Weli ma jiraan codsiyo Support ah." : "No support tickets yet.",
    createFirst: isSomali ? "Samee codsigaaga ugu horreeya." : "Create your first support request.",
    subject: isSomali ? "Cinwaanka" : "Subject",
    category: isSomali ? "Qaybta" : "Category",
    priority: isSomali ? "Muhiimadda" : "Priority",
    description: isSomali ? "Fariintaada" : "Your Message",
    send: isSomali ? "Dir Fariinta" : "Send Message",
    create: isSomali ? "Samee Ticket" : "Create Ticket",
    cancel: isSomali ? "Ka noqo" : "Cancel",
    search: isSomali ? "Raadi codsi..." : "Search tickets...",
    selectTicket: isSomali ? "Dooro codsi si aad u aragto fariimaha." : "Select a ticket to view its messages.",
    reply: isSomali ? "Qor fariintaada..." : "Write your message...",
    loading: isSomali ? "Xogta ayaa la soo rarayaa..." : "Loading...",
    noMessages: isSomali ? "Weli fariin laguma darin codsigan." : "No messages in this ticket yet.",
    status: isSomali ? "Xaaladda" : "Status",
    created: isSomali ? "La sameeyay" : "Created",
    platform: "MaamulX Support",
    school: isSomali ? "Dugsiga" : "School",
    adminView: isSomali ? "Maamulka Platform-ka" : "Platform Administration",
    refresh: isSomali ? "Cusboonaysii" : "Refresh",
    online: isSomali ? "Internet waa shaqaynayaa" : "Online",
    offline: isSomali ? "Internet ma jiro" : "Offline",
    queued: isSomali ? "Sugaya diris" : "Waiting to sync",
    typing: isSomali ? "Qofka kale wuu qorayaa..." : "The other person is typing...",
    sentWhenOnline: isSomali ? "Fariinta waa la kaydiyey; marka internetku soo noqdo waa la dirayaa." : "Saved offline. It will send when you're back online.",
    pending: isSomali ? "fariin sugaysa" : "pending",
  };

  const pageBg = darkMode ? "bg-[#0B1120]" : "bg-[#F8FAFC]";
  const textPrimary = darkMode ? "text-[#F8FAFC]" : "text-[#0F172A]";
  const textSecondary = darkMode ? "text-slate-400" : "text-slate-500";
  const glassPanel = darkMode
    ? "border-blue-400/20 bg-[#111827]/65 shadow-[0_12px_45px_-18px_rgba(37,99,235,0.28)] backdrop-blur-2xl"
    : "border-blue-200/80 bg-white/75 shadow-[0_12px_35px_-18px_rgba(15,23,42,0.16)] backdrop-blur-2xl";
  const inputStyle = darkMode
    ? "bg-[#0B1120]/75 border-white/10 text-white placeholder:text-slate-500"
    : "bg-white/80 border-slate-200 text-slate-900 placeholder:text-slate-400";
  const skeletonTone = darkMode ? "bg-white/[0.09]" : "bg-slate-200/80";

  const showSuccess = (message: string) => {
    setSuccess(message);
    window.setTimeout(() => setSuccess(""), 3200);
  };

  useEffect(() => {
    ticketsRef.current = tickets;
  }, [tickets]);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  const updatePendingCount = useCallback(async () => {
    try {
      setPendingCount((await queueAll()).length);
    } catch {
      setPendingCount(0);
    }
  }, []);

  const loadTickets = useCallback(async (quiet = false) => {
    if (!currentUserId || (!isSuperAdmin && !businessId)) {
      setTickets([]);
      setLoading(false);
      return;
    }

    if (!quiet) setLoading(true);
    setError("");

    const cacheKey = `tickets:${currentUserId}`;
    try {
      let query = supabase
        .from("platform_support_tickets")
        .select("*")
        .order("updated_at", { ascending: false });

      if (!isSuperAdmin) query = query.eq("business_id", businessId);

      const { data, error: queryError } = await query;
      if (queryError) throw queryError;

      const loadedTickets = (data || []) as SupportTicket[];
      const localTickets = ticketsRef.current.filter((ticket) => ticket.offline_pending);
      const merged = [
        ...localTickets.filter((local) => !loadedTickets.some((item) => item.id === local.id)),
        ...loadedTickets,
      ];
      setTickets(merged);
      await cacheSet(cacheKey, merged);

      setSelectedTicket((current) => {
        if (!current) return null;
        return merged.find((ticket) => ticket.id === current.id) || current;
      });
    } catch (err) {
      console.warn("Support tickets network/cache fallback:", err);
      const cached = await cacheGet<SupportTicket[]>(cacheKey);
      if (cached) {
        setTickets(cached);
      } else if (!quiet) {
        setError(isSomali ? "Xogta lama soo dejin karin. Hubi internetka." : "Could not load tickets. Check your connection.");
      }
    } finally {
      setLoading(false);
    }
  }, [businessId, currentUserId, isSuperAdmin, isSomali]);

  const loadMessages = useCallback(async (ticketId: string) => {
    if (!ticketId) return;
    setMessagesLoading(true);
    const cacheKey = `messages:${currentUserId}:${ticketId}`;

    try {
      const { data, error: queryError } = await supabase
        .from("platform_support_messages")
        .select("*")
        .eq("ticket_id", ticketId)
        .order("created_at", { ascending: true });
      if (queryError) throw queryError;

      const localMessages = messagesRef.current.filter(
        (message) => message.ticket_id === ticketId && message.offline_pending
      );
      const merged = [
        ...(data || []) as SupportMessage[],
        ...localMessages.filter((local) => !(data || []).some((item: any) => item.id === local.id)),
      ].sort((a, b) => a.created_at.localeCompare(b.created_at));

      setMessages((current) => [
        ...current.filter((message) => message.ticket_id !== ticketId),
        ...merged,
      ]);
      await cacheSet(cacheKey, merged);
    } catch (err) {
      console.warn("Support messages network/cache fallback:", err);
      const cached = await cacheGet<SupportMessage[]>(cacheKey);
      if (cached) {
        setMessages((current) => [
          ...current.filter((message) => message.ticket_id !== ticketId),
          ...cached,
        ]);
      } else {
        setMessages((current) => current.filter((message) => message.ticket_id !== ticketId));
        if (isOnline) setError(isSomali ? "Fariimaha lama soo dejin karin." : "Could not load messages.");
      }
    } finally {
      setMessagesLoading(false);
    }
  }, [currentUserId, isOnline, isSomali]);

  /* Sync durable outbox when connectivity returns. */
  const syncOutbox = useCallback(async () => {
    if (!navigator.onLine || syncLockRef.current || !currentUserId) return;
    syncLockRef.current = true;

    try {
      const queue = await queueAll();
      for (const item of queue) {
        if (item.type === "message") {
          const { error: insertError } = await supabase
            .from("platform_support_messages")
            .insert({
              ticket_id: item.ticketId,
              sender_id: item.senderId,
              message: item.message,
            });
          if (insertError) {
            if (insertError.code === "23505") {
              await queueRemove(item.id);
              continue;
            }
            break;
          }
          await queueRemove(item.id);
        } else {
          const { data: ticket, error: ticketError } = await supabase
            .from("platform_support_tickets")
            .insert({
              business_id: item.businessId,
              created_by: item.createdBy,
              subject: item.subject,
              category: item.category,
              priority: item.priority,
              status: "open",
            })
            .select("*")
            .single();

          if (ticketError || !ticket) break;

          const { error: messageError } = await supabase
            .from("platform_support_messages")
            .insert({
              ticket_id: ticket.id,
              sender_id: item.createdBy,
              message: item.message,
            });

          if (messageError) {
            console.error("Ticket created but first message failed:", messageError);
            // Keep the queue item and retry only the first message next time by
            // converting it to a normal message linked to the created ticket.
            await queueRemove(item.id);
            await queueAdd({
              id: `${item.id}-first-message`,
              type: "message",
              ticketId: ticket.id,
              senderId: item.createdBy,
              message: item.message,
              createdAt: item.createdAt,
            });
            break;
          }

          setTickets((current) => [
            ticket as SupportTicket,
            ...current.filter((entry) => entry.id !== item.tempTicketId),
          ]);
          setSelectedTicket((current) =>
            current?.id === item.tempTicketId ? (ticket as SupportTicket) : current
          );
          setMessages((current) => current.map((message) =>
            message.ticket_id === item.tempTicketId
              ? { ...message, ticket_id: ticket.id, offline_pending: false }
              : message
          ));
          await queueRemove(item.id);
        }
      }
      await updatePendingCount();
      await loadTickets(true);
      if (selectedTicket?.id && !selectedTicket.id.startsWith("offline-")) {
        await loadMessages(selectedTicket.id);
      }
    } catch (err) {
      console.warn("Support outbox sync failed:", err);
    } finally {
      syncLockRef.current = false;
    }
  }, [currentUserId, loadMessages, loadTickets, selectedTicket?.id, updatePendingCount]);

  useEffect(() => {
    loadTickets();
    updatePendingCount();
  }, [loadTickets, updatePendingCount]);

  useEffect(() => {
    const onOnline = () => {
      setIsOnline(true);
      void syncOutbox();
      void loadTickets(true);
    };
    const onOffline = () => setIsOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, [syncOutbox, loadTickets]);

  useEffect(() => {
    if (isOnline) void syncOutbox();
  }, [isOnline, syncOutbox]);

  /* Realtime tickets + messages; RLS controls which rows the user receives. */
  useEffect(() => {
    if (!currentUserId || !isOnline) return;

    const channel = supabase
      .channel(`platform-support-${currentUserId}`)
      .on("postgres_changes", {
        event: "*",
        schema: "public",
        table: "platform_support_tickets",
      }, () => {
        void loadTickets(true);
      })
      .on("postgres_changes", {
        event: "INSERT",
        schema: "public",
        table: "platform_support_messages",
      }, (payload) => {
        const incoming = payload.new as SupportMessage;
        setMessages((current) => {
          if (current.some((item) => item.id === incoming.id)) return current;
          if (selectedTicket?.id !== incoming.ticket_id) return current;
          const next = [...current, incoming];
          void cacheSet(`messages:${currentUserId}:${incoming.ticket_id}`, next);
          return next;
        });
        void loadTickets(true);
      })
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [currentUserId, isOnline, selectedTicket?.id, loadTickets]);

  /* Typing awareness via Supabase Broadcast (no DB table needed). */
  useEffect(() => {
    if (!selectedTicket?.id || selectedTicket.id.startsWith("offline-") || !isOnline) {
      setIsOtherTyping(false);
      return;
    }

    const channel = supabase.channel(`support-typing-${selectedTicket.id}`, {
      config: { broadcast: { self: false } },
    });
    typingChannelRef.current = channel;

    channel
      .on("broadcast", { event: "typing" }, ({ payload }) => {
        if (payload?.userId === currentUserId) return;
        setIsOtherTyping(Boolean(payload?.typing));
        if (typingStopRef.current) clearTimeout(typingStopRef.current);
        if (payload?.typing) {
          typingStopRef.current = setTimeout(() => setIsOtherTyping(false), 3500);
        }
      })
      .subscribe();

    return () => {
      setIsOtherTyping(false);
      if (typingStopRef.current) clearTimeout(typingStopRef.current);
      void supabase.removeChannel(channel);
      typingChannelRef.current = null;
    };
  }, [selectedTicket?.id, currentUserId, isOnline]);

  const broadcastTyping = (typing: boolean) => {
    if (!typingChannelRef.current || !isOnline) return;
    void typingChannelRef.current.send({
      type: "broadcast",
      event: "typing",
      payload: { userId: currentUserId, typing },
    });
  };

  useEffect(() => {
    if (selectedTicket?.id) {
      setMobileChatOpen(true);
      void loadMessages(selectedTicket.id);
    } else {
      setMessages([]);
      setMobileChatOpen(false);
    }
  }, [selectedTicket?.id, loadMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isOtherTyping]);

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      if (typingStopRef.current) clearTimeout(typingStopRef.current);
    };
  }, []);

  const createTicket = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!currentUserId) {
      setError("Your session could not be verified.");
      return;
    }
    if (!businessId) {
      setError("Your account is not linked to a business.");
      return;
    }
    if (!newSubject.trim() || !newMessage.trim()) {
      setError("Please enter a subject and message.");
      return;
    }

    setCreating(true);
    setError("");
    const now = new Date().toISOString();
    const subject = newSubject.trim();
    const messageText = newMessage.trim();

    try {
      if (!navigator.onLine) {
        const tempId = `offline-${makeId()}`;
        const localTicket: SupportTicket = {
          id: tempId,
          business_id: businessId,
          created_by: currentUserId,
          subject,
          category: newCategory,
          priority: newPriority,
          status: "open",
          assigned_to: null,
          last_message_at: now,
          created_at: now,
          updated_at: now,
          closed_at: null,
          offline_pending: true,
        };

        await queueAdd({
          id: makeId(),
          type: "create_ticket",
          tempTicketId: tempId,
          businessId,
          createdBy: currentUserId,
          subject,
          category: newCategory,
          priority: newPriority,
          message: messageText,
          createdAt: now,
        });

        const localMessage: SupportMessage = {
          id: makeId(),
          ticket_id: tempId,
          sender_id: currentUserId,
          message: messageText,
          created_at: now,
          offline_pending: true,
        };
        setTickets((current) => [localTicket, ...current]);
        setSelectedTicket(localTicket);
        setMessages([localMessage]);
        await cacheSet(`tickets:${currentUserId}`, [localTicket, ...tickets]);
        await cacheSet(`messages:${currentUserId}:${tempId}`, [localMessage]);
        await updatePendingCount();
        setNewSubject("");
        setNewMessage("");
        setNewCategory("general");
        setNewPriority("normal");
        setShowCreateModal(false);
        showSuccess(t.sentWhenOnline);
      } else {
        const { data: ticket, error: ticketError } = await supabase
          .from("platform_support_tickets")
          .insert({
            business_id: businessId,
            created_by: currentUserId,
            subject,
            category: newCategory,
            priority: newPriority,
            status: "open",
          })
          .select("*")
          .single();

        if (ticketError) throw ticketError;

        const { error: messageError } = await supabase
          .from("platform_support_messages")
          .insert({
            ticket_id: ticket.id,
            sender_id: currentUserId,
            message: messageText,
          });
        if (messageError) throw messageError;

        setNewSubject("");
        setNewMessage("");
        setNewCategory("general");
        setNewPriority("normal");
        setShowCreateModal(false);
        await loadTickets(true);
        setSelectedTicket(ticket as SupportTicket);
        showSuccess("Support ticket created successfully.");
      }
    } catch (err) {
      console.error("Create ticket error:", err);
      setError(err instanceof Error ? err.message : "Could not create support ticket.");
    } finally {
      setCreating(false);
    }
  };

  const sendMessage = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedTicket || !newMessage.trim() || sending) return;
    if (selectedTicket.status === "closed" || selectedTicket.status === "resolved") {
      setError("This ticket is closed. Reopen it through Support.");
      return;
    }

    setSending(true);
    setError("");
    const messageText = newMessage.trim();
    const now = new Date().toISOString();
    const localId = makeId();

    try {
      if (!navigator.onLine || selectedTicket.id.startsWith("offline-")) {
        const queueItem: QueueItem = selectedTicket.id.startsWith("offline-")
          ? {
              id: localId,
              type: "create_ticket",
              tempTicketId: selectedTicket.id,
              businessId: selectedTicket.business_id,
              createdBy: selectedTicket.created_by,
              subject: selectedTicket.subject,
              category: selectedTicket.category,
              priority: selectedTicket.priority,
              message: messageText,
              createdAt: selectedTicket.created_at,
            }
          : {
              id: localId,
              type: "message",
              ticketId: selectedTicket.id,
              senderId: currentUserId,
              message: messageText,
              createdAt: now,
            };

        if (selectedTicket.id.startsWith("offline-")) {
          // Update the pending ticket's initial queued payload rather than adding
          // another create request. Additional offline replies are queued locally
          // and appended to the create request's message after it syncs below.
          const existingQueue = await queueAll();
          const createItem = existingQueue.find(
            (item) => item.type === "create_ticket" && item.tempTicketId === selectedTicket.id
          ) as Extract<QueueItem, { type: "create_ticket" }> | undefined;

          if (createItem) {
            await queueAdd({
              ...createItem,
              message: `${createItem.message}\n\n${messageText}`,
            });
          } else {
            await queueAdd(queueItem);
          }
        } else {
          await queueAdd(queueItem);
        }

        const localMessage: SupportMessage = {
          id: localId,
          ticket_id: selectedTicket.id,
          sender_id: currentUserId,
          message: messageText,
          created_at: now,
          offline_pending: true,
        };
        setMessages((current) => [...current, localMessage]);
        setNewMessage("");
        await cacheSet(
          `messages:${currentUserId}:${selectedTicket.id}`,
          [...messages, localMessage]
        );
        await updatePendingCount();
        showSuccess(t.sentWhenOnline);
      } else {
        const { error: insertError } = await supabase
          .from("platform_support_messages")
          .insert({
            ticket_id: selectedTicket.id,
            sender_id: currentUserId,
            message: messageText,
          });
        if (insertError) throw insertError;

        setNewMessage("");
        await loadMessages(selectedTicket.id);
        await loadTickets(true);
      }
    } catch (err) {
      console.error("Send support message error:", err);
      setError(err instanceof Error ? err.message : "Could not send message.");
    } finally {
      setSending(false);
    }
  };

  const updateTicketStatus = async (status: TicketStatus) => {
    if (!isSuperAdmin || !selectedTicket) return;
    if (!navigator.onLine) {
      setError(isSomali ? "Xaaladda offline lagama beddeli karo." : "Ticket status cannot be changed offline.");
      return;
    }

    setUpdatingStatus(true);
    setError("");
    try {
      const { error: updateError } = await supabase
        .from("platform_support_tickets")
        .update({
          status,
          closed_at: status === "closed" || status === "resolved"
            ? new Date().toISOString()
            : null,
        })
        .eq("id", selectedTicket.id);
      if (updateError) throw updateError;

      setSelectedTicket((current) => current ? { ...current, status } : null);
      await loadTickets(true);
      showSuccess("Ticket status updated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update ticket status.");
    } finally {
      setUpdatingStatus(false);
    }
  };

  const filteredTickets = tickets.filter((ticket) => {
    const term = search.toLowerCase();
    return (
      ticket.subject.toLowerCase().includes(term) ||
      ticket.id.toLowerCase().includes(term) ||
      CATEGORY_LABELS[ticket.category].toLowerCase().includes(term)
    );
  });

  const formatDate = (date: string) =>
    new Date(date).toLocaleString(
      language === "so" ? "so-SO" : language === "am" ? "am-ET" : "en-US",
      { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" }
    );

  return (
    <div className={`relative isolate min-h-full w-full overflow-x-clip ${pageBg} ${textPrimary}`}>
        {/* Additional decorative blue glow layers */}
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

      <style>{`
        @keyframes supportFloat {
          0%,100% { transform: translate3d(0,0,0) scale(1); }
          50% { transform: translate3d(35px,-24px,0) scale(1.04); }
        }
        @keyframes supportPulse {
          0%,100% { transform: scale(1); opacity: .55; }
          50% { transform: scale(1.08); opacity: .85; }
        }
        @keyframes supportRise {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .support-enter { animation: supportRise .35s ease-out both; }
        @media (prefers-reduced-motion: reduce) {
          .support-enter { animation: none; }
        }

        /*
         * Support create-ticket modal:
         * hide common app-navbar/header wrappers, but do not hide the
         * sidebar (typically rendered as <aside> or a sidebar container).
         */
        body.support-create-modal-open header,
        body.support-create-modal-open [data-app-navbar],
        body.support-create-modal-open [data-navbar],
        body.support-create-modal-open .app-navbar,
        body.support-create-modal-open .navbar {
          visibility: hidden !important;
          pointer-events: none !important;
        }
      `}</style>

      <div className={`relative z-10 mx-auto my-2 w-full max-w-[1500px] rounded-2xl border px-3 py-4 sm:my-3 sm:rounded-3xl sm:px-6 sm:py-6 lg:px-7 ${darkMode ? "bg-gradient-to-r from-blue-0/950 via-[#0B1120] to-[#0B1120] border-blue-500/30" : "bg-blue-10 border-blue-200"
      }`}>
        {/* HEADER */}
        <div className="mb-5 flex flex-col gap-4 sm:mb-6 sm:flex-row sm:items-center sm:justify-between support-enter">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-sky-400/20 bg-sky-500/10 text-sky-500 shadow-[0_0_24px_-8px_rgba(14,165,233,.45)] sm:h-12 sm:w-12">
              <Headphones size={24} />
            </div>
            <div className="min-w-0">
              <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">{t.title}</h1>
              <p className={`mt-1 text-xs sm:text-sm ${textSecondary}`}>{t.subtitle}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {isSuperAdmin && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-sky-500/20 bg-sky-500/10 px-2.5 py-1 text-[10px] font-bold text-sky-500">
                    <ShieldCheck size={12} /> {t.adminView}
                  </span>
                )}
                <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${isOnline ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-500" : "border-amber-500/20 bg-amber-500/10 text-amber-500"}`}>
                  {isOnline ? <Wifi size={12} /> : <WifiOff size={12} />}
                  {isOnline ? t.online : t.offline}
                </span>
                {pendingCount > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/20 bg-amber-500/10 px-2.5 py-1 text-[10px] font-semibold text-amber-600">
                    <CloudUpload size={12} /> {pendingCount} {t.pending}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">
            <button type="button" onClick={() => { void loadTickets(); if (selectedTicket) void loadMessages(selectedTicket.id); }} disabled={loading}
              className={`inline-flex min-h-10 min-w-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 py-2.5 text-[11px] font-semibold transition duration-200 hover:-translate-y-0.5 hover:border-sky-400 sm:gap-2 sm:px-3 sm:text-sm ${glassPanel}`}>
              <RefreshCw size={15} className={loading ? "animate-spin" : ""} /> {t.refresh}
            </button>
            {!isSuperAdmin && (
              <button type="button" onClick={() => { setError(""); setShowCreateModal(true); }}
                className="inline-flex min-h-10 min-w-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-2.5 py-2.5 text-[11px] font-bold text-white shadow-lg shadow-sky-500/25 transition duration-200 hover:-translate-y-0.5 hover:brightness-110 sm:gap-2 sm:px-4 sm:text-sm">
                <Plus size={16} /> {t.newTicket}
              </button>
            )}
          </div>
        </div>

        {/* FEEDBACK */}
        {error && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-500 support-enter">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <span className="min-w-0 flex-1 break-words">{error}</span>
            <button type="button" onClick={() => setError("")} aria-label="Dismiss error"><X size={16} /></button>
          </div>
        )}
        {success && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-600 support-enter">
            <CheckCircleIcon /> <span>{success}</span>
          </div>
        )}

        {/* MAIN GLASS CHAT LAYOUT */}
        <div className={`grid h-[min(72dvh,720px)] min-h-[460px] min-w-0 grid-cols-1 gap-0 overflow-hidden rounded-2xl border shadow-2xl shadow-blue-950/5 transition-all duration-300 sm:min-h-[520px] lg:h-[min(68vh,720px)] lg:min-h-[560px] lg:grid-cols-[340px_minmax(0,1fr)] ${glassPanel}`}>
          {/* TICKET LIST */}
          <aside className={`${mobileChatOpen ? "hidden lg:flex" : "flex"} h-full min-h-0 min-w-0 flex-col border-b lg:border-b-0 lg:border-r ${darkMode ? "border-white/10" : "border-blue-100"}`}>
            <div className={`border-b p-3 sm:p-4 ${darkMode ? "border-white/10 bg-white/[0.025]" : "border-blue-100/80 bg-white/30"}`}>
              <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-sm font-extrabold">
                  <Ticket size={17} className="text-sky-500" /> {t.allTickets}
                </h2>
                <span className="rounded-full border border-sky-500/20 bg-sky-500/10 px-2.5 py-1 text-xs font-bold text-sky-500">{tickets.length}</span>
              </div>
              <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t.search}
                className={`w-full rounded-xl border px-3 py-2.5 text-sm outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/15 ${inputStyle}`} />
            </div>

            <div className="min-h-0 flex-1 space-y-1 overflow-y-auto overscroll-contain p-2">
              {loading ? (
                <div className="space-y-2 p-1" aria-label={t.loading} aria-busy="true">
                  {[0, 1, 2, 3].map((item) => (
                    <div key={item} className={`animate-pulse rounded-xl border p-3 ${darkMode ? "border-white/[0.06] bg-white/[0.025]" : "border-blue-100/80 bg-white/60"}`}>
                      <div className="flex items-start justify-between gap-3">
                        <div className={`h-3.5 w-3/5 rounded-md ${skeletonTone}`} />
                        <div className={`h-5 w-16 shrink-0 rounded-full ${skeletonTone}`} />
                      </div>
                      <div className="mt-3 flex items-center justify-between gap-3">
                        <div className={`h-3 w-20 rounded-md ${skeletonTone}`} />
                        <div className={`h-3 w-12 rounded-md ${skeletonTone}`} />
                      </div>
                      <div className={`mt-3 h-2.5 w-2/3 rounded-md ${skeletonTone}`} />
                    </div>
                  ))}
                </div>
              ) : filteredTickets.length === 0 ? (
                <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
                  <div className={`mb-3 flex h-14 w-14 items-center justify-center rounded-2xl ${darkMode ? "bg-white/5" : "bg-blue-50"}`}><MessageCircle size={25} className={textSecondary} /></div>
                  <p className="text-sm font-semibold">{t.noTickets}</p>
                  <p className={`mt-1 text-xs ${textSecondary}`}>{t.createFirst}</p>
                </div>
              ) : filteredTickets.map((ticket) => {
                const active = selectedTicket?.id === ticket.id;
                return (
                  <button key={ticket.id} type="button" onClick={() => { setError(""); setSelectedTicket(ticket); setMobileChatOpen(true); }}
                    className={`w-full rounded-xl border p-3 text-left transition-all duration-200 hover:-translate-y-[1px] ${active ? "border-sky-500/40 bg-sky-500/10 shadow-[0_5px_18px_-12px_rgba(14,165,233,.65)]" : `border-transparent ${darkMode ? "hover:border-white/10 hover:bg-white/[0.035]" : "hover:border-blue-100 hover:bg-white/70"}`}`}>
                    <div className="mb-2 flex items-start justify-between gap-2">
                      <span className="line-clamp-2 min-w-0 text-sm font-bold">{ticket.subject}</span>
                      <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${statusStyles[ticket.status]}`}>{STATUS_LABELS[ticket.status]}</span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className={`text-xs ${textSecondary}`}>{CATEGORY_LABELS[ticket.category]}</span>
                      <span className={`text-[11px] font-bold ${priorityStyles[ticket.priority]}`}>{PRIORITY_LABELS[ticket.priority]}</span>
                    </div>
                    <div className={`mt-2 flex flex-wrap items-center gap-1 text-[11px] ${textSecondary}`}>
                      <Clock size={12} /> {formatDate(ticket.updated_at || ticket.created_at)}
                      {ticket.offline_pending && <span className="ml-auto text-amber-500">• {t.queued}</span>}
                    </div>
                    {isSuperAdmin && <p className={`mt-1 truncate text-[10px] ${textSecondary}`}>Business: {ticket.business_id}</p>}
                  </button>
                );
              })}
            </div>
          </aside>

          {/* CHAT PANEL */}
          <section className={`${mobileChatOpen ? "flex" : "hidden lg:flex"} h-full min-h-0 min-w-0 flex-col`}>
            {!selectedTicket ? (
              <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
                <div className={`mb-4 flex h-20 w-20 items-center justify-center rounded-3xl ${darkMode ? "bg-sky-500/10 shadow-[0_0_40px_-15px_rgba(14,165,233,.5)]" : "bg-sky-50"}`}><MessageCircle size={34} className="text-sky-500" /></div>
                <h3 className="text-base font-extrabold">{t.title}</h3>
                <p className={`mt-2 max-w-sm text-sm ${textSecondary}`}>{t.selectTicket}</p>
              </div>
            ) : (
              <>
                <div className={`shrink-0 flex flex-col gap-3 border-b p-3 sm:p-4 md:flex-row md:items-center md:justify-between ${darkMode ? "border-white/10 bg-white/[0.025]" : "border-blue-100/80 bg-white/30"}`}>
                  <div className="flex min-w-0 items-center gap-3">
                    <button type="button" onClick={() => { setMobileChatOpen(false); setSelectedTicket(null); }}
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl lg:hidden ${darkMode ? "bg-white/5" : "bg-blue-50"}`} aria-label="Back to tickets">
                      <ArrowLeft size={17} />
                    </button>
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-500/10 text-sky-500"><Headphones size={20} /></div>
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-extrabold">{selectedTicket.subject}</h3>
                      <p className={`mt-0.5 truncate text-xs ${textSecondary}`}>#{selectedTicket.id.slice(0, 8)} · {CATEGORY_LABELS[selectedTicket.category]}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pl-12 md:pl-0">
                    <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${statusStyles[selectedTicket.status]}`}>{STATUS_LABELS[selectedTicket.status]}</span>
                    {isSuperAdmin && (
                      <select value={selectedTicket.status} disabled={updatingStatus || !isOnline} onChange={(event) => updateTicketStatus(event.target.value as TicketStatus)}
                        className={`max-w-full rounded-lg border px-2 py-1.5 text-xs outline-none focus:border-sky-500 ${inputStyle}`}>
                        {Object.entries(STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                      </select>
                    )}
                  </div>
                </div>

                <div className={`shrink-0 flex flex-wrap gap-x-5 gap-y-2 border-b px-3 py-3 text-[11px] sm:px-4 sm:text-xs ${darkMode ? "border-white/10 bg-white/[0.015]" : "border-blue-100 bg-blue-50/35"}`}>
                  <span className={textSecondary}>{t.priority}: <strong className={priorityStyles[selectedTicket.priority]}>{PRIORITY_LABELS[selectedTicket.priority]}</strong></span>
                  <span className={textSecondary}>{t.created}: <strong className={textPrimary}>{formatDate(selectedTicket.created_at)}</strong></span>
                </div>

                <div className={`min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-3 sm:p-5 ${darkMode ? "bg-[#0D1525]/35" : "bg-blue-50/20"}`}>
                  {messagesLoading ? (
                    <div className="space-y-5 py-2" aria-label={t.loading} aria-busy="true">
                      {[0, 1, 2, 3].map((item) => (
                        <div key={item} className={`flex animate-pulse ${item % 2 === 0 ? "justify-start" : "justify-end"}`}>
                          <div className="w-[82%] max-w-[340px] space-y-2 sm:w-[70%]">
                            <div className={`h-2.5 w-24 rounded-md ${skeletonTone}`} />
                            <div className={`space-y-2 rounded-2xl p-4 ${darkMode ? "bg-white/[0.045]" : "bg-white/75"}`}>
                              <div className={`h-3 w-full rounded-md ${skeletonTone}`} />
                              <div className={`h-3 ${item % 2 === 0 ? "w-4/5" : "w-3/5"} rounded-md ${skeletonTone}`} />
                              {item % 2 === 1 && <div className={`h-3 w-2/5 rounded-md ${skeletonTone}`} />}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : messages.length === 0 ? (
                    <div className={`py-10 text-center text-sm ${textSecondary}`}>{t.noMessages}</div>
                  ) : messages.filter((message) => message.ticket_id === selectedTicket.id).map((message) => {
                    const isMine = message.sender_id === currentUserId;
                    const senderIsAdmin = isSuperAdmin && isMine;
                    return (
                      <div key={message.id} className={`flex support-enter ${isMine ? "justify-end" : "justify-start"}`}>
                        <div className="max-w-[92%] sm:max-w-[78%]">
                          <div className={`mb-1 flex items-center gap-1.5 text-[10px] sm:text-[11px] ${textSecondary} ${isMine ? "justify-end" : "justify-start"}`}>
                            {isMine ? (senderIsAdmin ? t.platform : t.school) : (isSuperAdmin ? t.school : t.platform)}
                            <span>·</span>{formatDate(message.created_at)}
                            {message.offline_pending && <span className="text-amber-500">· {t.queued}</span>}
                          </div>
                          <div className={`rounded-2xl px-3.5 py-3 text-sm leading-relaxed shadow-sm sm:px-4 ${isMine ? "rounded-br-md bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-sky-900/10" : `rounded-bl-md border ${darkMode ? "border-white/10 bg-[#182235]/90 text-slate-100" : "border-blue-100 bg-white/90 text-slate-800"}`}`}>
                            <p className="whitespace-pre-wrap break-words">{message.message}</p>
                          </div>
                          {isMine && <div className="mt-1 flex justify-end text-sky-500"><CheckCheck size={13} /></div>}
                        </div>
                      </div>
                    );
                  })}
                  {isOtherTyping && (
                    <div className="flex justify-start support-enter">
                      <div className={`rounded-2xl rounded-bl-md border px-4 py-3 ${darkMode ? "border-white/10 bg-[#182235]" : "border-blue-100 bg-white"}`}>
                        <div className="flex items-center gap-1.5">
                          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-sky-500 [animation-delay:-.25s]" />
                          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-sky-500 [animation-delay:-.12s]" />
                          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-sky-500" />
                          <span className={`ml-1 text-xs ${textSecondary}`}>{t.typing}</span>
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                <div className={`shrink-0 border-t p-3 sm:p-4 ${darkMode ? "border-white/10 bg-[#111827]/45" : "border-blue-100 bg-white/45"}`}>
                  {selectedTicket.status === "closed" || selectedTicket.status === "resolved" ? (
                    <div className={`rounded-xl p-3 text-center text-sm ${darkMode ? "bg-white/5 text-slate-400" : "bg-slate-100 text-slate-500"}`}>
                      <Check size={16} className="mr-1 inline" />
                      {isSomali ? "Codsigan waa la xiray ama waa la xalliyey." : "This ticket is resolved or closed."}
                    </div>
                  ) : (
                    <form onSubmit={sendMessage} className="flex items-end gap-2">
                      <textarea
                        value={newMessage}
                        onChange={(event) => {
                          setNewMessage(event.target.value);
                          if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
                          broadcastTyping(Boolean(event.target.value.trim()));
                          typingTimeoutRef.current = setTimeout(() => broadcastTyping(false), 1300);
                        }}
                        onBlur={() => broadcastTyping(false)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" && !event.shiftKey) {
                            event.preventDefault();
                            if (newMessage.trim() && !sending) {
                              void sendMessage(event as unknown as React.FormEvent);
                            }
                          }
                        }}
                        placeholder={t.reply}
                        rows={2}
                        maxLength={5000}
                        className={`max-h-36 min-h-[48px] min-w-0 flex-1 resize-y rounded-xl border px-3 py-3 text-sm outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/10 ${inputStyle}`}
                      />
                      <button type="submit" disabled={sending || !newMessage.trim()}
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-lg shadow-sky-500/20 transition hover:-translate-y-0.5 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
                        aria-label={t.send}>
                        {sending ? <Loader2 size={19} className="animate-spin" /> : <Send size={19} />}
                      </button>
                    </form>
                  )}
                  <p className={`mt-2 text-[10px] ${textSecondary}`}>
                    {isSomali
                      ? "Fariimaha waxaa lagu kaydiyaa qalabkaaga marka internetku go'an yahay, kadibna si toos ah ayaa loo diraa."
                      : "Messages are saved on this device while offline and automatically sent when connection returns."}
                  </p>
                </div>
              </>
            )}
          </section>
        </div>
      </div>

      {/* CREATE TICKET MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-[40] flex items-center justify-center overflow-y-auto bg-black/60 p-3 backdrop-blur-md sm:p-5"
          onMouseDown={(event) => { if (event.target === event.currentTarget) setShowCreateModal(false); }}>
          <div className={`support-enter my-auto w-full max-w-xl overflow-hidden rounded-2xl border shadow-2xl backdrop-blur-2xl sm:rounded-3xl ${glassPanel}`}>
            <div className={`flex items-center justify-between border-b p-4 sm:p-5 ${darkMode ? "border-white/10" : "border-blue-100"}`}>
              <div>
                <h2 className="text-lg font-extrabold">{t.newTicket}</h2>
                <p className={`mt-1 text-xs ${textSecondary}`}>{isSomali ? "Faahfaahi dhibaatada ama codsigaaga." : "Describe your issue or request."}</p>
              </div>
              <button type="button" onClick={() => setShowCreateModal(false)}
                className={`flex h-9 w-9 items-center justify-center rounded-xl ${darkMode ? "bg-white/5 hover:bg-white/10" : "bg-slate-100 hover:bg-slate-200"}`} aria-label="Close"><X size={18} /></button>
            </div>
            <form onSubmit={createTicket}>
              <div className="max-h-[70vh] space-y-4 overflow-y-auto p-4 sm:p-5">
                <div>
                  <label className="mb-1.5 block text-sm font-semibold">{t.subject}</label>
                  <input type="text" required maxLength={180} value={newSubject} onChange={(event) => setNewSubject(event.target.value)}
                    placeholder={isSomali ? "Tusaale: Dhibaatada gelitaanka" : "Example: Login issue"}
                    className={`w-full rounded-xl border px-3 py-3 text-sm outline-none focus:border-sky-500 ${inputStyle}`} />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-semibold">{t.category}</label>
                    <select value={newCategory} onChange={(event) => setNewCategory(event.target.value as TicketCategory)}
                      className={`w-full rounded-xl border px-3 py-3 text-sm outline-none focus:border-sky-500 ${inputStyle}`}>
                      {Object.entries(CATEGORY_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-semibold">{t.priority}</label>
                    <select value={newPriority} onChange={(event) => setNewPriority(event.target.value as TicketPriority)}
                      className={`w-full rounded-xl border px-3 py-3 text-sm outline-none focus:border-sky-500 ${inputStyle}`}>
                      {Object.entries(PRIORITY_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-semibold">{t.description}</label>
                  <textarea required rows={5} maxLength={5000} value={newMessage} onChange={(event) => setNewMessage(event.target.value)}
                    placeholder={isSomali ? "Halkan ku sharax dhibaatada ama caawimaadda aad u baahan tahay..." : "Explain the issue or help you need..."}
                    className={`w-full resize-y rounded-xl border px-3 py-3 text-sm outline-none focus:border-sky-500 ${inputStyle}`} />
                </div>
              </div>
              <div className={`flex flex-col-reverse gap-2 border-t p-4 sm:flex-row sm:justify-end sm:p-5 ${darkMode ? "border-white/10" : "border-blue-100"}`}>
                <button type="button" onClick={() => setShowCreateModal(false)}
                  className={`w-full rounded-xl border px-4 py-2.5 text-sm font-semibold sm:w-auto ${darkMode ? "border-white/10 hover:bg-white/5" : "border-slate-200 hover:bg-slate-50"}`}>{t.cancel}</button>
                <button type="submit" disabled={creating}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-sky-500/20 disabled:opacity-50 sm:w-auto">
                  {creating ? <Loader2 size={17} className="animate-spin" /> : <Plus size={17} />}
                  {creating ? t.loading : t.create}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

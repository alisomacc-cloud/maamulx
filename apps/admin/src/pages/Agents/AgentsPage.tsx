
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  Users,
  UserRound,
  Search,
  RefreshCw,
  Plus,
  Edit3,
  Trash2,
  ShieldCheck,
  KeyRound,
  Lock,
  Phone,
  Mail,
  Copy,
  Check,
  X,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  CheckCircle2,
  UserCheck,
  UserX,
  Power,
  LayoutList,
  Settings,
  QrCode,
  MessageSquare,
  Send,
} from "lucide-react";

import { supabase } from "../../lib/supabase";
import { useApp } from "../../contexts/appContext";

type Agent = {
  id: number;
  full_name: string;
  username: string | null;
  referral_code: string;
  email: string | null;
  phone: string | null;
  is_active: boolean;
  user_id: string | null;
  must_change_password: boolean;
  created_at: string;
};

type PageTab = "agents" | "login";

type AgentForm = {
  full_name: string;
  username: string;
  email: string;
  phone: string;
  is_active: boolean;
};

type Credentials = {
  agentName: string;
  phone: string | null;
  email: string | null;
  referralCode?: string | null;
  username: string;
  password: string;
  title: string;
  description: string;
  mode: "create" | "reset";
};

type WaDispatchItem = {
  id: string;
  agentName: string;
  phone: string;
  message: string;
  status: "queued" | "dispatched" | "failed" | "no_phone";
  error?: string;
};

const WA_BRIDGE_URL =
  import.meta.env.VITE_WHATSAPP_BRIDGE_URL || "http://localhost:4000";

const CUSTOMER_REGISTRATION_URL = "https://maamulx.vercel.app/";
const AGENT_PORTAL_URL = "https://maamulx-platform.vercel.app/";

const initialForm: AgentForm = {
  full_name: "",
  username: "",
  email: "",
  phone: "",
  is_active: true,
};

const usernameRegex = /^[a-z0-9._-]{3,30}$/;

function normalizeWaPhone(raw?: string | null) {
  if (!raw) return "";

  let digits = String(raw).replace(/\D/g, "");

  if (digits.startsWith("0") && digits.length === 10) {
    digits = `251${digits.slice(1)}`;
  }

  return digits;
}

async function getFunctionError(error: any, data: any) {
  if (data?.error) return data.error;

  const context = error?.context;

  if (context && typeof context.json === "function") {
    try {
      const body = await context.json();
      return body?.error || body?.message || error.message;
    } catch {
      // ignore
    }
  }

  return error?.message || "Something went wrong. Please try again.";
}

function formatDate(value?: string) {
  if (!value) return "—";

  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function AgentsPage() {
  const { darkMode, user } = useApp() as any;
  const dark = Boolean(darkMode);

  const [activeTab, setActiveTab] = useState<PageTab>("agents");
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [pageError, setPageError] = useState("");
  const [pageSuccess, setPageSuccess] = useState("");

  // Create / Edit modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAgent, setEditingAgent] = useState<Agent | null>(null);
  const [form, setForm] = useState<AgentForm>(initialForm);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState("");

  // Credentials modal
  const [credentials, setCredentials] = useState<Credentials | null>(null);
  const [credentialsOpen, setCredentialsOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [copied, setCopied] = useState("");
  const [autoSendWa, setAutoSendWa] = useState(true);
  const [sendingWa, setSendingWa] = useState(false);

  // Delete modal
  const [deleteAgent, setDeleteAgent] = useState<Agent | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  // Reset password
  const [resettingAgentId, setResettingAgentId] = useState<number | null>(
    null
  );

  // WhatsApp Bridge Setup & Drawer
  const schoolKey = user?.school_id || "platform_agents";

  const [waSetupOpen, setWaSetupOpen] = useState(false);
  const [waSetupMode, setWaSetupMode] = useState<"qr" | "phone">("qr");
  const [waQrDataUrl, setWaQrDataUrl] = useState("");
  const [waPairingCode, setWaPairingCode] = useState("");
  const [waLoadingSession, setWaLoadingSession] = useState(false);
  const [waStatusError, setWaStatusError] = useState("");

  const [waPhoneInput, setWaPhoneInput] = useState(() => {
    try {
      return localStorage.getItem("maamulx_agent_wa_phone") || "";
    } catch {
      return "";
    }
  });

  const [waConnected, setWaConnected] = useState<boolean>(() => {
    try {
      return (
        localStorage.getItem("maamulx_agent_wa_connected") === "true"
      );
    } catch {
      return false;
    }
  });

  const [waDrawerOpen, setWaDrawerOpen] = useState(false);
  const [waQueue, setWaQueue] = useState<WaDispatchItem[]>([]);

  const cardClass = dark
    ? "border-white/10 bg-[#111827]/90 text-white"
    : "border-slate-200 bg-white text-slate-800";

  const mutedClass = dark ? "text-slate-400" : "text-slate-500";

  const inputClass = `w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 ${
    dark
      ? "border-white/10 bg-[#0B1120] text-white placeholder:text-slate-500"
      : "border-slate-200 bg-white text-slate-800 placeholder:text-slate-400"
  }`;

  const softButtonClass = dark
    ? "border-white/10 bg-white/5 text-slate-200 hover:bg-white/10"
    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50";

  // ============================================================
  // LOAD AGENTS
  // ============================================================

  const loadAgents = useCallback(async () => {
    setLoading(true);
    setPageError("");

    const { data, error } = await supabase
      .from("platform_agents")
      .select(
        "id,full_name,username,referral_code,email,phone,is_active,user_id,must_change_password,created_at"
      )
      .order("created_at", { ascending: false });

    if (error) {
      setPageError(error.message);
    } else {
      setAgents((data || []) as Agent[]);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    loadAgents();
  }, [loadAgents]);

  // ============================================================
  // WHATSAPP STATUS POLLING
  // ============================================================

  useEffect(() => {
    if (!waSetupOpen) return;

    let active = true;

    const poll = async () => {
      try {
        setWaLoadingSession(true);
        setWaStatusError("");

        const res = await fetch(
          `${WA_BRIDGE_URL}/api/whatsapp/status?schoolId=${encodeURIComponent(
            schoolKey
          )}`
        );

        const data = await res.json();

        if (!active) return;

        if (data.connected) {
          setWaConnected(true);
          setWaQrDataUrl("");
          setWaPairingCode("");

          try {
            localStorage.setItem(
              "maamulx_agent_wa_connected",
              "true"
            );
          } catch {
            // ignore
          }
        } else {
          setWaConnected(false);

          if (data.qr) {
            setWaQrDataUrl(data.qr);
          }
        }
      } catch {
        if (active) {
          setWaStatusError(
            "WhatsApp Bridge server-ka lama helin. Hubi in service-ku shidan yahay."
          );
        }
      } finally {
        if (active) {
          setWaLoadingSession(false);
        }
      }
    };

    poll();

    const timer = window.setInterval(poll, 4000);

    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [waSetupOpen, schoolKey]);

  // ============================================================
  // WHATSAPP PAIRING CODE
  // ============================================================

  const handleRequestPairingCode = async () => {
    const cleanPhone = normalizeWaPhone(waPhoneInput);

    if (!cleanPhone) {
      setWaStatusError(
        "Fadlan geli lambarka WhatsApp-ka (tusaale: 251915000000)."
      );
      return;
    }

    try {
      setWaLoadingSession(true);
      setWaStatusError("");

      try {
        localStorage.setItem(
          "maamulx_agent_wa_phone",
          waPhoneInput
        );
      } catch {
        // ignore
      }

      const res = await fetch(
        `${WA_BRIDGE_URL}/api/whatsapp/pair-phone`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            schoolId: schoolKey,
            phone: cleanPhone,
          }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.error || "Failed to generate pairing code"
        );
      }

      setWaPairingCode(data.pairingCode || "");
    } catch (err: any) {
      setWaStatusError(err.message || "Khalad ayaa dhacay.");
    } finally {
      setWaLoadingSession(false);
    }
  };

  // ============================================================
  // DISCONNECT WHATSAPP
  // ============================================================

  const handleDisconnectWhatsapp = async () => {
    try {
      await fetch(`${WA_BRIDGE_URL}/api/whatsapp/logout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          schoolId: schoolKey,
        }),
      });
    } catch {
      // ignore
    }

    setWaConnected(false);
    setWaQrDataUrl("");
    setWaPairingCode("");

    try {
      localStorage.removeItem("maamulx_agent_wa_connected");
    } catch {
      // ignore
    }
  };

  // ============================================================
  // WHATSAPP CREDENTIAL MESSAGE
  // ============================================================

  const buildCredentialsMessage = (creds: Credentials) => {
    const loginLine = creds.email
      ? `Email / Login: *${creds.email}*\nUsername: *${creds.username}*`
      : `Username: *${creds.username}*`;

    const referralLine = creds.referralCode
      ? `*Referral Code:* ${creds.referralCode}`
      : "*Referral Code:* Lama helin. Fadlan la xiriir maamulka.";

    const actionLabel =
      creds.mode === "reset"
        ? "Password-kaaga Agent Portal-ka waa la reset gareeyay."
        : "Hambalyo! Akoonkaaga MaamulX Agent si guul leh ayaa loo sameeyay.";

    return [
      `Asc *${creds.agentName}*,`,
      ``,
      `🎉 ${actionLabel}`,
      ``,
      `━━━━━━━━━━━━━━━━━━`,
      `🔐 *XOGTA AKOONKAAGA*`,
      `━━━━━━━━━━━━━━━━━━`,
      loginLine,
      `Password: *${creds.password}*`,
      ``,
      `━━━━━━━━━━━━━━━━━━`,
      `🎯 *REFERRAL CODE-KAAGA*`,
      `━━━━━━━━━━━━━━━━━━`,
      referralLine,
      ``,
      `📌 Referral Code-kan isticmaal markaad macaamiil cusub u diiwaangelinayso MaamulX.`,
      ``,
      `━━━━━━━━━━━━━━━━━━`,
      `🔗 *LINKIYADA MUHIIMKA AH*`,
      `━━━━━━━━━━━━━━━━━━`,
      ``,
      `🌐 *Customer Registration:*`,
      CUSTOMER_REGISTRATION_URL,
      ``,
      `💼 *Agent Portal – Login:*`,
      AGENT_PORTAL_URL,
      ``,
      `━━━━━━━━━━━━━━━━━━`,
      `⚠️ *AMNIGA AKOONKA*`,
      `1. Marka ugu horreysa ee aad gasho, beddel password-ka ku-meel-gaarka ah.`,
      `2. Ha la wadaagin password-kaaga qof kale.`,
      `3. Referral Code-kaaga si sax ah ugu isticmaal diiwaangelinta macaamiisha.`,
      ``,
      `Waxaan kuu rajaynaynaa guul iyo wada-shaqayn miro-dhal ah!`,
      ``,
      `*MaamulX Team*`,
      `Powered by Softvance`,
    ].join("\n");
  };

  // ============================================================
  // SEND AGENT CREDENTIALS THROUGH WHATSAPP
  // ============================================================

  const dispatchAgentCredentialsWhatsApp = async (
    creds: Credentials
  ) => {
    const phone = normalizeWaPhone(creds.phone);
    const message = buildCredentialsMessage(creds);
    const itemId = `${Date.now()}-${creds.username}`;

    const initialItem: WaDispatchItem = {
      id: itemId,
      agentName: creds.agentName,
      phone,
      message,
      status: phone ? "queued" : "no_phone",
    };

    setWaQueue((prev) => [initialItem, ...prev]);
    setWaDrawerOpen(true);

    if (!phone) return;

    setSendingWa(true);

    try {
      const res = await fetch(
        `${WA_BRIDGE_URL}/api/whatsapp/send-bulk`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            schoolId: schoolKey,
            messages: [
              {
                phone,
                text: message,
              },
            ],
          }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.error || "WhatsApp dispatch failed"
        );
      }

      const first = data.results?.[0];

      setWaQueue((prev) =>
        prev.map((row) =>
          row.id === itemId
            ? {
                ...row,
                status: first?.sent
                  ? "dispatched"
                  : "failed",
                error: first?.sent
                  ? undefined
                  : first?.error || "Could not send",
              }
            : row
        )
      );

      if (first?.sent) {
        setPageSuccess(
          `Credentials-kii ${creds.agentName} WhatsApp ayaa loo diray.`
        );
      }
    } catch (err: any) {
      setWaQueue((prev) =>
        prev.map((row) =>
          row.id === itemId
            ? {
                ...row,
                status: "failed",
                error: err?.message || "Bridge error",
              }
            : row
        )
      );

      setPageError(
        err?.message ||
          "WhatsApp dirista ayaa fashilantay. Hubi Setup WhatsApp."
      );
    } finally {
      setSendingWa(false);
    }
  };

  // ============================================================
  // STATISTICS
  // ============================================================

  const activeCount = agents.filter((a) => a.is_active).length;
  const inactiveCount = agents.length - activeCount;
  const linkedCount = agents.filter((a) => Boolean(a.user_id)).length;

  const pendingPasswordCount = agents.filter(
    (a) => a.user_id && a.must_change_password
  ).length;

  const filteredAgents = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return agents;

    return agents.filter((a) =>
      [
        a.full_name,
        a.username,
        a.referral_code,
        a.email,
        a.phone,
      ]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(term))
    );
  }, [agents, search]);

  const linkedAgents = filteredAgents.filter((a) => a.user_id);

  // ============================================================
  // FORM HELPERS
  // ============================================================

  const updateForm = (
    key: keyof AgentForm,
    value: string | boolean
  ) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const copyText = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);

      setCopied(label);

      window.setTimeout(() => setCopied(""), 1800);
    } catch {
      setModalError(
        "Unable to copy. Please copy the value manually."
      );
    }
  };

  // ============================================================
  // OPEN CREATE MODAL
  // ============================================================

  const openCreateModal = () => {
    setEditingAgent(null);
    setForm(initialForm);
    setModalError("");
    setModalOpen(true);
  };

  // ============================================================
  // OPEN EDIT MODAL
  // ============================================================

  const openEditModal = (agent: Agent) => {
    setEditingAgent(agent);

    setForm({
      full_name: agent.full_name || "",
      username: agent.username || "",
      email: agent.email || "",
      phone: agent.phone || "",
      is_active: agent.is_active,
    });

    setModalError("");
    setModalOpen(true);
  };

  const closeAgentModal = () => {
    if (saving) return;

    setModalOpen(false);
    setEditingAgent(null);
    setModalError("");
  };

  // ============================================================
  // CREDENTIALS MODAL
  // ============================================================

  const openCredentialsModal = async (value: Credentials) => {
    setCredentials(value);
    setShowPassword(false);
    setCopied("");
    setCredentialsOpen(true);

    if (autoSendWa) {
      await dispatchAgentCredentialsWhatsApp(value);
    }
  };

  const closeCredentialsModal = () => {
    setCredentialsOpen(false);
    setCredentials(null);
    setShowPassword(false);
    setCopied("");
  };

  // ============================================================
  // CREATE / UPDATE AGENT
  // ============================================================

  const saveAgent = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setModalError("");
    setPageSuccess("");

    const fullName = form.full_name.trim();
    const username = form.username.trim().toLowerCase();
    const email = form.email.trim().toLowerCase() || null;
    const phone = form.phone.trim() || null;

    if (!fullName) {
      return setModalError("Agent full name is required.");
    }

    if (!username) {
      return setModalError("Username is required.");
    }

    if (!usernameRegex.test(username)) {
      return setModalError(
        "Invalid username format. Use 3–30 lowercase letters, numbers, dots, underscores or hyphens."
      );
    }

    setSaving(true);

    try {
      const action = editingAgent ? "update" : "create";

      const body: Record<string, any> = {
        action,
        full_name: fullName,
        username,
        email,
        phone,
        is_active: form.is_active,
      };

      if (editingAgent) {
        body.agent_id = editingAgent.id;
      }

      const { data, error } =
        await supabase.functions.invoke("create-agent", {
          body,
        });

      if (error || !data?.success) {
        throw new Error(
          await getFunctionError(error, data)
        );
      }

      const wasEditing = Boolean(editingAgent);

      setModalOpen(false);
      setEditingAgent(null);

      await loadAgents();

      if (data.default_password) {
        await openCredentialsModal({
          agentName: fullName,
          phone,
          email: data.email || email,

          // Referral code returned by Edge Function.
          referralCode:
            data.referral_code ||
            editingAgent?.referral_code ||
            null,

          username: data.username || username,
          password: data.default_password,

          title: wasEditing
            ? "Login Account Created"
            : "Agent Created Successfully",

          description: wasEditing
            ? "The Agent profile was updated and a login account was created."
            : "Your new Agent has been created. Credentials can also be sent via WhatsApp.",

          mode: "create",
        });
      } else {
        setPageSuccess(
          wasEditing
            ? "Agent updated successfully."
            : "Agent created successfully."
        );
      }
    } catch (err: any) {
      setModalError(
        err.message || "Could not save Agent."
      );
    } finally {
      setSaving(false);
    }
  };

  // ============================================================
  // RESET AGENT PASSWORD
  // ============================================================

  const resetAgentPassword = async (agent: Agent) => {
    if (!agent.user_id) {
      setPageError(
        "This Agent has no login account. Edit the Agent and create a login first."
      );
      return;
    }

    if (
      !window.confirm(
        `Reset the login password for ${agent.full_name}?`
      )
    ) {
      return;
    }

    setPageError("");
    setPageSuccess("");
    setResettingAgentId(agent.id);

    try {
      const { data, error } =
        await supabase.functions.invoke("create-agent", {
          body: {
            action: "reset_password",
            agent_id: agent.id,
          },
        });

      if (error || !data?.success) {
        throw new Error(
          await getFunctionError(error, data)
        );
      }

      await loadAgents();

      await openCredentialsModal({
        agentName: agent.full_name,
        phone: agent.phone,
        email: data.email || agent.email,

        // Preserve the agent's existing referral code.
        referralCode: agent.referral_code,

        username: data.username || agent.username || "",
        password: data.temporary_password,

        title: "Password Reset Successfully",

        description:
          "A new temporary password has been generated. Share it securely with the Agent.",

        mode: "reset",
      });
    } catch (err: any) {
      setPageError(
        err.message || "Password reset failed."
      );
    } finally {
      setResettingAgentId(null);
    }
  };

  // ============================================================
  // DELETE AGENT
  // ============================================================

  const confirmDelete = async () => {
    if (!deleteAgent) return;

    setDeleting(true);
    setDeleteError("");

    try {
      const { data, error } =
        await supabase.functions.invoke("create-agent", {
          body: {
            action: "delete",
            agent_id: deleteAgent.id,
          },
        });

      if (error || !data?.success) {
        throw new Error(
          await getFunctionError(error, data)
        );
      }

      setDeleteAgent(null);

      setPageSuccess(
        `${deleteAgent.full_name} was deleted successfully.`
      );

      await loadAgents();
    } catch (err: any) {
      setDeleteError(
        err.message || "Could not delete Agent."
      );
    } finally {
      setDeleting(false);
    }
  };

  // ============================================================
  // STATUS COMPONENTS
  // ============================================================

  const Status = ({ active }: { active: boolean }) => (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
        active
          ? "bg-emerald-600/10 text-emerald-500"
          : "bg-slate-500/10 text-slate-400"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          active ? "bg-emerald-500" : "bg-slate-400"
        }`}
      />

      {active ? "Active" : "Inactive"}
    </span>
  );

  const LoginStatus = ({ agent }: { agent: Agent }) => (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
        agent.user_id
          ? "bg-emerald-600/10 text-emerald-500"
          : "bg-amber-500/10 text-amber-500"
      }`}
    >
      {agent.user_id ? (
        <ShieldCheck size={13} />
      ) : (
        <AlertCircle size={13} />
      )}

      {agent.user_id ? "Linked" : "Not linked"}
    </span>
  );

  const AgentActions = ({ agent }: { agent: Agent }) => (
    <div className="flex justify-end gap-2">
      <button
        type="button"
        onClick={() => openEditModal(agent)}
        title="Edit Agent"
        className="rounded-lg bg-emerald-600 p-2.5 text-white transition hover:bg-emerald-700"
      >
        <Edit3 size={16} />
      </button>

      <button
        type="button"
        onClick={() => {
          setDeleteAgent(agent);
          setDeleteError("");
        }}
        title="Delete Agent"
        className="rounded-lg bg-red-600 p-2.5 text-white transition hover:bg-red-700"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );

  // ============================================================
  // PAGE UI
  // ============================================================

  return (
    <div
      className={`relative min-h-screen overflow-hidden p-3 sm:p-5 lg:p-7 ${
        dark ? "bg-[#0B1120]" : "bg-[#F8FAFC]"
      }`}
    >
 {/* Background Ambient Layers */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {darkMode && (
          <>
            <div
              className="absolute rounded-full filter blur-[24px] animate-pulse"
              style={{
                bottom: "-720px",
                left: "-150px",
                width: "750px",
                height: "750px",
                background:
                  "radial-gradient(circle at 50% 50%, rgba(209, 250, 229, 1) 0%, rgba(16, 185, 129, 0.95) 25%, rgba(5, 150, 105, 0.5) 50%, rgba(11, 17, 32, 0) 75%)",
                boxShadow:
                  "inset -15px 15px 50px rgba(255, 255, 255, 0.8), 0 0 80px rgba(16, 185, 129, 0.6)",
              }}
            />

            <div
              className="absolute top-[20%] right-[-100px] w-[400px] h-[400px] rounded-full filter blur-[40px] opacity-40"
              style={{
                background:
                  "radial-gradient(circle, rgba(16, 185, 129, 0.8) 0%, rgba(139, 92, 246, 0.2) 60%, transparent 100%)",
                boxShadow: "0 0 100px rgba(16, 185, 129, 0.4)",
              }}
            />
          </>
        )}

        {!darkMode && (
          <>
            <div className="absolute top-[15%] -left-[100px] w-[260px] h-[260px] rounded-full bg-[#D1FAE5] opacity-80 blur-[4px] shadow-[0_0_30px_rgba(16,185,129,0.2)]" />
            <div className="absolute top-[18%] -right-[80px] w-[220px] h-[220px] rounded-full bg-[#D1FAE5] opacity-80 blur-[4px] shadow-[0_0_30px_rgba(16,185,129,0.2)]" />
          </>
        )}

        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(ellipse 900px 300px at 10% 85%, rgba(16, 185, 129, ${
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
          className="w-full h-full"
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
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.2" />
              <stop offset="35%" stopColor="#34D399" stopOpacity="1" />
              <stop offset="70%" stopColor="#10B981" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#059669" stopOpacity="0.2" />
            </linearGradient>

            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur
                stdDeviation={darkMode ? "6" : "2"}
                result="blur"
              />
              <feComposite
                in="SourceGraphic"
                in2="blur"
                operator="over"
              />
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
      <div className="relative z-10 mx-auto max-w-[1600px] space-y-6">
        {/* HEADER */}

        <div
          className={`flex flex-col justify-between gap-4 rounded-2xl border p-5 shadow-xl sm:flex-row sm:items-center ${cardClass}`}
        >
          <div>
            <div className="mb-2 flex items-center gap-2 text-emerald-600">
              <Users size={19} />

              <span className="text-xs font-bold uppercase tracking-[0.18em]">
                Platform Management
              </span>
            </div>

            <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
              Agents Management
            </h1>

            <p className={`mt-1 text-sm ${mutedClass}`}>
              Manage Agents, referral profiles, login accounts and WhatsApp credential dispatch.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setWaSetupOpen(true)}
              className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                waConnected
                  ? "border-emerald-500/40 bg-emerald-600/15 text-emerald-400 hover:bg-emerald-600/25"
                  : softButtonClass
              }`}
            >
              <Settings size={16} />

              Setup WhatsApp

              <span
                className={`h-2 w-2 rounded-full ${
                  waConnected
                    ? "bg-emerald-400 animate-pulse"
                    : "bg-slate-500"
                }`}
              />
            </button>

            {waQueue.length > 0 && (
              <button
                type="button"
                onClick={() => setWaDrawerOpen(true)}
                className="flex items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-600/15 px-4 py-3 text-sm font-bold text-emerald-400 transition hover:bg-emerald-600/25"
              >
                <MessageSquare size={16} />
                WhatsApp ({waQueue.length})
              </button>
            )}

            <button
              type="button"
              onClick={loadAgents}
              disabled={loading}
              className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ${softButtonClass}`}
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />

              Refresh
            </button>

            <button
              type="button"
              onClick={openCreateModal}
              className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700"
            >
              <Plus size={18} />
              Add Agent
            </button>
          </div>
        </div>

        {/* NOTIFICATIONS */}

        {pageError && (
          <div className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-500">
            <AlertCircle
              size={18}
              className="mt-0.5 shrink-0"
            />

            <p className="flex-1">{pageError}</p>

            <button
              type="button"
              onClick={() => setPageError("")}
            >
              <X size={16} />
            </button>
          </div>
        )}

        {pageSuccess && (
          <div className="flex items-start gap-3 rounded-xl border border-emerald-600/20 bg-emerald-600/10 p-4 text-sm text-emerald-600">
            <CheckCircle2
              size={18}
              className="mt-0.5 shrink-0"
            />

            <p className="flex-1">{pageSuccess}</p>

            <button
              type="button"
              onClick={() => setPageSuccess("")}
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* STATISTICS */}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: "Total Agents",
              value: agents.length,
              icon: Users,
            },
            {
              label: "Active Agents",
              value: activeCount,
              icon: UserCheck,
            },
            {
              label: "Inactive Agents",
              value: inactiveCount,
              icon: UserX,
            },
            {
              label: "Login Accounts",
              value: linkedCount,
              icon: ShieldCheck,
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className={`rounded-2xl border p-5 shadow-lg ${cardClass}`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className={`text-sm font-medium ${mutedClass}`}>
                      {item.label}
                    </p>

                    <p className="mt-2 text-3xl font-black tabular-nums">
                      {item.value}
                    </p>
                  </div>

                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-600/10 text-emerald-600">
                    <Icon size={23} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* TABS */}

        <div
          className={`flex flex-wrap items-center gap-2 rounded-2xl border p-2 ${cardClass}`}
        >
          <button
            type="button"
            onClick={() => {
              setActiveTab("agents");
              setSearch("");
            }}
            className={`flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition ${
              activeTab === "agents"
                ? "bg-emerald-600 text-white shadow-lg shadow-emerald-600/20"
                : `${mutedClass} hover:bg-emerald-600/10 hover:text-emerald-600`
            }`}
          >
            <LayoutList size={17} />

            Agents Info

            <span className="rounded-full bg-black/15 px-2 py-0.5 text-xs">
              {agents.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("login");
              setSearch("");
            }}
            className={`flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition ${
              activeTab === "login"
                ? "bg-emerald-600 text-white shadow-lg shadow-emerald-600/20"
                : `${mutedClass} hover:bg-emerald-600/10 hover:text-emerald-600`
            }`}
          >
            <Lock size={17} />

            Login Accounts

            <span className="rounded-full bg-black/15 px-2 py-0.5 text-xs">
              {linkedCount}
            </span>
          </button>
        </div>

        {/* AGENTS INFO TAB */}

        {activeTab === "agents" && (
          <div
            className={`overflow-hidden rounded-2xl border shadow-xl ${cardClass}`}
          >
            <div className="flex flex-col justify-between gap-4 border-b border-inherit p-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-bold">
                  Agents Information
                </h2>

                <p className={`mt-1 text-xs ${mutedClass}`}>
                  Agent profiles, contact details and referral codes.
                </p>
              </div>

              <div className="relative w-full sm:max-w-sm">
                <Search
                  size={17}
                  className={`absolute left-3 top-1/2 -translate-y-1/2 ${mutedClass}`}
                />

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search agents..."
                  className={`${inputClass} pl-10`}
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px] text-left text-sm">
                <thead
                  className={
                    dark
                      ? "bg-white/[0.035] text-slate-400"
                      : "bg-slate-50 text-slate-500"
                  }
                >
                  <tr>
                    <th className="px-5 py-4 font-semibold">
                      Agent
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Username
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Referral Code
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Contact
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Login
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Status
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Created
                    </th>

                    <th className="px-5 py-4 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-inherit">
                  {loading ? (
                    <tr>
                      <td
                        colSpan={8}
                        className="px-5 py-16 text-center"
                      >
                        <Loader2
                          className="mx-auto animate-spin text-emerald-600"
                          size={28}
                        />

                        <p className={`mt-3 text-sm ${mutedClass}`}>
                          Loading agents...
                        </p>
                      </td>
                    </tr>
                  ) : filteredAgents.length === 0 ? (
                    <tr>
                      <td
                        colSpan={8}
                        className="px-5 py-16 text-center"
                      >
                        <Users
                          size={34}
                          className={`mx-auto ${mutedClass}`}
                        />

                        <p className="mt-3 font-semibold">
                          No agents found
                        </p>
                      </td>
                    </tr>
                  ) : (
                    filteredAgents.map((agent) => (
                      <tr
                        key={agent.id}
                        className={`transition ${
                          dark
                            ? "hover:bg-white/[0.025]"
                            : "hover:bg-slate-50"
                        }`}
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 font-bold text-white">
                              {agent.full_name
                                ?.charAt(0)
                                ?.toUpperCase() || "A"}
                            </div>

                            <div>
                              <p className="font-bold">
                                {agent.full_name}
                              </p>

                              <p
                                className={`mt-0.5 text-xs ${mutedClass}`}
                              >
                                Agent #{agent.id}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4 font-medium">
                          {agent.username || "—"}
                        </td>

                        <td className="px-5 py-4">
                          <span className="rounded-lg bg-emerald-600/10 px-3 py-1.5 font-mono text-xs font-bold text-emerald-600">
                            {agent.referral_code}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <div className="space-y-1">
                            <p className="flex items-center gap-2 text-xs">
                              <Phone
                                size={13}
                                className={mutedClass}
                              />

                              {agent.phone || "No phone"}
                            </p>

                            <p className="flex items-center gap-2 text-xs">
                              <Mail
                                size={13}
                                className={mutedClass}
                              />

                              {agent.email || "No email"}
                            </p>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <LoginStatus agent={agent} />
                        </td>

                        <td className="px-5 py-4">
                          <Status active={agent.is_active} />
                        </td>

                        <td
                          className={`px-5 py-4 text-xs ${mutedClass}`}
                        >
                          {formatDate(agent.created_at)}
                        </td>

                        <td className="px-5 py-4">
                          <AgentActions agent={agent} />
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* LOGIN ACCOUNTS TAB */}

        {activeTab === "login" && (
          <div
            className={`overflow-hidden rounded-2xl border shadow-xl ${cardClass}`}
          >
            <div className="flex flex-col justify-between gap-4 border-b border-inherit p-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-bold">
                  Agent Login Accounts
                </h2>

                <p className={`mt-1 text-xs ${mutedClass}`}>
                  Manage usernames, account status and password resets.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <span className="rounded-xl bg-emerald-600/10 px-3 py-2 text-xs font-bold text-emerald-600">
                  {linkedCount} linked accounts
                </span>

                <span className="rounded-xl bg-amber-500/10 px-3 py-2 text-xs font-bold text-amber-500">
                  {pendingPasswordCount} password changes pending
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead
                  className={
                    dark
                      ? "bg-white/[0.035] text-slate-400"
                      : "bg-slate-50 text-slate-500"
                  }
                >
                  <tr>
                    <th className="px-5 py-4 font-semibold">
                      Agent
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Username
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Account
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Password Status
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Agent Status
                    </th>

                    <th className="px-5 py-4 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-inherit">
                  {loading ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-5 py-16 text-center"
                      >
                        <Loader2
                          size={28}
                          className="mx-auto animate-spin text-emerald-600"
                        />
                      </td>
                    </tr>
                  ) : linkedAgents.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-5 py-16 text-center"
                      >
                        <Lock
                          size={34}
                          className={`mx-auto ${mutedClass}`}
                        />

                        <p className="mt-3 font-semibold">
                          No login accounts found
                        </p>
                      </td>
                    </tr>
                  ) : (
                    linkedAgents.map((agent) => (
                      <tr
                        key={agent.id}
                        className={`transition ${
                          dark
                            ? "hover:bg-white/[0.025]"
                            : "hover:bg-slate-50"
                        }`}
                      >
                        <td className="px-5 py-4 font-bold">
                          {agent.full_name}
                        </td>

                        <td className="px-5 py-4 font-semibold">
                          {agent.username || "—"}
                        </td>

                        <td className="px-5 py-4 text-xs font-semibold text-emerald-600">
                          Auth linked
                        </td>

                        <td className="px-5 py-4">
                          {agent.must_change_password ? (
                            <span className="rounded-full bg-amber-500/10 px-3 py-1 text-xs font-bold text-amber-500">
                              Change required
                            </span>
                          ) : (
                            <span className="rounded-full bg-emerald-600/10 px-3 py-1 text-xs font-bold text-emerald-600">
                              Updated
                            </span>
                          )}
                        </td>

                        <td className="px-5 py-4">
                          <Status active={agent.is_active} />
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                resetAgentPassword(agent)
                              }
                              disabled={
                                resettingAgentId === agent.id
                              }
                              className="flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                            >
                              {resettingAgentId === agent.id ? (
                                <Loader2
                                  size={15}
                                  className="animate-spin"
                                />
                              ) : (
                                <KeyRound size={15} />
                              )}

                              Reset Password
                            </button>

                            <button
                              type="button"
                              onClick={() => openEditModal(agent)}
                              className="rounded-lg bg-emerald-600 p-2.5 text-white transition hover:bg-emerald-700"
                            >
                              <Edit3 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* ========================================================
          CREATE / EDIT MODAL
      ======================================================== */}

      {modalOpen && (
        <div className="fixed inset-0 z-[9999] flex items-start justify-center overflow-y-auto bg-black/75 px-3 pb-8 pt-8 backdrop-blur-sm sm:pt-16">
          <div
            className={`my-auto w-full max-w-xl overflow-hidden rounded-2xl border shadow-2xl ${cardClass}`}
          >
            <div className="flex items-center justify-between border-b border-inherit bg-emerald-600/5 p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-white">
                  {editingAgent ? (
                    <Edit3 size={20} />
                  ) : (
                    <UserRound size={20} />
                  )}
                </div>

                <div>
                  <h2 className="text-lg font-black">
                    {editingAgent ? "Edit Agent" : "Create Agent"}
                  </h2>

                  <p className={`text-xs ${mutedClass}`}>
                    Agent information and login configuration.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeAgentModal}
                disabled={saving}
                className="rounded-xl p-2"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={saveAgent}>
              <div className="max-h-[65vh] space-y-4 overflow-y-auto p-5">
                {modalError && (
                  <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-500">
                    {modalError}
                  </div>
                )}

                <div>
                  <label className="mb-1.5 block text-sm font-semibold">
                    Full Name *
                  </label>

                  <input
                    value={form.full_name}
                    onChange={(e) =>
                      updateForm("full_name", e.target.value)
                    }
                    placeholder="Enter Agent full name"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold">
                    Phone Number (WhatsApp)
                  </label>

                  <input
                    value={form.phone}
                    onChange={(e) =>
                      updateForm("phone", e.target.value)
                    }
                    placeholder="+2519..."
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold">
                    Email Address
                  </label>

                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) =>
                      updateForm("email", e.target.value)
                    }
                    placeholder="agent@example.com"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold">
                    Username *
                  </label>

                  <input
                    value={form.username}
                    onChange={(e) =>
                      updateForm(
                        "username",
                        e.target.value.toLowerCase()
                      )
                    }
                    placeholder="e.g. ahmed.agent"
                    className={inputClass}
                    required
                  />
                </div>

                <label className="flex cursor-pointer items-center gap-2.5 text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={autoSendWa}
                    onChange={(e) =>
                      setAutoSendWa(e.target.checked)
                    }
                    className="h-4 w-4 accent-emerald-600"
                  />

                  Auto-send credentials via WhatsApp after create / reset
                </label>

                <div className="flex items-center justify-between rounded-xl border border-inherit p-4">
                  <div className="flex items-center gap-3">
                    <Power
                      size={18}
                      className={
                        form.is_active
                          ? "text-emerald-600"
                          : "text-slate-400"
                      }
                    />

                    <div>
                      <p className="text-sm font-bold">
                        Agent Status
                      </p>

                      <p className={`text-xs ${mutedClass}`}>
                        {form.is_active
                          ? "Agent is active."
                          : "Agent is inactive."}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      updateForm("is_active", !form.is_active)
                    }
                    className={`relative h-7 w-12 rounded-full transition ${
                      form.is_active
                        ? "bg-emerald-600"
                        : "bg-slate-500"
                    }`}
                  >
                    <span
                      className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${
                        form.is_active ? "left-6" : "left-1"
                      }`}
                    />
                  </button>
                </div>
              </div>

              <div className="flex justify-between gap-3 border-t border-inherit p-5">
                <button
                  type="button"
                  onClick={closeAgentModal}
                  disabled={saving}
                  className={`rounded-xl border px-5 py-3 text-sm font-semibold ${softButtonClass}`}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  {saving && (
                    <Loader2
                      size={17}
                      className="animate-spin"
                    />
                  )}

                  {saving
                    ? "Saving..."
                    : editingAgent
                    ? "Save Changes"
                    : "Create Agent"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================
          CREDENTIALS SUCCESS MODAL
      ======================================================== */}

      {credentialsOpen && credentials && (
        <div className="fixed inset-0 z-[10001] flex items-center justify-center overflow-y-auto bg-black/75 px-3 py-6 backdrop-blur-md">
          <div
            className={`my-auto w-full max-w-md overflow-hidden rounded-2xl border shadow-2xl ${cardClass}`}
          >
            <div className="bg-emerald-600 px-6 py-7 text-center text-white">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15">
                <CheckCircle2 size={34} />
              </div>

              <h2 className="mt-4 text-xl font-black">
                {credentials.title}
              </h2>

              <p className="mt-2 text-sm text-emerald-50">
                {credentials.description}
              </p>
            </div>

            <div className="space-y-4 p-6">
              {credentials.email && (
                <div>
                  <label
                    className={`mb-1 block text-xs font-bold uppercase ${mutedClass}`}
                  >
                    Email
                  </label>

                  <div className="flex gap-2">
                    <input
                      readOnly
                      value={credentials.email}
                      className={inputClass}
                    />

                    <button
                      type="button"
                      onClick={() =>
                        copyText(credentials.email!, "email")
                      }
                      className="rounded-xl bg-emerald-600 px-4 text-white"
                    >
                      {copied === "email" ? (
                        <Check size={18} />
                      ) : (
                        <Copy size={18} />
                      )}
                    </button>
                  </div>
                </div>
              )}

              <div>
                <label
                  className={`mb-1 block text-xs font-bold uppercase ${mutedClass}`}
                >
                  Username
                </label>

                <div className="flex gap-2">
                  <input
                    readOnly
                    value={credentials.username}
                    className={inputClass}
                  />

                  <button
                    type="button"
                    onClick={() =>
                      copyText(credentials.username, "username")
                    }
                    className="rounded-xl bg-emerald-600 px-4 text-white"
                  >
                    {copied === "username" ? (
                      <Check size={18} />
                    ) : (
                      <Copy size={18} />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label
                  className={`mb-1 block text-xs font-bold uppercase ${mutedClass}`}
                >
                  Temporary Password
                </label>

                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      readOnly
                      type={showPassword ? "text" : "password"}
                      value={credentials.password}
                      className={`${inputClass} pr-11 font-mono`}
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowPassword((v) => !v)
                      }
                      className={`absolute right-3 top-1/2 -translate-y-1/2 ${mutedClass}`}
                    >
                      {showPassword ? (
                        <EyeOff size={17} />
                      ) : (
                        <Eye size={17} />
                      )}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      copyText(credentials.password, "password")
                    }
                    className="rounded-xl bg-emerald-600 px-4 text-white"
                  >
                    {copied === "password" ? (
                      <Check size={18} />
                    ) : (
                      <Copy size={18} />
                    )}
                  </button>
                </div>
              </div>

              {/* REFERRAL CODE */}

              <div>
                <label
                  className={`mb-1 block text-xs font-bold uppercase ${mutedClass}`}
                >
                  Agent Referral Code
                </label>

                <div className="flex gap-2">
                  <input
                    readOnly
                    value={
                      credentials.referralCode ||
                      "Referral code unavailable"
                    }
                    className={`${inputClass} font-mono`}
                  />

                  {credentials.referralCode && (
                    <button
                      type="button"
                      onClick={() =>
                        copyText(
                          credentials.referralCode!,
                          "referral"
                        )
                      }
                      className="rounded-xl bg-emerald-600 px-4 text-white"
                    >
                      {copied === "referral" ? (
                        <Check size={18} />
                      ) : (
                        <Copy size={18} />
                      )}
                    </button>
                  )}
                </div>
              </div>

              <button
                type="button"
                disabled={sendingWa}
                onClick={() =>
                  dispatchAgentCredentialsWhatsApp(credentials)
                }
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                {sendingWa ? (
                  <Loader2
                    size={17}
                    className="animate-spin"
                  />
                ) : (
                  <Send size={17} />
                )}

                {sendingWa
                  ? "Sending WhatsApp..."
                  : "Send via WhatsApp"}
              </button>

              <button
                type="button"
                onClick={closeCredentialsModal}
                className={`w-full rounded-xl border px-4 py-3 text-sm font-bold ${softButtonClass}`}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          WHATSAPP SETUP MODAL
      ======================================================== */}

      {waSetupOpen && (
        <div className="fixed inset-0 z-[10002] flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm">
          <div
            className={`w-full max-w-2xl overflow-hidden rounded-2xl border shadow-2xl ${cardClass}`}
          >
            <div className="flex items-center justify-between bg-emerald-600 px-5 py-3.5 text-white">
              <div className="flex items-center gap-2.5">
                <QrCode size={20} />

                <div>
                  <h2 className="text-sm font-black">
                    WhatsApp Linked Device — Agents
                  </h2>

                  <p className="text-[11px] text-emerald-100">
                    Ku xir WhatsApp-ka si credentials-ka loogu diro agent-yada
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setWaSetupOpen(false)}
                className="rounded-lg bg-black/20 p-1.5"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-4 p-6">
              <div
                className={`flex items-center justify-between rounded-xl border p-3 text-xs font-bold ${
                  waConnected
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                    : "border-amber-500/30 bg-amber-500/10 text-amber-400"
                }`}
              >
                <span>
                  {waConnected
                    ? "Linked Device waa ku xiran yahay"
                    : "Sugaya ku xirnaansho (Scan QR ama Pairing Code)"}
                </span>

                {waConnected && (
                  <button
                    type="button"
                    onClick={handleDisconnectWhatsapp}
                    className="text-rose-400 hover:underline"
                  >
                    Unlink Device
                  </button>
                )}
              </div>

              {!waConnected && (
                <>
                  <div className="flex gap-2 rounded-xl bg-slate-900/80 p-1">
                    <button
                      type="button"
                      onClick={() => setWaSetupMode("qr")}
                      className={`flex-1 rounded-lg py-2 text-xs font-bold ${
                        waSetupMode === "qr"
                          ? "bg-emerald-600 text-white"
                          : "text-slate-400"
                      }`}
                    >
                      1. Scan QR Code
                    </button>

                    <button
                      type="button"
                      onClick={() => setWaSetupMode("phone")}
                      className={`flex-1 rounded-lg py-2 text-xs font-bold ${
                        waSetupMode === "phone"
                          ? "bg-emerald-600 text-white"
                          : "text-slate-400"
                      }`}
                    >
                      2. Link with Phone Number
                    </button>
                  </div>

                  {waStatusError && (
                    <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-400">
                      {waStatusError}
                    </div>
                  )}

                  {waSetupMode === "qr" ? (
                    <div className="flex min-h-[210px] flex-col items-center justify-center rounded-2xl border border-slate-300 bg-white p-4">
                      {waQrDataUrl ? (
                        <img
                          src={waQrDataUrl}
                          alt="WhatsApp QR"
                          className="h-48 w-48 object-contain"
                        />
                      ) : (
                        <div className="text-center text-slate-600">
                          <Loader2
                            className="mx-auto animate-spin text-emerald-600"
                            size={28}
                          />

                          <p className="mt-2 text-xs font-bold">
                            {waLoadingSession
                              ? "QR Code-ka ayaa soo degaya..."
                              : "Sugaya QR Code..."}
                          </p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex gap-2">
                        <input
                          value={waPhoneInput}
                          onChange={(e) =>
                            setWaPhoneInput(e.target.value)
                          }
                          placeholder="251915000000"
                          className={inputClass}
                        />

                        <button
                          type="button"
                          onClick={handleRequestPairingCode}
                          disabled={waLoadingSession}
                          className="rounded-xl bg-emerald-600 px-4 text-xs font-bold text-white"
                        >
                          Hel Code
                        </button>
                      </div>

                      {waPairingCode && (
                        <div className="rounded-xl border border-emerald-500/40 bg-slate-900 p-4 text-center text-2xl font-black tracking-[0.25em] text-emerald-400">
                          {waPairingCode}
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setWaSetupOpen(false)}
                  className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white"
                >
                  <Check size={14} />
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          RIGHT-SIDE WHATSAPP DISPATCH DRAWER
      ======================================================== */}

      {waDrawerOpen &&
        createPortal(
          <div className="fixed inset-0 z-[10003] flex justify-end bg-black/70 backdrop-blur-md">
            <div
              className={`flex h-[100dvh] w-full max-w-md flex-col justify-between border-l p-5 shadow-2xl ${
                dark
                  ? "border-slate-800 bg-[#0F172A] text-white"
                  : "border-slate-200 bg-white text-slate-900"
              }`}
            >
              <div className="space-y-4 overflow-y-auto">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2.5">
                    <MessageSquare
                      size={18}
                      className="text-emerald-400"
                    />

                    <div>
                      <h3 className="text-sm font-black">
                        Agent WhatsApp Dispatch
                      </h3>

                      <p className="text-[11px] text-slate-400">
                        {waQueue.length} credential message(s)
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setWaDrawerOpen(false)}
                    className="rounded-lg bg-slate-800 p-1.5 text-slate-300"
                  >
                    <X size={16} />
                  </button>
                </div>

                <div className="space-y-3">
                  {waQueue.map((item) => (
                    <div
                      key={item.id}
                      className="space-y-2 rounded-xl border border-slate-800 bg-slate-900/80 p-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-bold">
                            {item.agentName}
                          </p>

                          <p className="text-[11px] text-slate-400">
                            {item.phone || "No phone in DB"}
                          </p>
                        </div>

                        <span
                          className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                            item.status === "dispatched"
                              ? "bg-emerald-500/15 text-emerald-400"
                              : item.status === "failed" ||
                                item.status === "no_phone"
                              ? "bg-rose-500/15 text-rose-400"
                              : "bg-amber-500/15 text-amber-400"
                          }`}
                        >
                          {item.status === "dispatched"
                            ? "Sent"
                            : item.status === "failed"
                            ? item.error || "Failed"
                            : item.status === "no_phone"
                            ? "Missing Phone"
                            : "Queued"}
                        </span>
                      </div>

                      <pre className="whitespace-pre-wrap rounded-lg bg-black/25 p-2 text-[11px] text-slate-300">
                        {item.message}
                      </pre>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end border-t border-slate-800 pt-4">
                <button
                  type="button"
                  onClick={() => setWaDrawerOpen(false)}
                  className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white"
                >
                  Done
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* ========================================================
          DELETE MODAL
      ======================================================== */}

      {deleteAgent && (
        <div className="fixed inset-0 z-[10004] flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm">
          <div
            className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl ${cardClass}`}
          >
            <h3 className="text-center text-xl font-black">
              Delete Agent?
            </h3>

            <p className={`mt-2 text-center text-sm ${mutedClass}`}>
              Delete <strong>{deleteAgent.full_name}</strong>?
            </p>

            {deleteError && (
              <div className="mt-3 rounded-xl bg-red-500/10 p-3 text-xs text-red-500">
                {deleteError}
              </div>
            )}

            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setDeleteAgent(null)}
                disabled={deleting}
                className={`rounded-xl border px-4 py-3 text-sm font-bold ${softButtonClass}`}
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleting}
                className="rounded-xl bg-red-600 px-4 py-3 text-sm font-bold text-white"
              >
                {deleting ? "Deleting..." : "Delete Agent"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Sparkles, RefreshCw, Plus, X, Loader2, Edit2,
  CheckCircle2, AlertCircle, Building2, CreditCard, MessageCircle,
  Send, Eye, Power, Wallet, FileText, Search,
  Landmark, Smartphone
} from "lucide-react";
import { useApp } from "../../contexts/appContext";
import { supabase } from "../../lib/supabase";

const getPaymentMethodIcon = (method: PaymentMethod) => {
  const value = [method.method_type, method.display_name, method.provider_name]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  if (value.includes("cash")) return Wallet;
  if (value.includes("ebirr") || value.includes("e-birr")) return Smartphone;
  if (value.includes("coop") || value.includes("kaafi")) return Building2;
  if (value.includes("cbe") || value.includes("commercial bank")) return Landmark;
  if (method.method_type === "mobile_money" || method.method_type === "mobile_banking") return Smartphone;
  if (method.method_type === "bank") return Landmark;
  return CreditCard;
};

type PaymentMethod = {
  id: string;
  method_type: "bank" | "mobile_banking" | "mobile_money" | "cash" | "other";
  display_name: string;
  provider_name: string | null;
  account_holder: string | null;
  account_number: string | null;
  branch_name: string | null;
  contact_phone: string | null;
  instructions: string | null;
  currency: string;
  is_active: boolean;
  sort_order: number;
};

type PaymentRequest = {
  id: string;
  business_id: string;
  plan_id: string;
  requested_amount: number;
  currency: string;
  billing_period: string;
  bank_reference: string;
  receipt_path: string | null;
  status: "pending" | "approved" | "rejected" | "reversed";
  payment_method_id: string | null;
  payment_method_name: string | null;
  payment_method_details_snapshot: Record<string, any> | null;
  rejection_reason: string | null;
  submitted_by: string;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  business?: { name?: string; email?: string; slug?: string };
  plan?: { plan_name?: string; plan_code?: string };
};

type ChatMessage = {
  id: string;
  request_id: string;
  sender_id: string;
  message: string;
  created_at: string;
  sender_name?: string;
};

const emptyMethod = {
  method_type: "bank" as PaymentMethod["method_type"],
  display_name: "",
  provider_name: "",
  account_holder: "",
  account_number: "",
  branch_name: "",
  contact_phone: "",
  instructions: "",
  currency: "ETB",
  sort_order: 0,
};

export const Billing: React.FC = () => {
  const { darkMode, language } = useApp();
  const lang = language === "en" || language === "am" ? language : "so";

  const copy = {
    en: {
      title: "Billing & Payments", subtitle: "Review payment requests and manage payment methods.",
      methods: "Payment Methods", requests: "Payment Requests",
      addMethod: "Add Payment Method", refresh: "Refresh", business: "Business",
      plan: "Plan", amount: "Amount", method: "Payment Method", reference: "Payment Reference",
      submitted: "Submitted", status: "Status", actions: "Actions", pending: "Pending",
      approved: "Approved", rejected: "Rejected", reversed: "Reversed", reverseApproval: "Reverse Approval",
      reverseTitle: "Reverse approved payment?", reverseWarning: "This will deactivate the exact subscription created by this payment approval. Payment history will be preserved.",
      reverseReason: "Reason for reversal", confirmReverse: "Confirm Reversal",
      edit: "Edit", save: "Save", cancel: "Cancel", enable: "Enable", disable: "Disable",
      name: "Name", type: "Type", provider: "Provider / Bank", holder: "Account Holder",
      account: "Account Number", branch: "Branch", phone: "Contact Phone", instructions: "Payment Instructions",
      currency: "Currency", receipt: "View Receipt", chat: "Open Chat",
      approve: "Approve Payment", reject: "Reject Payment", reason: "Reason for rejection",
      send: "Send", write: "Write a message...", noRequests: "No payment requests found.",
      noMessages: "No messages yet. Start the conversation.", noMethods: "No payment methods configured.",
      confirmApprove: "Approve this payment and activate the requested plan?",
      search: "Search business, plan or reference...", all: "All",
      requestDetails: "Request Details", noReason: "Please provide a rejection reason.",
      saved: "Saved successfully.", failed: "Something went wrong. Please try again.",
    },
    so: {
      title: "Lacag-bixinta & Billing", subtitle: "Eeg codsiyada lacag-bixinta oo maamul hababka lacag-bixinta.",
      methods: "Hababka Lacag-bixinta", requests: "Codsiyada Lacag-bixinta",
      addMethod: "Ku dar Hab Lacag-bixin", refresh: "Cusbooneysii", business: "Ganacsi",
      plan: "Qorshe", amount: "Lacag", method: "Habka Lacag-bixinta", reference: "Tixraaca Lacag-bixinta",
      submitted: "La diray", status: "Xaalad", actions: "Hawlaha", pending: "Sugaya",
      approved: "La ansixiyey", rejected: "La diiday", reversed: "Ansixintii waa laga noqday", reverseApproval: "Ka noqo Ansixinta",
      reverseTitle: "Ma ka noqonaysaa ansixintan?", reverseWarning: "Tani waxay joojinaysaa rukunnada uu abuuray ansixintan. Taariikhda lacag-bixinta lama tirtirayo.",
      reverseReason: "Sababta dib looga noqonayo", confirmReverse: "Xaqiiji Dib-u-noqoshada",
      edit: "Wax ka beddel", save: "Keydi", cancel: "Jooji", enable: "Daar", disable: "Dami",
      name: "Magac", type: "Nooc", provider: "Bangiga / Adeeg-bixiyaha", holder: "Magaca Akoonka",
      account: "Lambarka Akoonka", branch: "Laanta", phone: "Telefoon", instructions: "Tilmaamaha lacag-bixinta",
      currency: "Lacagta", receipt: "Eeg Rasiidka", chat: "Fur Wadahadal",
      approve: "Ansixi Lacagta", reject: "Diid Lacagta", reason: "Sababta diidmada",
      send: "Dir", write: "Qor fariin...", noRequests: "Ma jiraan codsiyo lacag-bixin ah.",
      noMessages: "Weli fariimo ma jiraan. Bilow wada hadalka.", noMethods: "Weli habab lacag-bixin lama dejin.",
      confirmApprove: "Ma ansixinaysaa lacag-bixintan oo ma dhaqaajinaysaa qorshaha?",
      search: "Raadi ganacsi, qorshe ama tixraac...", all: "Dhammaan",
      requestDetails: "Faahfaahinta Codsiga", noReason: "Fadlan qor sababta diidmada.",
      saved: "Si guul leh ayaa loo keydiyey.", failed: "Waxbaa khaldamay. Fadlan mar kale isku day.",
    },
    am: {
      title: "ክፍያ እና ቢሊንግ", subtitle: "የክፍያ ጥያቄዎችን ይገምግሙ እና የክፍያ ዘዴዎችን ያስተዳድሩ።",
      methods: "የክፍያ ዘዴዎች", requests: "የክፍያ ጥያቄዎች",
      addMethod: "የክፍያ ዘዴ ጨምር", refresh: "አድስ", business: "ንግድ",
      plan: "እቅድ", amount: "መጠን", method: "የክፍያ ዘዴ", reference: "የክፍያ ማጣቀሻ",
      submitted: "የተላከበት", status: "ሁኔታ", actions: "ድርጊቶች", pending: "በመጠባበቅ ላይ",
      approved: "ጸድቋል", rejected: "ተከልክሏል", reversed: "ፈቃዱ ተመልሷል", reverseApproval: "ፈቃድ መመለስ",
      reverseTitle: "ይህን ፈቃድ መመለስ?", reverseWarning: "ይህ በዚህ ክፍያ የተፈጠረውን ደንበኝነት ያቆማል። የክፍያ ታሪክ አይሰረዝም።",
      reverseReason: "የመመለሻ ምክንያት", confirmReverse: "መመለሱን አረጋግጥ",
      edit: "አስተካክል", save: "አስቀምጥ", cancel: "ሰርዝ", enable: "አንቃ", disable: "አሰናክል",
      name: "ስም", type: "አይነት", provider: "ባንክ / አቅራቢ", holder: "የመለያ ባለቤት",
      account: "የመለያ ቁጥር", branch: "ቅርንጫፍ", phone: "ስልክ", instructions: "የክፍያ መመሪያ",
      currency: "ምንዛሬ", receipt: "ደረሰኝ ይመልከቱ", chat: "ውይይት ክፈት",
      approve: "ክፍያ አጽድቅ", reject: "ክፍያ ከልክል", reason: "የመከልከል ምክንያት",
      send: "ላክ", write: "መልዕክት ይጻፉ...", noRequests: "የክፍያ ጥያቄ የለም።",
      noMessages: "ገና መልዕክት የለም።", noMethods: "የክፍያ ዘዴ አልተዘጋጀም።",
      confirmApprove: "ይህን ክፍያ አጽድቀው እቅዱን ያንቁ?",
      search: "ንግድ፣ እቅድ ወይም ማጣቀሻ ፈልግ...", all: "ሁሉም",
      requestDetails: "የጥያቄ ዝርዝር", noReason: "እባክዎ ምክንያት ያስገቡ።",
      saved: "በተሳካ ሁኔታ ተቀምጧል።", failed: "ስህተት ተፈጥሯል።",
    },
  }[lang];

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);
  const [tab, setTab] = useState<"requests" | "methods">("requests");
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [requests, setRequests] = useState<PaymentRequest[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [methodModal, setMethodModal] = useState(false);
  const [editingMethod, setEditingMethod] = useState<string | null>(null);
  const [methodForm, setMethodForm] = useState(emptyMethod);

  const [selectedRequest, setSelectedRequest] = useState<PaymentRequest | null>(null);
  const [receiptUrl, setReceiptUrl] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [messageText, setMessageText] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [selectedContract, setSelectedContract] = useState<any | null>(null);
  const [approveTarget, setApproveTarget] = useState<PaymentRequest | null>(null);
  const [reverseTarget, setReverseTarget] = useState<PaymentRequest | null>(null);
  const [reverseReason, setReverseReason] = useState("");

  const notify = (message: string, type: "success" | "error" | "info" = "info") => setToast({ message, type });

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const darkPanel = darkMode ? "bg-slate-900/50 border-slate-800 text-white" : "bg-white/80 border-slate-200 text-slate-900";
  const inputClass = `w-full rounded-xl border px-3 py-2.5 text-sm outline-none ${darkMode ? "bg-slate-950 border-slate-700 text-white focus:border-emerald-500" : "bg-white border-slate-200 text-slate-900 focus:border-emerald-500"}`;
  const muted = darkMode ? "text-slate-400" : "text-slate-500";
  const buttonPrimary = "inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-50";
  const buttonSecondary = `inline-flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold ${darkMode ? "border-slate-700 hover:bg-slate-800" : "border-slate-200 hover:bg-slate-50"}`;

  const fetchBilling = useCallback(async () => {
    setLoading(true);
    try {
      const [m, r] = await Promise.all([
        supabase.from("platform_payment_methods").select("*").order("sort_order").order("created_at"),
        supabase.from("subscription_payment_requests").select("*").order("created_at", { ascending: false }),
      ]);
      if (m.error) throw m.error;
      if (r.error) throw r.error;

      const businessIds = [...new Set((r.data || []).map((x: any) => x.business_id).filter(Boolean))];
      const planIds = [...new Set((r.data || []).map((x: any) => x.plan_id).filter(Boolean))];
      const [businessResult, planResult] = await Promise.all([
        businessIds.length ? supabase.from("businesses").select("id,name,email,slug").in("id", businessIds) : Promise.resolve({ data: [], error: null } as any),
        planIds.length ? supabase.from("system_subscription_plans").select("id,plan_name,plan_code").in("id", planIds) : Promise.resolve({ data: [], error: null } as any),
      ]);
      if (businessResult.error) throw businessResult.error;
      if (planResult.error) throw planResult.error;
      const businessMap = new Map((businessResult.data || []).map((x: any) => [x.id, x]));
      const planMap = new Map((planResult.data || []).map((x: any) => [x.id, x]));

      setMethods((m.data || []) as PaymentMethod[]);
      setRequests((r.data || []).map((x: any) => ({ ...x, business: businessMap.get(x.business_id), plan: planMap.get(x.plan_id) })));
    } catch (error: any) {
      notify(error?.message || copy.failed, "error");
    } finally {
      setLoading(false);
    }
  }, [copy.failed]);

  useEffect(() => {
    void fetchBilling();
  }, [fetchBilling]);

  const filteredRequests = useMemo(() => requests.filter((r) => {
    const q = search.trim().toLowerCase();
    const matchesText = !q || [r.business?.name, r.business?.email, r.plan?.plan_name, r.bank_reference, r.payment_method_name].some((v) => String(v || "").toLowerCase().includes(q));
    return matchesText && (statusFilter === "all" || r.status === statusFilter);
  }), [requests, search, statusFilter]);

  const saveMethod = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = {
        ...methodForm,
        display_name: methodForm.display_name.trim(),
        provider_name: methodForm.provider_name.trim() || null,
        account_holder: methodForm.account_holder.trim() || null,
        account_number: methodForm.account_number.trim() || null,
        branch_name: methodForm.branch_name.trim() || null,
        contact_phone: methodForm.contact_phone.trim() || null,
        instructions: methodForm.instructions.trim() || null,
      };
      const result = editingMethod
        ? await supabase.from("platform_payment_methods").update(payload).eq("id", editingMethod)
        : await supabase.from("platform_payment_methods").insert(payload);
      if (result.error) throw result.error;
      setMethodModal(false);
      setEditingMethod(null);
      setMethodForm(emptyMethod);
      notify(copy.saved, "success");
      await fetchBilling();
    } catch (error: any) {
      notify(error?.message || copy.failed, "error");
    } finally {
      setBusy(false);
    }
  };

  const toggleMethod = async (method: PaymentMethod) => {
    try {
      const { error } = await supabase
        .from("platform_payment_methods")
        .update({ is_active: !method.is_active, updated_at: new Date().toISOString() })
        .eq("id", method.id);
      if (error) throw error;
      await fetchBilling();
    } catch (error: any) {
      notify(error?.message || copy.failed, "error");
    }
  };

  const openRequest = async (request: PaymentRequest) => {
    setSelectedRequest(request);
    setSelectedContract(null);
    setReceiptUrl("");
    setMessages([]);
    setChatLoading(true);
    try {
      const [signed, messageResult, contractResult] = await Promise.all([
        request.receipt_path ? supabase.storage.from("subscription-receipts").createSignedUrl(request.receipt_path, 300) : Promise.resolve({ data: null, error: null } as any),
        supabase.from("subscription_payment_messages").select("*").eq("request_id", request.id).order("created_at", { ascending: true }),
        supabase.from("subscription_lifetime_contracts").select("*").eq("payment_request_id", request.id).maybeSingle(),
      ]);
      if (signed.error) throw signed.error;
      if (messageResult.error) throw messageResult.error;
      if (contractResult.error) throw contractResult.error;
      setReceiptUrl(signed.data?.signedUrl || "");
      setSelectedContract(contractResult.data || null);
      const senderIds = [...new Set((messageResult.data || []).map((x: any) => x.sender_id))];
      const senderResult = senderIds.length ? await supabase.from("users").select("id,name").in("id", senderIds) : ({ data: [], error: null } as any);
      if (senderResult.error) throw senderResult.error;
      const senderMap = new Map((senderResult.data || []).map((x: any) => [x.id, x.name]));
      setMessages((messageResult.data || []).map((x: any) => ({ ...x, sender_name: senderMap.get(x.sender_id) || "User" })));
    } catch (error: any) {
      notify(error?.message || copy.failed, "error");
    } finally {
      setChatLoading(false);
    }
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRequest || !messageText.trim()) return;
    setBusy(true);
    try {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) throw new Error("Please sign in again.");
      const { error } = await supabase.from("subscription_payment_messages").insert({
        request_id: selectedRequest.id,
        sender_id: auth.user.id,
        message: messageText.trim(),
      });
      if (error) throw error;
      setMessageText("");
      const { data, error: readError } = await supabase
        .from("subscription_payment_messages")
        .select("*")
        .eq("request_id", selectedRequest.id)
        .order("created_at", { ascending: true });
      if (readError) throw readError;
      const ids = [...new Set((data || []).map((x: any) => x.sender_id))];
      const users = ids.length ? await supabase.from("users").select("id,name").in("id", ids) : ({ data: [], error: null } as any);
      if (users.error) throw users.error;
      const names = new Map((users.data || []).map((x: any) => [x.id, x.name]));
      setMessages((data || []).map((x: any) => ({ ...x, sender_name: names.get(x.sender_id) || "User" })));
    } catch (error: any) {
      notify(error?.message || copy.failed, "error");
    } finally {
      setBusy(false);
    }
  };

  const approveRequest = async (request: PaymentRequest) => {
    setBusy(true);
    try {
      const { data, error } = await supabase.rpc("approve_subscription_payment", { p_request_id: request.id });
      if (error) throw error;
      if (data?.success === false) throw new Error(data?.message || copy.failed);
      await fetchBilling();
      setSelectedRequest(null);
      setApproveTarget(null);
      notify(data?.message || copy.saved, "success");
    } catch (error: any) {
      notify(error?.message || copy.failed, "error");
    } finally {
      setBusy(false);
    }
  };

  const rejectRequest = async (request: PaymentRequest) => {
    const reason = rejectionReason.trim();
    if (reason.length < 3) {
      notify(copy.noReason, "error");
      return;
    }
    setBusy(true);
    try {
      const { data, error } = await supabase.rpc("reject_subscription_payment", { p_request_id: request.id, p_reason: reason });
      if (error) throw error;
      if (data?.success === false) throw new Error(data?.message || copy.failed);
      setRejectionReason("");
      await fetchBilling();
      setSelectedRequest(null);
      notify(data?.message || copy.saved, "success");
    } catch (error: any) {
      notify(error?.message || copy.failed, "error");
    } finally {
      setBusy(false);
    }
  };

  const reverseApproval = async (request: PaymentRequest) => {
    const reason = reverseReason.trim();
    if (reason.length < 3) {
      notify(copy.noReason, "error");
      return;
    }
    setBusy(true);
    try {
      const { data, error } = await supabase.rpc("reverse_subscription_approval", { p_request_id: request.id, p_reason: reason });
      if (error) throw error;
      if (data?.success === false) throw new Error(data?.message || copy.failed);
      setReverseTarget(null);
      setReverseReason("");
      setSelectedRequest(null);
      await fetchBilling();
      notify(data?.message || copy.reversed, "success");
    } catch (error: any) {
      notify(error?.message || copy.failed, "error");
    } finally {
      setBusy(false);
    }
  };

  const statusBadge = (status: string) => {
    const style =
      status === "approved" ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" :
      status === "rejected" ? "bg-rose-500/10 text-rose-500 border-rose-500/20" :
      status === "reversed" ? "bg-violet-500/10 text-violet-500 border-violet-500/20" :
      "bg-amber-500/10 text-amber-500 border-amber-500/20";
    const label = status === "approved" ? copy.approved : status === "rejected" ? copy.rejected : status === "reversed" ? copy.reversed : copy.pending;
    return <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-bold ${style}`}>{label}</span>;
  };

  const openEditMethod = (method: PaymentMethod) => {
    setEditingMethod(method.id);
    setMethodForm({
      method_type: method.method_type, display_name: method.display_name,
      provider_name: method.provider_name || "", account_holder: method.account_holder || "",
      account_number: method.account_number || "", branch_name: method.branch_name || "",
      contact_phone: method.contact_phone || "", instructions: method.instructions || "",
      currency: method.currency || "ETB", sort_order: method.sort_order || 0,
    });
    setMethodModal(true);
  };

  return (
    <div className={`relative min-h-screen overflow-hidden p-4 font-sans transition-colors duration-300 sm:p-6 md:p-8 ${darkMode ? "bg-[#0B1120] text-[#F8FAFC]" : "bg-[#F8FAFC] text-[#0F172A]"}`}>
      {toast && (
        <div className="fixed right-3 top-3 z-[300] w-[calc(100%-1.5rem)] max-w-sm sm:right-5 sm:top-5">
          <div className={`flex items-start gap-3 rounded-2xl border p-4 shadow-2xl backdrop-blur-xl ${
            toast.type === "success" ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" :
            toast.type === "error" ? "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300" :
            "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300"
          }`} role="status" aria-live="polite">
            {toast.type === "success" ? <CheckCircle2 size={19} className="mt-0.5 shrink-0" /> : <AlertCircle size={19} className="mt-0.5 shrink-0" />}
            <p className="min-w-0 flex-1 break-words text-sm font-semibold">{toast.message}</p>
            <button type="button" onClick={() => setToast(null)} className="shrink-0 rounded-lg p-1 hover:bg-black/5"><X size={16} /></button>
          </div>
        </div>
      )}

      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        {darkMode && <div className="absolute animate-pulse rounded-full blur-[24px]" style={{ bottom: "-720px", left: "-150px", width: "750px", height: "750px", background: "radial-gradient(circle at 50% 50%, rgba(209,250,229,1) 0%, rgba(16,185,129,.95) 25%, rgba(5,150,105,.5) 50%, rgba(11,17,32,0) 75%)" }} />}
        {!darkMode && <div className="absolute -left-[100px] top-[15%] h-[260px] w-[260px] rounded-full bg-[#D1FAE5] opacity-80 blur-[4px]" />}
        <div className="absolute inset-0" style={{ backgroundImage: `radial-gradient(${darkMode ? "rgba(255,255,255,.07)" : "rgba(15,23,42,.035)"} 1.4px, transparent 1.4px)`, backgroundSize: "28px 28px" }} />
      </div>
        {/* MaamulX emerald ambient background */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        {darkMode && (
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
                boxShadow: "inset -15px 15px 50px rgba(255,255,255,.8), 0 0 80px rgba(16,185,129,.6)",
              }}
            />
            <div
              className="absolute right-[-100px] top-[20%] h-[400px] w-[400px] rounded-full opacity-40 blur-[40px]"
              style={{
                background: "radial-gradient(circle, rgba(16,185,129,.8) 0%, rgba(139,92,246,.2) 60%, transparent 100%)",
                boxShadow: "0 0 100px rgba(16,185,129,.4)",
              }}
            />
          </>
        )}
        {!darkMode && (
          <>
            <div className="absolute -left-[100px] top-[15%] h-[260px] w-[260px] rounded-full bg-[#D1FAE5] opacity-80 blur-[4px] shadow-[0_0_30px_rgba(16,185,129,0.2)]" />
            <div className="absolute -right-[80px] top-[18%] h-[220px] w-[220px] rounded-full bg-[#D1FAE5] opacity-80 blur-[4px] shadow-[0_0_30px_rgba(16,185,129,0.2)]" />
          </>
        )}
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(ellipse 900px 300px at 10% 85%, rgba(16,185,129,${darkMode ? ".22" : ".08"}), transparent)`,
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(${darkMode ? "rgba(255,255,255,.07)" : "rgba(15,23,42,.035)"} 1.4px, transparent 1.4px)`,
            backgroundSize: "28px 28px",
          }}
        />
        <svg className="h-full w-full" viewBox="0 0 1440 900" preserveAspectRatio="none" fill="none">
          <defs>
            <linearGradient id="plansWaveGrad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#10B981" stopOpacity=".2" />
              <stop offset="35%" stopColor="#34D399" stopOpacity="1" />
              <stop offset="70%" stopColor="#10B981" stopOpacity=".8" />
              <stop offset="100%" stopColor="#059669" stopOpacity=".2" />
            </linearGradient>
            <filter id="plansGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation={darkMode ? "6" : "2"} result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>
          <g
            filter="url(#plansGlow)"
            style={{
              stroke: "url(#plansWaveGrad)",
              strokeWidth: darkMode ? "2px" : "1.2px",
              fill: "none",
              opacity: darkMode ? 0.95 : 0.65,
            }}
          >
            <path d="M-50 820 C 300 820, 550 880, 850 840 C 1150 800, 1350 550, 1500 380" />
            <path d="M-50 805 C 300 805, 550 870, 850 825 C 1150 780, 1350 535, 1500 365" opacity=".7" />
            <path d="M-50 790 C 300 790, 550 860, 850 810 C 1150 760, 1350 520, 1500 350" opacity=".4" />
          </g>
        </svg>
      </div>

      <div className="relative z-10 mx-auto max-w-7xl space-y-6">
        <header className={`flex flex-col gap-4 rounded-2xl border p-6 shadow-xl backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between ${darkPanel}`}>
          <div>
            <div className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-500">
              <Sparkles size={14} /> MaamulX Platform
            </div>
            <h1 className="text-2xl font-black sm:text-3xl">{copy.title}</h1>
            <p className={`mt-1 text-sm ${muted}`}>{copy.subtitle}</p>
          </div>
          <button className={buttonSecondary} onClick={() => void fetchBilling()} disabled={loading}>
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />{copy.refresh}
          </button>
        </header>

        <nav className="flex flex-wrap gap-2">
          {([
            ["requests", copy.requests, CreditCard],
            ["methods", copy.methods, Wallet],
          ] as const).map(([key, label, Icon]) => (
            <button key={key} onClick={() => setTab(key)} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${tab === key ? "bg-emerald-600 text-white shadow-lg shadow-emerald-600/20" : buttonSecondary}`}>
              <Icon size={16} />{label}
              {key === "requests" && requests.filter((r) => r.status === "pending").length > 0 && (
                <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[10px] text-white">
                  {requests.filter((r) => r.status === "pending").length}
                </span>
              )}
            </button>
          ))}
        </nav>

        {loading && <div className="flex justify-center py-20"><Loader2 className="animate-spin text-emerald-500" size={36} /></div>}

        {!loading && tab === "requests" && (
          <section className={`overflow-hidden rounded-2xl border backdrop-blur-xl ${darkPanel}`}>
            <div className="flex flex-col gap-3 border-b border-slate-500/15 p-4 md:flex-row">
              <div className="relative flex-1">
                <Search size={16} className={`absolute left-3 top-1/2 -translate-y-1/2 ${muted}`} />
                <input className={`${inputClass} pl-9`} value={search} onChange={(e) => setSearch(e.target.value)} placeholder={copy.search} />
              </div>
              <select className={`${inputClass} md:max-w-48`} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="all">{copy.all}</option><option value="pending">{copy.pending}</option><option value="approved">{copy.approved}</option><option value="rejected">{copy.rejected}</option><option value="reversed">{copy.reversed}</option>
              </select>
            </div>
            {filteredRequests.length === 0 ? <div className={`p-12 text-center ${muted}`}><CreditCard size={36} className="mx-auto mb-3 opacity-50" />{copy.noRequests}</div> : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[950px] text-left text-sm">
                  <thead className={darkMode ? "bg-slate-950/60 text-slate-400" : "bg-slate-50 text-slate-500"}>
                    <tr>{[copy.business, copy.plan, copy.amount, copy.method, copy.reference, copy.submitted, copy.status, copy.actions].map((x) => <th key={x} className="px-4 py-3 text-xs font-bold uppercase tracking-wide">{x}</th>)}</tr>
                  </thead>
                  <tbody className="divide-y divide-slate-500/10">
                    {filteredRequests.map((r) => (
                      <tr key={r.id} className={darkMode ? "hover:bg-slate-800/40" : "hover:bg-slate-50"}>
                        <td className="px-4 py-4"><div className="font-bold">{r.business?.name || "Unknown Business"}</div><div className={`text-xs ${muted}`}>{r.business?.email}</div></td>
                        <td className="px-4 py-4">{r.plan?.plan_name || "Plan"}</td>
                        <td className="px-4 py-4 font-bold tabular-nums">{Number(r.requested_amount).toLocaleString()} {r.currency}</td>
                        <td className="px-4 py-4">{r.payment_method_name || "—"}</td>
                        <td className="px-4 py-4 font-mono text-xs">{r.bank_reference}</td>
                        <td className="px-4 py-4 text-xs">{new Date(r.created_at).toLocaleString()}</td>
                        <td className="px-4 py-4">{statusBadge(r.status)}</td>
                        <td className="px-4 py-4"><button className={buttonSecondary} onClick={() => void openRequest(r)}><Eye size={14} />{copy.requestDetails}</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {!loading && tab === "methods" && (
          <section className="space-y-4">
            <div className="flex justify-end">
              <button className={buttonPrimary} onClick={() => { setEditingMethod(null); setMethodForm(emptyMethod); setMethodModal(true); }}>
                <Plus size={16} />{copy.addMethod}
              </button>
            </div>
            {methods.length === 0 ? <div className={`rounded-2xl border p-12 text-center ${darkPanel} ${muted}`}>{copy.noMethods}</div> : (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {methods.map((m) => {
                  const Icon = getPaymentMethodIcon(m);
                  return (
                    <div key={m.id} className={`rounded-2xl border p-5 backdrop-blur-xl ${darkPanel}`}>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <div className={`rounded-xl p-2 ${darkMode ? "bg-emerald-500/10" : "bg-emerald-50"}`}><Icon size={20} className="text-emerald-500" /></div>
                            <h3 className="font-black">{m.display_name}</h3>
                          </div>
                          <p className={`mt-2 text-xs ${muted}`}>{m.provider_name || m.method_type.replaceAll("_", " ")} · {m.currency}</p>
                        </div>
                        {statusBadge(m.is_active ? "approved" : "rejected")}
                      </div>
                      <div className={`mt-4 space-y-1 text-sm ${muted}`}>
                        <p>{m.account_holder || "—"}</p>
                        <p className="font-mono">{m.account_number || m.contact_phone || "—"}</p>
                        <p>{m.branch_name || ""}</p>
                      </div>
                      {m.instructions && <p className={`mt-3 line-clamp-3 text-xs ${muted}`}>{m.instructions}</p>}
                      <div className="mt-5 flex gap-2 border-t border-slate-500/10 pt-4">
                        <button className={`${buttonSecondary} flex-1`} onClick={() => openEditMethod(m)}><Edit2 size={14} />{copy.edit}</button>
                        <button className={buttonSecondary} onClick={() => void toggleMethod(m)}><Power size={14} />{m.is_active ? copy.disable : copy.enable}</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </div>

      {approveTarget && (
        <div className="fixed inset-0 z-[250] flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm">
          <div className={`w-full max-w-md rounded-2xl border p-5 shadow-2xl ${darkPanel}`}>
            <div className="mb-4 flex items-start gap-3">
              <div className="rounded-xl bg-amber-500/10 p-2 text-amber-500"><AlertCircle size={22} /></div>
              <div className="min-w-0 flex-1"><h2 className="text-lg font-black">{copy.approve}</h2><p className={`mt-1 text-sm ${muted}`}>{copy.confirmApprove}</p></div>
              <button type="button" onClick={() => setApproveTarget(null)}><X size={18} /></button>
            </div>
            <div className={`mb-5 rounded-xl border p-3 text-sm ${darkMode ? "border-slate-700 bg-slate-950/50" : "border-slate-200 bg-slate-50"}`}>
              <p className="font-bold">{approveTarget.business?.name || approveTarget.business_id}</p>
              <p className={muted}>{approveTarget.plan?.plan_name || "Plan"}</p>
              <p className="mt-1 font-black text-emerald-500">{Number(approveTarget.requested_amount).toLocaleString()} {approveTarget.currency}</p>
              <p className={`mt-1 break-all font-mono text-xs ${muted}`}>{approveTarget.bank_reference}</p>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" className={buttonSecondary} disabled={busy} onClick={() => setApproveTarget(null)}>{copy.cancel}</button>
              <button type="button" className={buttonPrimary} disabled={busy} onClick={() => void approveRequest(approveTarget)}>
                {busy ? <Loader2 size={15} className="animate-spin" /> : <CheckCircle2 size={16} />}{copy.approve}
              </button>
            </div>
          </div>
        </div>
      )}

      {reverseTarget && (
        <div className="fixed inset-0 z-[260] flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm">
          <div className={`w-full max-w-lg rounded-2xl border p-5 shadow-2xl ${darkPanel}`}>
            <div className="mb-4 flex items-start gap-3">
              <div className="rounded-xl bg-rose-500/10 p-2 text-rose-500"><AlertCircle size={22} /></div>
              <div className="min-w-0 flex-1"><h2 className="text-lg font-black">{copy.reverseTitle}</h2><p className={`mt-1 text-sm ${muted}`}>{copy.reverseWarning}</p></div>
              <button type="button" onClick={() => !busy && setReverseTarget(null)}><X size={18} /></button>
            </div>
            <label className="block text-xs font-bold">{copy.reverseReason}
              <textarea rows={4} minLength={3} required className={`${inputClass} mt-1`} value={reverseReason} onChange={(e) => setReverseReason(e.target.value)} placeholder={copy.noReason} />
            </label>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" className={buttonSecondary} disabled={busy} onClick={() => setReverseTarget(null)}>{copy.cancel}</button>
              <button type="button" className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-500 disabled:opacity-50" disabled={busy || reverseReason.trim().length < 3} onClick={() => void reverseApproval(reverseTarget)}>
                {busy ? <Loader2 size={15} className="animate-spin" /> : <AlertCircle size={16} />}{copy.confirmReverse}
              </button>
            </div>
          </div>
        </div>
      )}

      {methodModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm">
          <form onSubmit={saveMethod} className={`max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border p-5 shadow-2xl ${darkPanel}`}>
            <div className="mb-5 flex items-center justify-between"><h2 className="text-xl font-black">{editingMethod ? copy.edit : copy.addMethod}</h2><button type="button" onClick={() => setMethodModal(false)}><X /></button></div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-xs font-bold">{copy.type}<select className={`${inputClass} mt-1`} value={methodForm.method_type} onChange={(e) => setMethodForm({ ...methodForm, method_type: e.target.value as PaymentMethod["method_type"] })}><option value="bank">Bank</option><option value="mobile_banking">Mobile Banking</option><option value="mobile_money">Mobile Money</option><option value="cash">Cash</option><option value="other">Other</option></select></label>
              <label className="text-xs font-bold">{copy.name}<input required className={`${inputClass} mt-1`} value={methodForm.display_name} onChange={(e) => setMethodForm({ ...methodForm, display_name: e.target.value })} /></label>
              <label className="text-xs font-bold">{methodForm.method_type === "cash" ? "Cash Collection Details" : copy.provider}<input className={`${inputClass} mt-1`} value={methodForm.provider_name} onChange={(e) => setMethodForm({ ...methodForm, provider_name: e.target.value })} /></label>
              <label className="text-xs font-bold">{methodForm.method_type === "cash" ? "Responsible Cashier" : copy.holder}<input className={`${inputClass} mt-1`} value={methodForm.account_holder} onChange={(e) => setMethodForm({ ...methodForm, account_holder: e.target.value })} /></label>
              {methodForm.method_type !== "cash" && <label className="text-xs font-bold">{copy.account}<input className={`${inputClass} mt-1`} value={methodForm.account_number} onChange={(e) => setMethodForm({ ...methodForm, account_number: e.target.value })} /></label>}
              <label className="text-xs font-bold">{methodForm.method_type === "cash" ? "Cash Collection Location" : copy.branch}<input className={`${inputClass} mt-1`} value={methodForm.branch_name} onChange={(e) => setMethodForm({ ...methodForm, branch_name: e.target.value })} /></label>
              <label className="text-xs font-bold">{copy.phone}<input className={`${inputClass} mt-1`} value={methodForm.contact_phone} onChange={(e) => setMethodForm({ ...methodForm, contact_phone: e.target.value })} /></label>
              <label className="text-xs font-bold">{copy.currency}<input className={`${inputClass} mt-1`} value={methodForm.currency} onChange={(e) => setMethodForm({ ...methodForm, currency: e.target.value.toUpperCase() })} /></label>
              <label className="text-xs font-bold sm:col-span-2">{copy.instructions}<textarea rows={3} className={`${inputClass} mt-1`} value={methodForm.instructions} onChange={(e) => setMethodForm({ ...methodForm, instructions: e.target.value })} /></label>
            </div>
            <div className="mt-5 flex justify-end gap-2"><button type="button" className={buttonSecondary} onClick={() => setMethodModal(false)}>{copy.cancel}</button><button className={buttonPrimary} disabled={busy}>{busy && <Loader2 size={15} className="animate-spin" />}{copy.save}</button></div>
          </form>
        </div>
      )}

      {selectedRequest && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/70 p-2 backdrop-blur-sm sm:p-4">
          <div className={`flex max-h-[95vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border shadow-2xl ${darkPanel}`}>
            <div className="flex items-center justify-between border-b border-slate-500/15 p-4 sm:p-5">
              <div><h2 className="text-lg font-black">{copy.requestDetails}</h2><p className={`text-xs ${muted}`}>{selectedRequest.business?.name || selectedRequest.business_id} · {selectedRequest.plan?.plan_name || "Plan"}</p></div>
              <button onClick={() => setSelectedRequest(null)}><X /></button>
            </div>
            <div className="grid min-h-0 flex-1 overflow-y-auto lg:grid-cols-2 lg:overflow-hidden">
              <div className="space-y-4 overflow-y-auto p-4 sm:p-5">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div><p className={`text-xs ${muted}`}>{copy.amount}</p><p className="font-black">{Number(selectedRequest.requested_amount).toLocaleString()} {selectedRequest.currency}</p></div>
                  <div><p className={`text-xs ${muted}`}>{copy.status}</p>{statusBadge(selectedRequest.status)}</div>
                  <div><p className={`text-xs ${muted}`}>{copy.method}</p><p className="font-semibold">{selectedRequest.payment_method_name || "—"}</p></div>
                  <div><p className={`text-xs ${muted}`}>{copy.reference}</p><p className="break-all font-mono text-xs">{selectedRequest.bank_reference}</p></div>
                </div>
                {selectedRequest.payment_method_details_snapshot && (
                  <div className={`rounded-xl border p-3 text-sm ${darkMode ? "border-slate-700 bg-slate-950/50" : "border-slate-200 bg-slate-50"}`}>
                    <p className="mb-2 text-xs font-bold uppercase text-emerald-500">Payment method details at submission</p>
                    {Object.entries(selectedRequest.payment_method_details_snapshot).map(([k, v]) => <p key={k} className="break-words"><span className={muted}>{k.replaceAll("_", " ")}: </span>{String(v ?? "—")}</p>)}
                  </div>
                )}
                <div>
                  <div className="mb-2 flex items-center gap-2 font-bold"><FileText size={16} />{copy.receipt}</div>
                  {selectedRequest.receipt_path ? (receiptUrl ? <a href={receiptUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm font-bold text-emerald-500 underline"><Eye size={15} />{copy.receipt}</a> : <p className={`text-sm ${muted}`}>{chatLoading ? "Loading receipt..." : "Receipt unavailable"}</p>) : (
                    <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-3 text-sm"><p className="font-black text-emerald-600">Cash payment — physical verification required</p></div>
                  )}
                </div>
                {selectedContract && (
                  <div className="rounded-xl border border-blue-500/25 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-black text-blue-600 dark:text-blue-300">Lifetime Digital Contract</h3><span className="rounded-full bg-blue-500/10 px-2 py-1 text-[10px] font-black uppercase">{String(selectedContract.status).replaceAll("_", " ")}</span></div>
                    <div className="mt-3 max-h-64 overflow-y-auto whitespace-pre-wrap rounded-lg bg-black/5 p-3 text-xs leading-5 dark:bg-black/20">{selectedContract.contract_text}</div>
                  </div>
                )}
                {selectedRequest.rejection_reason && <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-500"><strong>{copy.reason}: </strong>{selectedRequest.rejection_reason}</div>}
                {selectedRequest.status === "pending" && (
                  <div className="space-y-3 border-t border-slate-500/15 pt-4">
                    <button className={`${buttonPrimary} w-full`} disabled={busy || (selectedRequest.billing_period === "lifetime" && selectedContract?.status !== "accepted")} onClick={() => setApproveTarget(selectedRequest)}><CheckCircle2 size={16} />{copy.approve}</button>
                    <label className="block text-xs font-bold">{copy.reason}<textarea rows={2} className={`${inputClass} mt-1`} value={rejectionReason} onChange={(e) => setRejectionReason(e.target.value)} placeholder={copy.noReason} /></label>
                    <button className="w-full rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-rose-500 disabled:opacity-50" disabled={busy || rejectionReason.trim().length < 3} onClick={() => void rejectRequest(selectedRequest)}><AlertCircle size={15} className="mr-2 inline" />{copy.reject}</button>
                  </div>
                )}
                {selectedRequest.status === "approved" && (
                  <div className="border-t border-slate-500/15 pt-4">
                    <button type="button" className="w-full rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-sm font-bold text-rose-600 hover:bg-rose-500/15 disabled:opacity-50 dark:text-rose-300" disabled={busy} onClick={() => { setReverseReason(""); setReverseTarget(selectedRequest); }}>
                      <AlertCircle size={15} className="mr-2 inline" />{copy.reverseApproval}
                    </button>
                  </div>
                )}
              </div>
              <div className="flex min-h-[420px] flex-col border-t border-slate-500/15 lg:min-h-0 lg:border-l lg:border-t-0">
                <div className="flex items-center gap-2 border-b border-slate-500/15 p-4 font-bold"><MessageCircle size={17} className="text-emerald-500" />{copy.chat}</div>
                <div className="flex-1 space-y-3 overflow-y-auto p-4">
                  {chatLoading ? <div className="flex justify-center py-10"><Loader2 className="animate-spin text-emerald-500" /></div> : messages.length === 0 ? <p className={`py-10 text-center text-sm ${muted}`}>{copy.noMessages}</p> : messages.map((msg) => (
                    <div key={msg.id} className={`max-w-[90%] rounded-2xl p-3 text-sm ${msg.sender_id === selectedRequest.submitted_by ? (darkMode ? "bg-slate-800" : "bg-slate-100") : "ml-auto bg-emerald-600 text-white"}`}>
                      <div className="mb-1 flex justify-between gap-3 text-[10px] font-bold opacity-70"><span>{msg.sender_name}</span><span>{new Date(msg.created_at).toLocaleString()}</span></div>
                      <p className="whitespace-pre-wrap break-words">{msg.message}</p>
                    </div>
                  ))}
                </div>
                <form onSubmit={sendMessage} className="flex gap-2 border-t border-slate-500/15 p-3">
                  <input className={inputClass} value={messageText} onChange={(e) => setMessageText(e.target.value)} placeholder={copy.write} />
                  <button className={buttonPrimary} disabled={busy || !messageText.trim()}><Send size={16} />{copy.send}</button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Billing;
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Sparkles, RefreshCw, Loader2, Search, FileText,
  CheckCircle2, AlertCircle, X
} from "lucide-react";
import { useApp } from "../../contexts/appContext";
import { supabase } from "../../lib/supabase";

type SubscriptionRow = {
  id: string;
  business_id: string;
  plan_name: string;
  amount: number;
  currency: string;
  status: string;
  start_date: string | null;
  end_date: string | null;
  created_at: string;
  payment_method: string | null;
  transaction_id: string | null;
  business?: { id?: string; name?: string; email?: string };
};

export const ActiveSubscriptions: React.FC = () => {
  const { darkMode, language } = useApp();
  const lang = language === "en" || language === "am" ? language : "so";

  const copy = {
    en: {
      title: "Active Subscriptions",
      subtitle: "Monitor all active and historical business subscriptions.",
      refresh: "Refresh",
      search: "Search business, plan or transaction...",
      all: "All",
      active: "Active",
      expired: "Expired",
      cancelled: "Cancelled",
      business: "Business",
      plan: "Plan",
      amount: "Amount",
      method: "Payment Method",
      status: "Status",
      start: "Start Date",
      end: "End Date",
      empty: "No subscription records found.",
      note: "Approved subscription records are shown here. Payment requests are managed in Billing.",
    },
    so: {
      title: "Rukunnada Firfircoon",
      subtitle: "La soco dhammaan rukunnada firfircoon iyo taariikhda ganacsiyada.",
      refresh: "Cusbooneysii",
      search: "Raadi ganacsi, qorshe ama transaction...",
      all: "Dhammaan",
      active: "Firfircoon",
      expired: "Dhacay",
      cancelled: "La joojiyey",
      business: "Ganacsi",
      plan: "Qorshe",
      amount: "Lacag",
      method: "Habka Lacag-bixinta",
      status: "Xaalad",
      start: "Bilowga",
      end: "Dhammaadka",
      empty: "Wax rukun ah lama helin.",
      note: "Halkan waxaa ka muuqda rukunnada la ansixiyey. Codsiyada lacag-bixinta waxaa lagu maamulaa Billing.",
    },
    am: {
      title: "ንቁ ደንበኝነቶች",
      subtitle: "ሁሉንም ንቁ እና ያለፉ የንግድ ደንበኝነቶችን ይከታተሉ።",
      refresh: "አድስ",
      search: "ንግድ፣ እቅድ ወይም ግብይት ፈልግ...",
      all: "ሁሉም",
      active: "ንቁ",
      expired: "ጊዜው ያለፈበት",
      cancelled: "የተሰረዘ",
      business: "ንግድ",
      plan: "እቅድ",
      amount: "መጠን",
      method: "የክፍያ ዘዴ",
      status: "ሁኔታ",
      start: "መጀመሪያ",
      end: "መጨረሻ",
      empty: "ምንም የደንበኝነት መዝገብ አልተገኘም።",
      note: "የጸደቁ የደንበኝነት መዝገቦች እዚህ ይታያሉ።",
    },
  }[lang];

  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState<SubscriptionRow[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const darkPanel = darkMode
    ? "bg-slate-900/50 border-slate-800 text-white"
    : "bg-white/80 border-slate-200 text-slate-900";
  const inputClass = `w-full rounded-xl border px-3 py-2.5 text-sm outline-none ${
    darkMode
      ? "bg-slate-950 border-slate-700 text-white focus:border-emerald-500"
      : "bg-white border-slate-200 text-slate-900 focus:border-emerald-500"
  }`;
  const muted = darkMode ? "text-slate-400" : "text-slate-500";
  const buttonSecondary = `inline-flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold ${
    darkMode ? "border-slate-700 hover:bg-slate-800" : "border-slate-200 hover:bg-slate-50"
  }`;

  const fetchSubscriptions = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("subscriptions")
        .select("id,business_id,plan_name,amount,currency,status,start_date,end_date,created_at,payment_method,transaction_id")
        .order("created_at", { ascending: false })
        .limit(300);
      if (error) throw error;

      const list = data || [];
      const businessIds = [...new Set(list.map((x: any) => x.business_id).filter(Boolean))];
      const businessResult = businessIds.length
        ? await supabase.from("businesses").select("id,name,email").in("id", businessIds)
        : ({ data: [], error: null } as any);
      if (businessResult.error) throw businessResult.error;
      const businessMap = new Map((businessResult.data || []).map((x: any) => [x.id, x]));

      setRows(list.map((x: any) => ({ ...x, business: businessMap.get(x.business_id) })));
    } catch (error: any) {
      setToast({ message: error?.message || "Failed to load subscriptions.", type: "error" });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchSubscriptions();
  }, [fetchSubscriptions]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      const matchesText =
        !q ||
        [r.business?.name, r.business?.email, r.plan_name, r.transaction_id, r.payment_method]
          .some((v) => String(v || "").toLowerCase().includes(q));
      const matchesStatus = statusFilter === "all" || r.status === statusFilter;
      return matchesText && matchesStatus;
    });
  }, [rows, search, statusFilter]);

  const statusBadge = (status: string) => {
    const isOk = status === "active" || status === "approved";
    const isBad = status === "cancelled" || status === "rejected" || status === "expired";
    return (
      <span
        className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-bold capitalize ${
          isOk
            ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-500"
            : isBad
              ? "border-rose-500/20 bg-rose-500/10 text-rose-500"
              : "border-amber-500/20 bg-amber-500/10 text-amber-500"
        }`}
      >
        {status}
      </span>
    );
  };

  return (
    <div
      className={`relative min-h-screen overflow-hidden p-4 font-sans transition-colors duration-300 sm:p-6 md:p-8 ${
        darkMode ? "bg-[#0B1120] text-[#F8FAFC]" : "bg-[#F8FAFC] text-[#0F172A]"
      }`}
    >
      {toast && (
        <div className="fixed right-3 top-3 z-[300] w-[calc(100%-1.5rem)] max-w-sm sm:right-5 sm:top-5">
          <div className="flex items-start gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-rose-700 shadow-2xl backdrop-blur-xl dark:text-rose-300">
            {toast.type === "success" ? <CheckCircle2 size={19} className="mt-0.5 shrink-0" /> : <AlertCircle size={19} className="mt-0.5 shrink-0" />}
            <p className="min-w-0 flex-1 break-words text-sm font-semibold">{toast.message}</p>
            <button type="button" onClick={() => setToast(null)} className="shrink-0 rounded-lg p-1 hover:bg-black/5">
              <X size={16} />
            </button>
          </div>
        </div>
      )}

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
          <button className={buttonSecondary} onClick={() => void fetchSubscriptions()} disabled={loading}>
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            {copy.refresh}
          </button>
        </header>

        <section className={`overflow-hidden rounded-2xl border shadow-xl backdrop-blur-xl ${darkPanel}`}>
          <div className="flex flex-col gap-3 border-b border-slate-500/15 p-4 md:flex-row">
            <div className="relative flex-1">
              <Search size={16} className={`absolute left-3 top-1/2 -translate-y-1/2 ${muted}`} />
              <input className={`${inputClass} pl-9`} value={search} onChange={(e) => setSearch(e.target.value)} placeholder={copy.search} />
            </div>
            <select className={`${inputClass} md:max-w-48`} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="all">{copy.all}</option>
              <option value="active">{copy.active}</option>
              <option value="expired">{copy.expired}</option>
              <option value="cancelled">{copy.cancelled}</option>
            </select>
          </div>

          <div className={`border-b border-slate-500/10 px-4 py-2.5 text-xs ${muted}`}>{copy.note}</div>

          {loading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="animate-spin text-emerald-500" size={34} />
            </div>
          ) : filtered.length === 0 ? (
            <div className={`p-12 text-center ${muted}`}>
              <FileText size={36} className="mx-auto mb-3 opacity-50" />
              {copy.empty}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className={darkMode ? "bg-slate-950/60 text-slate-400" : "bg-slate-50 text-slate-500"}>
                  <tr>
                    {[copy.business, copy.plan, copy.amount, copy.method, copy.status, copy.start, copy.end].map((x) => (
                      <th key={x} className="px-4 py-3 text-xs font-bold uppercase tracking-wide">{x}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-500/10">
                  {filtered.map((h) => (
                    <tr key={h.id} className={darkMode ? "hover:bg-slate-800/40" : "hover:bg-slate-50"}>
                      <td className="px-4 py-3 font-semibold">{h.business?.name || h.business_id}</td>
                      <td className="px-4 py-3">{h.plan_name}</td>
                      <td className="px-4 py-3 font-bold tabular-nums">
                        {Number(h.amount).toLocaleString()} {h.currency || "ETB"}
                      </td>
                      <td className="px-4 py-3">{h.payment_method || "—"}</td>
                      <td className="px-4 py-3">{statusBadge(h.status)}</td>
                      <td className="px-4 py-3 text-xs">{h.start_date ? new Date(h.start_date).toLocaleDateString() : "—"}</td>
                      <td className="px-4 py-3 text-xs">{h.end_date ? new Date(h.end_date).toLocaleDateString() : "Lifetime / —"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default ActiveSubscriptions;
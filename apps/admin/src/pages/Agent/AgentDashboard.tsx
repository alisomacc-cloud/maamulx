import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Coins,
  CreditCard,
  Gift,
  RefreshCw,
  Sparkles,
  TrendingUp,
  Wallet,
  AlertCircle,
  Copy,
  Users,
} from "lucide-react";

import { useApp } from "../../contexts/appContext";
import { supabase } from "../../lib/supabase";
import { CustomLoader } from "../../components/CustomLoader";

interface Agent {
  id: number;
  full_name: string;
  referral_code: string;
  username?: string | null;
  email?: string | null;
  phone?: string | null;
}

interface Business {
  id: string;
  name: string;
  business_type?: string | null;
  status?: string | null;
  created_at?: string | null;
}

interface Commission {
  id: string;
  business_id: string;
  payment_amount: number;
  commission_amount: number;
  commission_rate: number;
  currency: string;
  status: string;
  created_at: string;
}

interface Payout {
  id: string;
  payout_reference: string;
  amount: number;
  currency: string;
  payment_method: string;
  status: string;
  requested_at: string;
  paid_at?: string | null;
}

interface DashboardData {
  agent: Agent;
  businesses: Business[];
  commissions: Commission[];
  payouts: Payout[];
  updatedAt: number;
}

const CACHE_DURATION = 2 * 60 * 1000;

const money = (amount: number, currency = "ETB") => {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency || "ETB",
      maximumFractionDigits: 2,
    }).format(Number(amount || 0));
  } catch {
    return `${Number(amount || 0).toFixed(2)} ${currency || "ETB"}`;
  }
};

const dateFormat = (date?: string | null) => {
  if (!date) return "—";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleDateString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const statusStyle = (status?: string) => {
  const value = (status || "").toLowerCase();

  if (["approved", "paid", "active"].includes(value)) {
    return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";
  }

  if (["pending"].includes(value)) {
    return "bg-amber-500/10 text-amber-500 border-amber-500/20";
  }

  if (["reversed", "rejected", "inactive"].includes(value)) {
    return "bg-red-500/10 text-red-500 border-red-500/20";
  }

  return "bg-slate-500/10 text-slate-400 border-slate-500/20";
};

const AgentDashboard: React.FC = () => {
  const { darkMode, language } = useApp();

  const isSomali = language === "so";
  const isAmharic = language === "am";

  const labels = useMemo(
    () => ({
      subtitle: isSomali ? "Agent Portal" : isAmharic ? "የወኪል ፖርታል" : "Agent Portal",
      welcome: isSomali ? "Ku soo dhowow" : isAmharic ? "እንኳን ደህና መጡ" : "Welcome back",
      overview: isSomali
        ? "Halkan kala soco waxqabadkaaga iyo dakhligaaga."
        : isAmharic
        ? "ሪፈራሎችዎን፣ ኮሚሽኖችዎን እና ክፍያዎችዎን ይከታተሉ።"
        : "Track your referrals, commissions and payouts.",
      businesses: isSomali ? "Ganacsiyada" : isAmharic ? "ንግዶቼ" : "My Businesses",
      commission: isSomali ? "Commission-ka La Ansixiyey" : isAmharic ? "የጸደቀ ኮሚሽን" : "Approved Commission",
      pending: isSomali ? "Commission Sugaya" : isAmharic ? "በመጠባበቅ ላይ" : "Pending Commission",
      payouts: isSomali ? "Lacagaha La Bixiyey" : isAmharic ? "ጠቅላላ የተከፈለ" : "Total Paid",
      referral: isSomali ? "Referral Code-kaaga" : isAmharic ? "የሪፈራል ኮድዎ" : "Your Referral Code",
      copy: isSomali ? "Nuqul ka samee" : isAmharic ? "ኮድ ቅዳ" : "Copy Code",
      recentBusinesses: isSomali ? "Ganacsiyadii Ugu Dambeeyey" : isAmharic ? "የቅርብ ጊዜ ንግዶች" : "Recent Businesses",
      recentCommissions: isSomali ? "Commission-yadii Ugu Dambeeyey" : isAmharic ? "የቅርብ ጊዜ ኮሚሽኖች" : "Recent Commissions",
      recentPayouts: isSomali ? "Lacag-bixinnadii Ugu Dambeeyey" : isAmharic ? "የቅርብ ጊዜ ክፍያዎች" : "Recent Payouts",
      refresh: isSomali ? "Cusboonaysii" : isAmharic ? "አድስ" : "Refresh",
      loading: isSomali ? "Dashboard-ka ayaa la diyaarinayaa..." : isAmharic ? "ዳሽቦርድ በመጫን ላይ..." : "Loading Agent Dashboard...",
      noBusinesses: isSomali ? "Weli ganacsi referral ah lama helin." : isAmharic ? "እስካሁን የተመከሩ ንግዶች የሉም።" : "No referred businesses yet.",
      noCommissions: isSomali ? "Weli commission lama helin." : isAmharic ? "እስካሁን ኮሚሽን የለም።" : "No commissions yet.",
      noPayouts: isSomali ? "Weli lacag-bixin lama helin." : isAmharic ? "እስካሁን ክፍያ የለም።" : "No payouts yet.",
      lastUpdated: isSomali ? "Markii ugu dambaysay" : isAmharic ? "የመጨረሻ ዝመና" : "Last updated",
      offline: isSomali ? "Internet ma jiro. Xogta kaydsan ayaa muuqata." : isAmharic ? "ከመስመር ውጭ ነዎት። የተቀመጠ መረጃ እየታየ ነው።" : "You are offline. Showing cached data.",
      error: isSomali ? "Xogta dashboard-ka lama soo qaadi karin." : isAmharic ? "የዳሽቦርድ መረጃ መጫን አልተቻለም።" : "Could not load dashboard data.",
      copied: isSomali ? "Referral code waa la koobiyey." : isAmharic ? "ኮድ ተቀድቷል።" : "Referral code copied.",
      commissionRate: isSomali ? "Heerka Commission-ka" : isAmharic ? "የኮሚሽን መጠን" : "Commission Rate",
      totalReferrals: isSomali ? "Wadarta Referral-yada" : isAmharic ? "ጠቅላላ ሪፈራሎች" : "Total Referrals",
      payoutRequests: isSomali ? "Codsiyada Lacag-bixinta" : isAmharic ? "የክፍያ ጥያቄዎች" : "Payout Requests",
      date: isSomali ? "Taariikh" : "Date",
      payment: isSomali ? "Lacag-bixin" : "Payment",
      rate: isSomali ? "Heer" : "Rate",
      status: isSomali ? "Xaalad" : "Status",
    }),
    [isSomali, isAmharic]
  );

  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const dashboardRef = useRef<DashboardData | null>(null);
  dashboardRef.current = dashboard;

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [offline, setOffline] = useState(!navigator.onLine);
  const [copied, setCopied] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);

  const cacheKey = useCallback((userId: string) => `maamulx_agent_dashboard_${userId}`, []);

  const readCache = useCallback(
    (userId: string): DashboardData | null => {
      try {
        const stored = localStorage.getItem(cacheKey(userId));
        if (!stored) return null;
        const parsed = JSON.parse(stored) as DashboardData;
        if (
          !parsed?.agent ||
          !Array.isArray(parsed.businesses) ||
          !Array.isArray(parsed.commissions) ||
          !Array.isArray(parsed.payouts)
        ) {
          return null;
        }
        return parsed;
      } catch (err) {
        console.error("Agent dashboard cache error:", err);
        return null;
      }
    },
    [cacheKey]
  );

  const writeCache = useCallback(
    (userId: string, data: DashboardData) => {
      try {
        localStorage.setItem(cacheKey(userId), JSON.stringify(data));
      } catch (err) {
        console.warn("Could not save Agent dashboard cache:", err);
      }
    },
    [cacheKey]
  );

  const fetchDashboard = useCallback(
    async (force = false) => {
      try {
        setError("");

        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();

        if (sessionError) throw sessionError;
        if (!session?.user) throw new Error("Agent session lama helin.");

        const userId = session.user.id;
        const cached = readCache(userId);

        if (cached) {
          setDashboard(cached);
          setLastUpdated(cached.updatedAt);

          if (Date.now() - cached.updatedAt < CACHE_DURATION && !force) {
            setLoading(false);
            return;
          }
        }

        const { data: agent, error: agentError } = await supabase
          .from("platform_agents")
          .select("id, full_name, referral_code, username, email, phone, is_active")
          .eq("user_id", userId)
          .maybeSingle();

        if (agentError) throw agentError;
        if (!agent || !agent.is_active) {
          throw new Error("Agent account-ka lama helin ama waa inactive.");
        }

        const [referralsResult, commissionsResult, payoutsResult] = await Promise.all([
          supabase
            .from("business_referrals")
            .select("business_id, agent_id, created_at")
            .eq("agent_id", agent.id)
            .order("created_at", { ascending: false }),

          supabase
            .from("agent_commissions")
            .select("id, business_id, payment_amount, commission_amount, commission_rate, currency, status, created_at")
            .eq("agent_id", agent.id)
            .order("created_at", { ascending: false }),

          supabase
            .from("agent_payouts")
            .select("id, payout_reference, amount, currency, payment_method, status, requested_at, paid_at")
            .eq("agent_id", agent.id)
            .order("requested_at", { ascending: false }),
        ]);

        if (referralsResult.error) throw referralsResult.error;
        if (commissionsResult.error) throw commissionsResult.error;
        if (payoutsResult.error) throw payoutsResult.error;

        const referrals = referralsResult.data || [];
        const commissions = (commissionsResult.data || []) as Commission[];
        const payouts = (payoutsResult.data || []) as Payout[];

        const businessIds = [
          ...new Set(referrals.map((referral) => referral.business_id).filter(Boolean)),
        ];

        let businesses: Business[] = [];
        if (businessIds.length > 0) {
          const { data: businessData, error: businessError } = await supabase
            .from("businesses")
            .select("id, name, business_type, status, created_at")
            .in("id", businessIds);

          if (businessError) throw businessError;
          businesses = (businessData || []) as Business[];
        }

        const result: DashboardData = {
          agent: agent as Agent,
          businesses,
          commissions,
          payouts,
          updatedAt: Date.now(),
        };

        setDashboard(result);
        setLastUpdated(result.updatedAt);
        writeCache(userId, result);
      } catch (err: any) {
        console.error("Agent Dashboard Error:", err);
        setError(err?.message || labels.error);

        if (!dashboardRef.current) {
          const {
            data: { session },
          } = await supabase.auth.getSession();

          if (session?.user) {
            const cached = readCache(session.user.id);
            if (cached) {
              setDashboard(cached);
              setLastUpdated(cached.updatedAt);
            }
          }
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [labels.error, readCache, writeCache]
  );

  useEffect(() => {
    setLoading(true);
    void fetchDashboard(false);

    const handleOnline = () => {
      setOffline(false);
      void fetchDashboard(true);
    };
    const handleOffline = () => setOffline(true);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [fetchDashboard]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchDashboard(true);
  };

  const handleCopyReferral = async () => {
    if (!dashboard?.agent?.referral_code) return;
    try {
      await navigator.clipboard.writeText(dashboard.agent.referral_code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Copy failed:", err);
    }
  };

  const stats = useMemo(() => {
    const commissions = dashboard?.commissions || [];
    const payouts = dashboard?.payouts || [];

    const approvedCommission = commissions
      .filter((item) => item.status?.toLowerCase() === "approved")
      .reduce((sum, item) => sum + Number(item.commission_amount || 0), 0);

    const pendingCommission = commissions
      .filter((item) => item.status?.toLowerCase() === "pending")
      .reduce((sum, item) => sum + Number(item.commission_amount || 0), 0);

    const paidPayouts = payouts
      .filter((item) => item.status?.toLowerCase() === "paid")
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);

    const pendingPayouts = payouts.filter((item) =>
      ["pending", "approved"].includes(item.status?.toLowerCase())
    ).length;

    const pendingCommissionCount = commissions.filter(
      (c) => c.status?.toLowerCase() === "pending"
    ).length;

    const currencies = commissions[0]?.currency || payouts[0]?.currency || "ETB";

    return {
      approvedCommission,
      pendingCommission,
      paidPayouts,
      pendingPayouts,
      pendingCommissionCount,
      currencies,
      referrals: dashboard?.businesses.length || 0,
    };
  }, [dashboard]);

  const cardClass = darkMode
    ? "bg-slate-900/70 border-emerald-500/20 shadow-[0_12px_36px_-18px_rgba(16,185,129,0.28)]"
    : "bg-white/85 border-emerald-500/20 shadow-[0_12px_32px_-16px_rgba(15,23,42,0.12)]";

  const mutedText = darkMode ? "text-slate-400" : "text-slate-500";
  const headingText = darkMode ? "text-white" : "text-slate-900";

  if (loading && !dashboard) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center px-4 ${
          darkMode ? "bg-[#0B1120]" : "bg-[#F8FAFC]"
        }`}
      >
        <CustomLoader message={labels.loading} />
      </div>
    );
  }

  if (!dashboard) {
    return (
      <div
        className={`min-h-screen p-4 sm:p-6 flex items-center justify-center ${
          darkMode ? "bg-[#0B1120] text-white" : "bg-[#F8FAFC] text-slate-900"
        }`}
      >
        <div className="max-w-md w-full rounded-2xl border border-red-500/25 bg-red-500/5 p-6 text-center backdrop-blur-xl">
          <AlertCircle className="mx-auto text-red-500 mb-3" size={34} />
          <h2 className="font-bold text-lg mb-2">{labels.error}</h2>
          <p className="text-sm text-slate-500 mb-5">{error}</p>
          <button
            type="button"
            onClick={handleRefresh}
            className="w-full sm:w-auto px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition"
          >
            {labels.refresh}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative min-h-screen px-3 py-4 sm:px-5 sm:py-6 md:px-8 md:py-8 transition-colors duration-300 overflow-x-clip font-sans ${
        darkMode ? "bg-[#0B1120] text-[#F8FAFC]" : "bg-[#F8FAFC] text-[#0F172A]"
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
            <div className="absolute top-[15%] -left-[100px] w-[260px] h-[260px] rounded-full bg-[#D1FAE5] opacity-80 blur-[4px]" />
            <div className="absolute top-[18%] -right-[80px] w-[220px] h-[220px] rounded-full bg-[#D1FAE5] opacity-80 blur-[4px]" />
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
              darkMode ? "rgba(255, 255, 255, 0.07)" : "rgba(15, 23, 42, 0.035)"
            } 1.4px, transparent 1.4px)`,
            backgroundSize: "28px 28px",
          }}
        />

        <svg className="w-full h-full" viewBox="0 0 1440 900" preserveAspectRatio="none" fill="none">
          <defs>
            <linearGradient id="waveRibbonGrad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.2" />
              <stop offset="35%" stopColor="#34D399" stopOpacity="1" />
              <stop offset="70%" stopColor="#10B981" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#059669" stopOpacity="0.2" />
            </linearGradient>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation={darkMode ? "6" : "2"} result="blur" />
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
            <path d="M-50 805 C 300 805, 550 870, 850 825 C 1150 780, 1350 535, 1500 365" opacity="0.7" />
            <path d="M-50 790 C 300 790, 550 860, 850 810 C 1150 760, 1350 520, 1500 350" opacity="0.4" />
          </g>
        </svg>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto space-y-4 sm:space-y-6">
        {/* Header */}
        <div
          className={`flex flex-col lg:flex-row lg:items-center justify-between gap-4 backdrop-blur-xl border p-4 sm:p-6 rounded-2xl shadow-2xl ${cardClass}`}
        >
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-[11px] font-bold tracking-wider uppercase mb-2.5">
              <Sparkles size={13} />
              {labels.subtitle}
            </div>

            <h1 className={`text-xl sm:text-3xl font-black tracking-tight truncate ${headingText}`}>
              {labels.welcome}, {dashboard.agent.full_name?.split(" ")[0] || "Agent"}!
            </h1>

            <p className={`text-xs sm:text-sm mt-1.5 ${mutedText}`}>{labels.overview}</p>

            <div className={`flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-3 text-xs ${mutedText}`}>
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays size={13} />
                {labels.lastUpdated}: {lastUpdated ? new Date(lastUpdated).toLocaleTimeString() : "—"}
              </span>

              {offline && (
                <span className="inline-flex items-center gap-1.5 text-amber-500 font-medium">
                  <AlertCircle size={13} />
                  {labels.offline}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="w-full lg:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] disabled:opacity-60 text-white text-sm font-semibold shadow-lg shadow-emerald-500/25 transition touch-manipulation shrink-0"
          >
            <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
            {refreshing ? labels.loading : labels.refresh}
          </button>
        </div>

        {error && (
          <div className="flex items-start sm:items-center gap-3 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-500 text-xs sm:text-sm">
            <AlertCircle size={18} className="shrink-0 mt-0.5 sm:mt-0" />
            <span className="break-words">{error}</span>
          </div>
        )}

        {/* Referral Code */}
        <div
          className={`relative overflow-hidden backdrop-blur-xl border rounded-2xl p-4 sm:p-6 ${cardClass}`}
        >
          <div className="absolute right-[-20px] top-[-50px] w-48 h-48 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />

          <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-emerald-500 text-xs uppercase font-bold tracking-wider mb-1.5">
                <Gift size={15} />
                {labels.referral}
              </div>

              <p className={`text-xl sm:text-3xl font-black tracking-widest break-all ${headingText}`}>
                {dashboard.agent.referral_code || "—"}
              </p>

              {(dashboard.agent.username || dashboard.agent.email) && (
                <p className={`text-xs mt-1.5 truncate ${mutedText}`}>
                  {dashboard.agent.username || dashboard.agent.email}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={handleCopyReferral}
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white text-sm font-semibold transition shadow-lg shadow-emerald-500/20 touch-manipulation shrink-0"
            >
              {copied ? <CheckCircle2 size={16} /> : <Copy size={16} />}
              {copied ? labels.copied : labels.copy}
            </button>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
          <StatCard
            title={labels.businesses}
            value={stats.referrals.toLocaleString()}
            icon={<Building2 size={20} />}
            subtitle={labels.totalReferrals}
            darkMode={darkMode}
            color="emerald"
          />
          <StatCard
            title={labels.commission}
            value={money(stats.approvedCommission, stats.currencies)}
            icon={<Coins size={20} />}
            subtitle={labels.commissionRate}
            darkMode={darkMode}
            color="blue"
          />
          <StatCard
            title={labels.pending}
            value={money(stats.pendingCommission, stats.currencies)}
            icon={<Clock3 size={20} />}
            subtitle={`${stats.pendingCommissionCount} pending`}
            darkMode={darkMode}
            color="amber"
          />
          <StatCard
            title={labels.payouts}
            value={money(stats.paidPayouts, stats.currencies)}
            icon={<Wallet size={20} />}
            subtitle={`${stats.pendingPayouts} ${labels.payoutRequests}`}
            darkMode={darkMode}
            color="purple"
          />
        </div>

        {/* Additional Overview */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <div className={`rounded-2xl border backdrop-blur-xl p-4 sm:p-5 ${cardClass}`}>
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className={`text-xs sm:text-sm truncate ${mutedText}`}>{labels.totalReferrals}</p>
                <h3 className={`text-xl sm:text-2xl font-black mt-1.5 ${headingText}`}>{stats.referrals}</h3>
              </div>
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
                <Users size={20} />
              </div>
            </div>
          </div>

          <div className={`rounded-2xl border backdrop-blur-xl p-4 sm:p-5 ${cardClass}`}>
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className={`text-xs sm:text-sm truncate ${mutedText}`}>{labels.payoutRequests}</p>
                <h3 className={`text-xl sm:text-2xl font-black mt-1.5 ${headingText}`}>{stats.pendingPayouts}</h3>
              </div>
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center shrink-0">
                <CreditCard size={20} />
              </div>
            </div>
          </div>
        </div>

        {/* Recent Businesses */}
        <div className={`rounded-2xl border backdrop-blur-xl overflow-hidden ${cardClass}`}>
          <SectionHeader
            icon={<Building2 size={18} />}
            title={labels.recentBusinesses}
            count={dashboard.businesses.length}
            darkMode={darkMode}
          />

          {dashboard.businesses.length === 0 ? (
            <EmptyState text={labels.noBusinesses} darkMode={darkMode} />
          ) : (
            <div className="divide-y divide-slate-500/10">
              {dashboard.businesses.slice(0, 5).map((business) => (
                <div
                  key={business.id}
                  className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 sm:py-4 hover:bg-emerald-500/5 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
                      <Building2 size={18} />
                    </div>
                    <div className="min-w-0">
                      <p className={`font-semibold text-sm truncate ${headingText}`}>{business.name}</p>
                      <p className={`text-xs mt-0.5 truncate ${mutedText}`}>
                        {business.business_type || "Business"} · {dateFormat(business.created_at)}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`px-2.5 sm:px-3 py-1 rounded-lg border text-[11px] sm:text-xs font-semibold shrink-0 ${statusStyle(
                      business.status
                    )}`}
                  >
                    {business.status || "Registered"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Commissions (Mobile Cards + Desktop Table) */}
        <div className={`rounded-2xl border backdrop-blur-xl overflow-hidden ${cardClass}`}>
          <SectionHeader
            icon={<TrendingUp size={18} />}
            title={labels.recentCommissions}
            count={dashboard.commissions.length}
            darkMode={darkMode}
          />

          {dashboard.commissions.length === 0 ? (
            <EmptyState text={labels.noCommissions} darkMode={darkMode} />
          ) : (
            <>
              <div className="md:hidden divide-y divide-slate-500/10">
                {dashboard.commissions.slice(0, 6).map((commission) => (
                  <div key={commission.id} className="p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-base font-black text-emerald-500">
                        {money(commission.commission_amount, commission.currency)}
                      </span>
                      <span
                        className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold ${statusStyle(
                          commission.status
                        )}`}
                      >
                        {commission.status}
                      </span>
                    </div>
                    <div className={`flex items-center justify-between text-xs ${mutedText}`}>
                      <span>
                        {labels.payment}: {money(commission.payment_amount, commission.currency)}
                      </span>
                      <span>
                        {labels.rate}: {commission.commission_rate}% · {dateFormat(commission.created_at)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr
                      className={`text-xs uppercase tracking-wider border-b ${
                        darkMode
                          ? "bg-slate-950/40 border-slate-800 text-slate-400"
                          : "bg-slate-100/70 border-slate-200 text-slate-500"
                      }`}
                    >
                      <th className="px-5 py-4">{labels.date}</th>
                      <th className="px-5 py-4">{labels.payment}</th>
                      <th className="px-5 py-4">Commission</th>
                      <th className="px-5 py-4">{labels.rate}</th>
                      <th className="px-5 py-4">{labels.status}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-500/10 text-sm">
                    {dashboard.commissions.slice(0, 6).map((commission) => (
                      <tr key={commission.id} className="hover:bg-emerald-500/5 transition-colors">
                        <td className={`px-5 py-4 ${mutedText}`}>{dateFormat(commission.created_at)}</td>
                        <td className={`px-5 py-4 ${headingText}`}>
                          {money(commission.payment_amount, commission.currency)}
                        </td>
                        <td className="px-5 py-4 font-bold text-emerald-500">
                          {money(commission.commission_amount, commission.currency)}
                        </td>
                        <td className={`px-5 py-4 ${mutedText}`}>{commission.commission_rate}%</td>
                        <td className="px-5 py-4">
                          <span
                            className={`px-3 py-1 rounded-lg border text-xs font-semibold ${statusStyle(
                              commission.status
                            )}`}
                          >
                            {commission.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        {/* Recent Payouts */}
        <div className={`rounded-2xl border backdrop-blur-xl overflow-hidden ${cardClass}`}>
          <SectionHeader
            icon={<Wallet size={18} />}
            title={labels.recentPayouts}
            count={dashboard.payouts.length}
            darkMode={darkMode}
          />

          {dashboard.payouts.length === 0 ? (
            <EmptyState text={labels.noPayouts} darkMode={darkMode} />
          ) : (
            <div className="divide-y divide-slate-500/10">
              {dashboard.payouts.slice(0, 5).map((payout) => (
                <div
                  key={payout.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 px-4 sm:px-6 py-3.5 sm:py-4 hover:bg-emerald-500/5 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center shrink-0">
                      <Wallet size={18} />
                    </div>
                    <div className="min-w-0">
                      <p className={`font-semibold text-sm truncate ${headingText}`}>
                        {payout.payout_reference || "Payout"}
                      </p>
                      <p className={`text-xs mt-0.5 truncate ${mutedText}`}>
                        {payout.payment_method || "Payment"} · {dateFormat(payout.requested_at)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 pl-[52px] sm:pl-0">
                    <span className={`font-bold text-sm ${headingText}`}>
                      {money(payout.amount, payout.currency)}
                    </span>
                    <span
                      className={`px-2.5 sm:px-3 py-1 rounded-lg border text-[11px] sm:text-xs font-semibold ${statusStyle(
                        payout.status
                      )}`}
                    >
                      {payout.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className={`text-center text-xs py-2 ${mutedText}`}>MaamulX Agent Portal · Dashboard</div>
      </div>
    </div>
  );
};

interface StatCardProps {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ReactNode;
  darkMode: boolean;
  color: "emerald" | "blue" | "amber" | "purple";
}

const StatCard: React.FC<StatCardProps> = ({ title, value, subtitle, icon, darkMode, color }) => {
  const colors = {
    emerald: "text-emerald-500 bg-emerald-500/10",
    blue: "text-blue-500 bg-blue-500/10",
    amber: "text-amber-500 bg-amber-500/10",
    purple: "text-purple-500 bg-purple-500/10",
  };

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border backdrop-blur-xl p-3.5 sm:p-5 transition-all hover:-translate-y-0.5 ${
        darkMode
          ? "bg-slate-900/70 border-emerald-500/15"
          : "bg-white/85 border-emerald-500/20 shadow-sm"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className={`text-xs sm:text-sm font-medium truncate ${darkMode ? "text-slate-400" : "text-slate-500"}`}>
            {title}
          </p>
          <h3
            className={`text-base sm:text-2xl font-black mt-2 break-words ${
              darkMode ? "text-white" : "text-slate-900"
            }`}
          >
            {value}
          </h3>
          <p className={`text-[11px] sm:text-xs mt-1.5 truncate ${darkMode ? "text-slate-500" : "text-slate-400"}`}>
            {subtitle}
          </p>
        </div>

        <div className={`w-9 h-9 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center shrink-0 ${colors[color]}`}>
          {icon}
        </div>
      </div>
    </div>
  );
};

const SectionHeader = ({
  icon,
  title,
  count,
  darkMode,
}: {
  icon: React.ReactNode;
  title: string;
  count: number;
  darkMode: boolean;
}) => (
  <div
    className={`flex items-center justify-between gap-3 p-4 sm:px-6 sm:py-5 border-b ${
      darkMode ? "border-slate-800" : "border-slate-200"
    }`}
  >
    <h2 className={`flex items-center gap-2 font-bold text-sm sm:text-base min-w-0 ${darkMode ? "text-white" : "text-slate-900"}`}>
      <span className="text-emerald-500 shrink-0">{icon}</span>
      <span className="truncate">{title}</span>
    </h2>

    <span className="text-xs font-semibold px-2.5 sm:px-3 py-1 rounded-lg bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 shrink-0">
      {count}
    </span>
  </div>
);

const EmptyState = ({ text, darkMode }: { text: string; darkMode: boolean }) => (
  <div className={`py-10 px-4 text-center text-sm ${darkMode ? "text-slate-500" : "text-slate-400"}`}>
    <Activity size={25} className="mx-auto mb-3 opacity-50" />
    {text}
  </div>
);

export default AgentDashboard;
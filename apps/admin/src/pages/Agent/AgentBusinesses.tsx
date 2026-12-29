import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Building2,
  Search,
  RefreshCw,
  Users,
  CheckCircle2,
  Clock,
  XCircle,
  AlertCircle,
  CalendarDays,
  Phone,
  Mail,
  Filter,
  Sparkles,
  ChevronDown,
  Copy,
  Tag,
  BriefcaseBusiness,
} from "lucide-react";

import { supabase } from "../../lib/supabase";
import { useApp } from "../../contexts/appContext";
import { CustomLoader } from "../../components/CustomLoader";

// ============================================
// TYPES
// ============================================

interface AgentBusiness {
  id: string;
  name: string;
  slug?: string | null;
  email?: string | null;
  phone?: string | null;
  business_type?: string | null;
  status?: string | null;
  subscription_plan?: string | null;
  subscription_expires_at?: string | null;
  created_at?: string | null;

  referral_code?: string | null;
  referral_source?: string | null;
  referred_at?: string | null;
}

interface AgentBusinessCache {
  savedAt: number;
  agentId: number;
  businesses: AgentBusiness[];
}

type StatusFilter = "all" | "active" | "pending" | "inactive";

// ============================================
// CACHE CONFIGURATION
// ============================================

const CACHE_TTL = 3 * 60 * 1000;

const getCacheKey = (userId: string) =>
  `maamulx_agent_businesses_v1_${userId}`;

const readCache = (userId: string): AgentBusinessCache | null => {
  try {
    const value = localStorage.getItem(getCacheKey(userId));
    if (!value) return null;

    const parsed = JSON.parse(value) as AgentBusinessCache;

    if (
      !parsed ||
      !Array.isArray(parsed.businesses) ||
      typeof parsed.savedAt !== "number" ||
      typeof parsed.agentId !== "number"
    ) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
};

const saveCache = (
  userId: string,
  agentId: number,
  businesses: AgentBusiness[]
) => {
  try {
    const cache: AgentBusinessCache = {
      savedAt: Date.now(),
      agentId,
      businesses,
    };

    localStorage.setItem(getCacheKey(userId), JSON.stringify(cache));
  } catch {
    // App-ku wuu shaqaynayaa haddii localStorage buuxsamo.
  }
};

// ============================================
// HELPERS
// ============================================

const formatDate = (date?: string | null) => {
  if (!date) return "N/A";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "N/A";

  return parsed.toLocaleDateString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const normalizeStatus = (status?: string | null) =>
  (status || "pending").toLowerCase().trim();

const getStatusInfo = (status?: string | null) => {
  const normalized = normalizeStatus(status);

  if (["active", "approved", "verified"].includes(normalized)) {
    return {
      label: "Active",
      icon: CheckCircle2,
      color: "text-emerald-600",
      darkColor: "dark:text-emerald-400",
      bg: "bg-emerald-50 dark:bg-emerald-500/10",
      border: "border-emerald-200 dark:border-emerald-500/20",
    };
  }

  if (["inactive", "suspended", "blocked", "rejected"].includes(normalized)) {
    return {
      label: normalized.charAt(0).toUpperCase() + normalized.slice(1),
      icon: XCircle,
      color: "text-rose-600",
      darkColor: "dark:text-rose-400",
      bg: "bg-rose-50 dark:bg-rose-500/10",
      border: "border-rose-200 dark:border-rose-500/20",
    };
  }

  return {
    label: "Pending",
    icon: Clock,
    color: "text-amber-600",
    darkColor: "dark:text-amber-400",
    bg: "bg-amber-50 dark:bg-amber-500/10",
    border: "border-amber-200 dark:border-amber-500/20",
  };
};

const getPlanLabel = (plan?: string | null) => {
  if (!plan) return "No Plan";

  return plan
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

// ============================================
// MAIN COMPONENT
// ============================================

export default function AgentBusinesses() {
  const { darkMode } = useApp();

  const [businesses, setBusinesses] = useState<AgentBusiness[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("all");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [copiedId, setCopiedId] = useState<string | null>(null);

  // ============================================
  // FETCH DATA
  // ============================================

  const fetchBusinesses = useCallback(
    async (forceRefresh = false) => {
      let hasCachedData = false;

      try {
        setError("");
        setSuccess("");

        if (!businesses.length) {
          setLoading(true);
        } else {
          setRefreshing(true);
        }

        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();

        if (sessionError) throw sessionError;

        const user = session?.user;

        if (!user) {
          throw new Error("Fadlan dib u gal account-kaaga.");
        }

        const cached = readCache(user.id);

        if (cached && !forceRefresh) {
          setBusinesses(cached.businesses);
          hasCachedData = true;

          const cacheIsFresh =
            Date.now() - cached.savedAt < CACHE_TTL;

          if (cacheIsFresh) {
            setLoading(false);
            setRefreshing(false);
            return;
          }
        }

        let agentId: number;

        if (cached && hasCachedData && !forceRefresh) {
          agentId = cached.agentId;
        } else {
          const { data: agent, error: agentError } = await supabase
            .from("platform_agents")
            .select("id, user_id, is_active")
            .eq("user_id", user.id)
            .maybeSingle();

          if (agentError) throw agentError;

          if (!agent) {
            throw new Error("Agent account-ka lama helin.");
          }

          if (!agent.is_active) {
            throw new Error("Agent account-kaagu ma aha active.");
          }

          agentId = Number(agent.id);
        }

        const { data: referrals, error: referralsError } =
          await supabase
            .from("business_referrals")
            .select(
              "id, business_id, referral_code, source, attributed_at, created_at"
            )
            .eq("agent_id", agentId)
            .order("created_at", { ascending: false });

        if (referralsError) throw referralsError;

        const referralRows = referrals || [];

        const businessIds = Array.from(
          new Set(
            referralRows
              .map((item: any) => item.business_id)
              .filter(Boolean)
          )
        );

        let businessRows: any[] = [];

        if (businessIds.length > 0) {
          const { data, error: businessesError } = await supabase
            .from("businesses")
            .select(
              `
                id,
                name,
                slug,
                email,
                phone,
                business_type,
                status,
                subscription_plan,
                subscription_expires_at,
                created_at
              `
            )
            .in("id", businessIds);

          if (businessesError) throw businessesError;

          businessRows = data || [];
        }

        const referralMap = new Map<string, any>();

        referralRows.forEach((referral: any) => {
          if (!referralMap.has(referral.business_id)) {
            referralMap.set(referral.business_id, referral);
          }
        });

        const result: AgentBusiness[] = businessRows.map((business) => {
          const referral = referralMap.get(business.id);

          return {
            ...business,
            referral_code: referral?.referral_code || null,
            referral_source: referral?.source || null,
            referred_at:
              referral?.attributed_at ||
              referral?.created_at ||
              null,
          };
        });

        result.sort((a, b) => {
          const dateA = a.referred_at
            ? new Date(a.referred_at).getTime()
            : 0;

          const dateB = b.referred_at
            ? new Date(b.referred_at).getTime()
            : 0;

          return dateB - dateA;
        });

        setBusinesses(result);
        saveCache(user.id, agentId, result);

        if (forceRefresh) {
          setSuccess("Business-yada si guul leh ayaa loo cusboonaysiiyay.");
        }
      } catch (err: any) {
        console.error("AgentBusinesses error:", err);

        setError(
          err?.message || "Waxaa dhacay qalad markii xogta la soo rarayay."
        );

        if (!hasCachedData) {
          setBusinesses([]);
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [businesses.length]
  );

  useEffect(() => {
    fetchBusinesses();
  }, [fetchBusinesses]);

  // ============================================
  // FILTERS
  // ============================================

  const filteredBusinesses = useMemo(() => {
    return businesses.filter((business) => {
      const query = search.toLowerCase().trim();

      const matchesSearch =
        !query ||
        business.name?.toLowerCase().includes(query) ||
        business.email?.toLowerCase().includes(query) ||
        business.phone?.toLowerCase().includes(query) ||
        business.slug?.toLowerCase().includes(query) ||
        business.referral_code?.toLowerCase().includes(query) ||
        business.business_type?.toLowerCase().includes(query);

      const status = normalizeStatus(business.status);

      let matchesStatus = true;

      if (statusFilter === "active") {
        matchesStatus = ["active", "approved", "verified"].includes(status);
      } else if (statusFilter === "inactive") {
        matchesStatus = [
          "inactive",
          "suspended",
          "blocked",
          "rejected",
        ].includes(status);
      } else if (statusFilter === "pending") {
        matchesStatus = ![
          "active",
          "approved",
          "verified",
          "inactive",
          "suspended",
          "blocked",
          "rejected",
        ].includes(status);
      }

      return matchesSearch && matchesStatus;
    });
  }, [businesses, search, statusFilter]);

  // ============================================
  // STATISTICS
  // ============================================

  const stats = useMemo(() => {
    const active = businesses.filter((business) =>
      ["active", "approved", "verified"].includes(
        normalizeStatus(business.status)
      )
    ).length;

    const inactive = businesses.filter((business) =>
      ["inactive", "suspended", "blocked", "rejected"].includes(
        normalizeStatus(business.status)
      )
    ).length;

    return {
      total: businesses.length,
      active,
      pending: businesses.length - active - inactive,
      inactive,
    };
  }, [businesses]);

  // ============================================
  // COPY REFERRAL CODE
  // ============================================

  const copyReferralCode = async (
    code: string,
    businessId: string
  ) => {
    if (!code) return;

    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(businessId);

      window.setTimeout(() => {
        setCopiedId(null);
      }, 1800);
    } catch {
      setError("Referral code-ka lama copy-garayn.");
    }
  };

  // ============================================
  // LOADER
  // ============================================

  if (loading && businesses.length === 0) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1120] flex items-center justify-center">
        <CustomLoader />
      </div>
    );
  }

  // ============================================
  // UI
  // ============================================

  return (
    <div
      className="
        relative min-h-screen overflow-x-clip
        bg-[#F8FAFC] dark:bg-[#0B1120]
        text-slate-800 dark:text-slate-100
        p-3 sm:p-4 md:p-6
        transition-colors duration-300
      "
    >
      {/* Background Effects copied from PlatformUsers */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {darkMode && (
          <>
            <div 
              className="absolute rounded-full filter blur-[24px] animate-pulse"
              style={{
                bottom: '-720px',
                left: '-150px',
                width: '750px',
                height: '750px',
                background: 'radial-gradient(circle at 50% 50%, rgba(209, 250, 229, 1) 0%, rgba(16, 185, 129, 0.95) 25%, rgba(5, 150, 105, 0.5) 50%, rgba(11, 17, 32, 0) 75%)',
                boxShadow: 'inset -15px 15px 50px rgba(255, 255, 255, 0.8), 0 0 80px rgba(16, 185, 129, 0.6)'
              }}
            />
            <div 
              className="absolute top-[20%] right-[-100px] w-[400px] h-[400px] rounded-full filter blur-[40px] opacity-40"
              style={{
                background: 'radial-gradient(circle, rgba(16, 185, 129, 0.8) 0%, rgba(139, 92, 246, 0.2) 60%, transparent 100%)',
                boxShadow: '0 0 100px rgba(16, 185, 129, 0.4)'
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
            background: `radial-gradient(ellipse 900px 300px at 10% 85%, rgba(16, 185, 129, ${darkMode ? '0.22' : '0.08'}), transparent)`
          }} 
        />
         
        <div 
          className="absolute inset-0" 
          style={{
            backgroundImage: `radial-gradient(${darkMode ? 'rgba(255, 255, 255, 0.07)' : 'rgba(15, 23, 42, 0.035)'} 1.4px, transparent 1.4px)`,
            backgroundSize: '28px 28px'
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
           
          <g filter="url(#glow)" style={{ stroke: 'url(#waveRibbonGrad)', strokeWidth: darkMode ? '2px' : '1.2px', fill: 'none', opacity: darkMode ? 0.95 : 0.65 }}>
            <path d="M-50 820 C 300 820, 550 880, 850 840 C 1150 800, 1350 550, 1500 380" />
            <path d="M-50 805 C 300 805, 550 870, 850 825 C 1150 780, 1350 535, 1500 365" opacity="0.7" />
            <path d="M-50 790 C 300 790, 550 860, 850 810 C 1150 760, 1350 520, 1500 350" opacity="0.4" />
          </g>
        </svg>
      </div>

      <div className="relative z-10 mx-auto max-w-[1600px] space-y-5 sm:space-y-6">
        {/* ================================= */}
        {/* HEADER (SIDIISII HORE) */}
        {/* ================================= */}

        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 text-white shadow-lg shadow-emerald-500/25">
              <Building2 size={25} />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-black tracking-tight sm:text-2xl md:text-3xl">
                  My Businesses
                </h1>

                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  <Sparkles size={11} />
                  Agent Portal
                </span>
              </div>

              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
                Manage and track businesses referred through your agent account.
              </p>
            </div>
          </div>

          <button
            onClick={() => fetchBusinesses(true)}
            disabled={refreshing}
            className="
              inline-flex w-full items-center justify-center gap-2
              rounded-xl bg-emerald-600 px-4 py-3
              text-sm font-bold text-white
              shadow-lg shadow-emerald-600/20
              transition-all hover:bg-emerald-700 active:scale-[0.98]
              disabled:cursor-not-allowed disabled:opacity-60
              touch-manipulation sm:w-auto
            "
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            {refreshing ? "Refreshing..." : "Refresh Data"}
          </button>
        </div>

        {/* ================================= */}
        {/* ALERTS */}
        {/* ================================= */}

        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />

            <div className="flex-1 break-words">{error}</div>

            <button
              onClick={() => setError("")}
              className="text-xs font-bold shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {success && (
          <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300">
            <CheckCircle2 size={18} className="shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {/* ================================= */}
        {/* STATISTICS (GRID-COLS-2 + EXTRA SPAN) */}
        {/* ================================= */}

        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {/* TOTAL */}
          <div className="group relative overflow-hidden rounded-2xl border border-emerald-500/20 bg-white/80 p-3.5 sm:p-5 shadow-sm backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-emerald-500/10 dark:bg-slate-900/60">
            <div className="absolute -right-5 -top-5 h-24 w-24 rounded-full bg-emerald-500/10 blur-2xl" />

            <div className="relative flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400 truncate">
                  Total Businesses
                </p>

                <h2 className="mt-1.5 sm:mt-2 text-2xl sm:text-3xl font-black tabular-nums">
                  {stats.total}
                </h2>

                <p className="mt-1 text-[10px] sm:text-[11px] text-slate-400 truncate">
                  Referred by you
                </p>
              </div>

              <div className="flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <Building2 size={20} />
              </div>
            </div>
          </div>

          {/* ACTIVE */}
          <div className="group relative overflow-hidden rounded-2xl border border-emerald-500/20 bg-white/80 p-3.5 sm:p-5 shadow-sm backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:shadow-lg dark:bg-slate-900/60">
            <div className="absolute -right-5 -top-5 h-24 w-24 rounded-full bg-emerald-500/10 blur-2xl" />

            <div className="relative flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400 truncate">
                  Active Businesses
                </p>

                <h2 className="mt-1.5 sm:mt-2 text-2xl sm:text-3xl font-black tabular-nums text-emerald-600 dark:text-emerald-400">
                  {stats.active}
                </h2>

                <p className="mt-1 text-[10px] sm:text-[11px] text-slate-400 truncate">
                  Successfully activated
                </p>
              </div>

              <div className="flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 size={20} />
              </div>
            </div>
          </div>

          {/* PENDING */}
          <div className="group relative overflow-hidden rounded-2xl border border-amber-500/20 bg-white/80 p-3.5 sm:p-5 shadow-sm backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:shadow-lg dark:bg-slate-900/60">
            <div className="absolute -right-5 -top-5 h-24 w-24 rounded-full bg-amber-500/10 blur-2xl" />

            <div className="relative flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400 truncate">
                  Pending Businesses
                </p>

                <h2 className="mt-1.5 sm:mt-2 text-2xl sm:text-3xl font-black tabular-nums text-amber-600 dark:text-amber-400">
                  {stats.pending}
                </h2>

                <p className="mt-1 text-[10px] sm:text-[11px] text-slate-400 truncate">
                  Awaiting activation
                </p>
              </div>

              <div className="flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                <Clock size={20} />
              </div>
            </div>
          </div>

          {/* INACTIVE */}
          <div className="group relative overflow-hidden rounded-2xl border border-rose-500/20 bg-white/80 p-3.5 sm:p-5 shadow-sm backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:shadow-lg dark:bg-slate-900/60">
            <div className="absolute -right-5 -top-5 h-24 w-24 rounded-full bg-rose-500/10 blur-2xl" />

            <div className="relative flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400 truncate">
                  Inactive Businesses
                </p>

                <h2 className="mt-1.5 sm:mt-2 text-2xl sm:text-3xl font-black tabular-nums text-rose-600 dark:text-rose-400">
                  {stats.inactive}
                </h2>

                <p className="mt-1 text-[10px] sm:text-[11px] text-slate-400 truncate">
                  Suspended or inactive
                </p>
              </div>

              <div className="flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
                <XCircle size={20} />
              </div>
            </div>
          </div>
        </div>

        {/* ================================= */}
        {/* BUSINESS LIST PANEL */}
        {/* ================================= */}

        <div className="overflow-hidden rounded-2xl border border-emerald-500/15 bg-white/80 shadow-xl shadow-slate-200/40 backdrop-blur-xl dark:bg-slate-900/60 dark:shadow-black/10">
          {/* PANEL HEADER */}
          <div className="border-b border-slate-200/70 p-3.5 dark:border-slate-700/60 sm:p-5">
            <div className="flex flex-col gap-3.5 xl:flex-row xl:items-center xl:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <BriefcaseBusiness
                    size={19}
                    className="text-emerald-600 dark:text-emerald-400"
                  />

                  <h2 className="text-base font-black sm:text-lg">
                    Referred Businesses
                  </h2>
                </div>

                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {filteredBusinesses.length} businesses found
                </p>
              </div>

              {/* SEARCH + FILTER */}
              <div className="flex w-full flex-col gap-2 sm:flex-row xl:w-auto">
                <div className="relative flex-1 xl:w-72">
                  <Search
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search business..."
                    className="
                      w-full rounded-xl border border-slate-200
                      bg-slate-50 py-3 pl-10 pr-4 text-sm
                      outline-none transition-all
                      focus:border-emerald-500 focus:ring-4
                      focus:ring-emerald-500/10
                      dark:border-slate-700 dark:bg-slate-800/70
                      dark:text-white dark:placeholder:text-slate-500
                    "
                  />
                </div>

                <div className="relative sm:w-44">
                  <Filter
                    size={16}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <select
                    value={statusFilter}
                    onChange={(e) =>
                      setStatusFilter(e.target.value as StatusFilter)
                    }
                    className="
                      w-full appearance-none rounded-xl
                      border border-slate-200 bg-slate-50
                      py-3 pl-9 pr-9 text-sm font-semibold
                      outline-none focus:border-emerald-500
                      focus:ring-4 focus:ring-emerald-500/10
                      dark:border-slate-700 dark:bg-slate-800/70
                      dark:text-white
                    "
                  >
                    <option value="all">All Status</option>
                    <option value="active">Active</option>
                    <option value="pending">Pending</option>
                    <option value="inactive">Inactive</option>
                  </select>

                  <ChevronDown
                    size={15}
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* ================================= */}
          {/* MOBILE BUSINESS CARDS (QAABKA MOBILKA) */}
          {/* ================================= */}

          <div className="grid grid-cols-1 gap-3 p-3 sm:p-4 lg:hidden">
            {filteredBusinesses.map((business, idx) => {
              const status = getStatusInfo(business.status);
              const StatusIcon = status.icon;
              const isOddLast =
                filteredBusinesses.length % 2 === 1 &&
                idx === filteredBusinesses.length - 1;

              return (
                <div
                  key={business.id}
                  className={`rounded-2xl border border-slate-200/80 bg-white/80 p-3.5 sm:p-4 shadow-sm transition-all hover:border-emerald-500/35 dark:border-slate-700/70 dark:bg-slate-800/45 ${
                    isOddLast ? "sm:col-span-2" : ""
                  }`}
                >
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                        <Building2 size={19} />
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-black">
                          {business.name || "Unnamed Business"}
                        </h3>

                        <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                          {business.business_type || "Business"}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-1 text-[10px] font-bold ${status.bg} ${status.border} ${status.color} ${status.darkColor}`}
                    >
                      <StatusIcon size={11} />
                      {status.label}
                    </span>
                  </div>

                  <div className="mt-3.5 grid grid-cols-2 gap-2.5 border-t border-slate-200/70 pt-3 dark:border-slate-700/70">
                    <div className="min-w-0 rounded-xl bg-slate-50/80 p-2.5 dark:bg-slate-900/50">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Subscription
                      </p>

                      <p className="mt-0.5 truncate text-xs font-bold">
                        {getPlanLabel(business.subscription_plan)}
                      </p>
                    </div>

                    <div className="min-w-0 rounded-xl bg-slate-50/80 p-2.5 dark:bg-slate-900/50">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Referred Date
                      </p>

                      <p className="mt-0.5 flex items-center gap-1 truncate text-xs font-semibold">
                        <CalendarDays size={12} className="shrink-0 text-emerald-500" />
                        {formatDate(business.referred_at)}
                      </p>
                    </div>

                    <div className="min-w-0 rounded-xl bg-slate-50/80 p-2.5 dark:bg-slate-900/50">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Phone
                      </p>

                      <p className="mt-0.5 flex items-center gap-1 truncate text-xs font-semibold">
                        <Phone size={11} className="shrink-0 text-emerald-500" />
                        {business.phone || "Not provided"}
                      </p>
                    </div>

                    <div className="min-w-0 rounded-xl bg-slate-50/80 p-2.5 dark:bg-slate-900/50">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Email
                      </p>

                      <p className="mt-0.5 flex items-center gap-1 truncate text-xs font-semibold">
                        <Mail size={11} className="shrink-0 text-emerald-500" />
                        {business.email || "Not provided"}
                      </p>
                    </div>
                  </div>

                  {business.referral_code && (
                    <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-3 py-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <Tag
                          size={13}
                          className="shrink-0 text-emerald-600 dark:text-emerald-400"
                        />

                        <span className="truncate text-xs font-bold text-emerald-700 dark:text-emerald-400">
                          {business.referral_code}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          copyReferralCode(
                            business.referral_code!,
                            business.id
                          )
                        }
                        className="inline-flex min-h-[30px] shrink-0 items-center gap-1 rounded-lg bg-emerald-600/15 px-2.5 py-1 text-[11px] font-bold text-emerald-700 active:scale-[0.97] dark:text-emerald-300 touch-manipulation"
                      >
                        <Copy size={12} />
                        {copiedId === business.id ? "Copied" : "Copy"}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}

            {filteredBusinesses.length === 0 && (
              <div className="col-span-full py-12 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <Building2 size={30} />
                </div>

                <h3 className="mt-4 text-sm font-black">
                  No businesses found
                </h3>

                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Try changing your search or filter.
                </p>
              </div>
            )}
          </div>

          {/* ================================= */}
          {/* DESKTOP TABLE */}
          {/* ================================= */}

          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full min-w-[950px] text-left">
              <thead>
                <tr className="bg-slate-50/80 text-[10px] font-black uppercase tracking-wider text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                  <th className="px-5 py-4">Business</th>
                  <th className="px-5 py-4">Contact</th>
                  <th className="px-5 py-4">Subscription</th>
                  <th className="px-5 py-4">Referral Code</th>
                  <th className="px-5 py-4">Referred Date</th>
                  <th className="px-5 py-4">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60">
                {filteredBusinesses.map((business) => {
                  const status = getStatusInfo(business.status);
                  const StatusIcon = status.icon;

                  return (
                    <tr
                      key={business.id}
                      className="transition-colors hover:bg-emerald-50/40 dark:hover:bg-emerald-500/[0.04]"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                            <Building2 size={19} />
                          </div>

                          <div className="min-w-0">
                            <p className="max-w-[220px] truncate text-sm font-bold">
                              {business.name || "Unnamed Business"}
                            </p>

                            <p className="mt-1 text-[11px] text-slate-400">
                              {business.business_type || "Business"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                            <Phone
                              size={12}
                              className="text-emerald-500"
                            />
                            {business.phone || "No phone"}
                          </div>

                          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                            <Mail
                              size={12}
                              className="text-emerald-500"
                            />
                            <span className="max-w-[180px] truncate">
                              {business.email || "No email"}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span className="inline-flex rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                          {getPlanLabel(business.subscription_plan)}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        {business.referral_code ? (
                          <button
                            onClick={() =>
                              copyReferralCode(
                                business.referral_code!,
                                business.id
                              )
                            }
                            className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/5 px-2.5 py-1.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-500/10 dark:text-emerald-400"
                          >
                            <Tag size={12} />

                            {business.referral_code}

                            <Copy size={11} />

                            {copiedId === business.id && "Copied"}
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400">
                            N/A
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                          <CalendarDays
                            size={14}
                            className="text-emerald-500"
                          />

                          {formatDate(business.referred_at)}
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[10px] font-bold ${status.bg} ${status.border} ${status.color} ${status.darkColor}`}
                        >
                          <StatusIcon size={12} />
                          {status.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}

                {filteredBusinesses.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-20 text-center">
                      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                        <Building2 size={30} />
                      </div>

                      <h3 className="mt-4 text-sm font-black">
                        No businesses found
                      </h3>

                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        There are no businesses matching your search.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* ================================= */}
          {/* FOOTER */}
          {/* ================================= */}

          <div className="flex flex-col gap-2 border-t border-slate-200/70 bg-slate-50/50 px-4 py-3 dark:border-slate-700/60 dark:bg-slate-800/30 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Showing{" "}
              <span className="font-bold text-slate-700 dark:text-slate-200">
                {filteredBusinesses.length}
              </span>{" "}
              of{" "}
              <span className="font-bold text-slate-700 dark:text-slate-200">
                {businesses.length}
              </span>{" "}
              businesses
            </p>

            <div className="flex items-center gap-2 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Agent referral records
            </div>
          </div>
        </div>

        {/* BOTTOM INFO */}
        <div className="flex items-start gap-3 rounded-xl border border-emerald-500/15 bg-emerald-500/5 p-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <Users size={18} />
          </div>

          <div>
            <h3 className="text-xs font-black">
              Your referral network
            </h3>

            <p className="mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
              This page displays businesses attributed to your agent account
              through the referral system. Business status and subscription
              information are retrieved directly from MaamulX records.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
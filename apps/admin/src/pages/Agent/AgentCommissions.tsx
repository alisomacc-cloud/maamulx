import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Wallet,
  RefreshCw,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  RotateCcw,
  TrendingUp,
  CalendarDays,
  Building2,
  Receipt,
  AlertCircle,
  Sparkles,
  ChevronDown,
} from "lucide-react";

import { supabase } from "../../lib/supabase";
import { useApp } from "../../contexts/appContext";
import { CustomLoader } from "../../components/CustomLoader";

type Agent = {
  id: number;
  full_name: string;
  referral_code: string;
  user_id: string;
  is_active: boolean;
};

type Commission = {
  id: string;
  agent_id: number;
  business_id: string;
  payment_request_id: string;
  payment_amount: number;
  commission_rate: number;
  commission_amount: number;
  currency: string;
  status: string;
  approved_at: string | null;
  reversed_at: string | null;
  reversal_reason: string | null;
  created_at: string;
  business?: {
    id: string;
    name: string;
    business_type: string | null;
  };
};

const CACHE_TTL = 3 * 60 * 1000;

const money = (amount: number, currency = "ETB") => {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency || "ETB",
      maximumFractionDigits: 2,
    }).format(Number(amount) || 0);
  } catch {
    return `${(Number(amount) || 0).toFixed(2)} ${currency || "ETB"}`;
  }
};

const formatDate = (date?: string | null) => {
  if (!date) return "—";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const normalizeStatus = (status?: string | null) =>
  (status || "pending").toLowerCase();

export default function AgentCommissions() {
  const { darkMode } = useApp();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [agent, setAgent] = useState<Agent | null>(null);
  const [commissions, setCommissions] = useState<Commission[]>([]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const cacheKey = (userId: string) =>
    `maamulx_agent_commissions_v1_${userId}`;

  const loadCommissions = useCallback(async (force = false) => {
    try {
      setError("");

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error("Fadlan mar kale login samee.");
      }

      const key = cacheKey(user.id);

      if (!force) {
        const cached = localStorage.getItem(key);

        if (cached) {
          try {
            const parsed = JSON.parse(cached);

            if (
              parsed.timestamp &&
              Date.now() - parsed.timestamp < CACHE_TTL &&
              parsed.agent &&
              Array.isArray(parsed.commissions)
            ) {
              setAgent(parsed.agent);
              setCommissions(parsed.commissions);
              setLoading(false);
              return;
            }
          } catch {
            localStorage.removeItem(key);
          }
        }
      }

      const { data: agentData, error: agentError } = await supabase
        .from("platform_agents")
        .select("id,full_name,referral_code,user_id,is_active")
        .eq("user_id", user.id)
        .maybeSingle();

      if (agentError) throw agentError;

      if (!agentData || !agentData.is_active) {
        throw new Error("Agent account-ka lama helin ama waa la xiray.");
      }

      setAgent(agentData);

      const { data: commissionData, error: commissionError } =
        await supabase
          .from("agent_commissions")
          .select(
            `
            id,
            agent_id,
            business_id,
            payment_request_id,
            payment_amount,
            commission_rate,
            commission_amount,
            currency,
            status,
            approved_at,
            reversed_at,
            reversal_reason,
            created_at
          `
          )
          .eq("agent_id", agentData.id)
          .order("created_at", { ascending: false });

      if (commissionError) throw commissionError;

      const rows = commissionData || [];

      const businessIds = [
        ...new Set(rows.map((item) => item.business_id).filter(Boolean)),
      ];

      let businesses: any[] = [];

      if (businessIds.length > 0) {
        const { data, error: businessError } = await supabase
          .from("businesses")
          .select("id,name,business_type")
          .in("id", businessIds);

        if (businessError) throw businessError;

        businesses = data || [];
      }

      const businessMap = new Map(
        businesses.map((business) => [business.id, business])
      );

      const combined: Commission[] = rows.map((item) => ({
        ...item,
        business: businessMap.get(item.business_id),
      }));

      setCommissions(combined);

      localStorage.setItem(
        key,
        JSON.stringify({
          timestamp: Date.now(),
          agent: agentData,
          commissions: combined,
        })
      );
    } catch (err: any) {
      console.error("Agent commissions error:", err);
      setError(err.message || "Commissions-ka lama soo gelin.");
      setCommissions([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadCommissions(false);
  }, [loadCommissions]);

  const handleRefresh = () => {
    setRefreshing(true);
    void loadCommissions(true);
  };

  const filteredCommissions = useMemo(() => {
    return commissions.filter((item) => {
      const searchValue = search.toLowerCase().trim();

      const matchesSearch =
        !searchValue ||
        item.business?.name?.toLowerCase().includes(searchValue) ||
        item.payment_request_id?.toLowerCase().includes(searchValue) ||
        item.id?.toLowerCase().includes(searchValue) ||
        item.status?.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "all" ||
        normalizeStatus(item.status) === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [commissions, search, statusFilter]);

  const stats = useMemo(() => {
    const pending = commissions.filter(
      (item) => normalizeStatus(item.status) === "pending"
    );

    const approved = commissions.filter(
      (item) => normalizeStatus(item.status) === "approved"
    );

    const reversed = commissions.filter(
      (item) => normalizeStatus(item.status) === "reversed"
    );

    const sum = (items: Commission[]) =>
      items.reduce(
        (total, item) => total + Number(item.commission_amount || 0),
        0
      );

    const currency =
      commissions.find((item) => item.currency)?.currency || "ETB";

    return {
      total: commissions.length,
      pendingCount: pending.length,
      approvedCount: approved.length,
      reversedCount: reversed.length,
      pendingAmount: sum(pending),
      approvedAmount: sum(approved),
      reversedAmount: sum(reversed),
      currency,
    };
  }, [commissions]);

  const panel = darkMode
    ? "border-slate-700/70 bg-slate-900/75"
    : "border-slate-200 bg-white/90";

  const textPrimary = darkMode ? "text-white" : "text-slate-900";
  const textSecondary = darkMode ? "text-slate-400" : "text-slate-500";

  const inputStyle = darkMode
    ? "border-slate-700 bg-slate-800/80 text-white placeholder:text-slate-500"
    : "border-slate-200 bg-slate-50 text-slate-800 placeholder:text-slate-400";

  const statusBadge = (status?: string | null) => {
    const value = normalizeStatus(status);

    if (value === "approved") {
      return (
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-500">
          <CheckCircle2 size={12} />
          Approved
        </span>
      );
    }

    if (value === "pending") {
      return (
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-500/20 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-500">
          <Clock size={12} />
          Pending
        </span>
      );
    }

    if (value === "reversed") {
      return (
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-red-500/20 bg-red-500/10 px-2.5 py-1 text-[11px] font-semibold text-red-500">
          <RotateCcw size={12} />
          Reversed
        </span>
      );
    }

    return (
      <span className="inline-flex shrink-0 rounded-full border border-slate-500/20 bg-slate-500/10 px-2.5 py-1 text-[11px] font-semibold text-slate-500">
        {status || "Unknown"}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] dark:bg-[#0B1120]">
        <CustomLoader />
      </div>
    );
  }

  return (
    <div
      className={`relative min-h-screen overflow-x-clip p-3 sm:p-4 md:p-6 ${
        darkMode ? "bg-[#0B1120]" : "bg-[#F8FAFC]"
      }`}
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
        {/* Header */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 text-white shadow-lg shadow-emerald-500/25">
              <Wallet size={25} />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1
                  className={`text-xl font-black tracking-tight sm:text-2xl md:text-3xl ${textPrimary}`}
                >
                  My Commissions
                </h1>

                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  <Sparkles size={11} />
                  Agent Portal
                </span>
              </div>

              <p className={`mt-1 text-xs sm:text-sm ${textSecondary}`}>
                La soco commissions-ka aad kasbatay iyo xaaladdooda.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 transition-all hover:bg-emerald-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 touch-manipulation sm:w-auto"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            {refreshing ? "Refreshing..." : "Refresh Data"}
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-3.5 text-sm text-red-500">
            <AlertCircle className="mt-0.5 shrink-0" size={18} />
            <span className="flex-1 break-words">{error}</span>
            <button
              type="button"
              onClick={() => setError("")}
              className="shrink-0 text-xs font-bold"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Agent information */}
        {agent && (
          <div className="rounded-2xl border border-emerald-500/20 bg-gradient-to-r from-emerald-600 to-teal-600 p-4 text-white shadow-xl shadow-emerald-900/10 sm:p-5">
            <p className="text-sm font-medium text-emerald-50/80">
              Agent Account
            </p>

            <div className="mt-1 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <h2 className="text-xl font-bold sm:text-2xl">
                {agent.full_name}
              </h2>

              <span className="w-fit rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white">
                {agent.referral_code}
              </span>
            </div>
          </div>
        )}

        {/* Statistics */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {[
            {
              label: "Total Commissions",
              value: stats.total,
              icon: Receipt,
              color: "text-emerald-500",
              bg: "bg-emerald-500/10",
              amount: false,
            },
            {
              label: "Approved Earnings",
              value: money(stats.approvedAmount, stats.currency),
              icon: TrendingUp,
              color: "text-teal-500",
              bg: "bg-teal-500/10",
              amount: true,
            },
            {
              label: "Pending Earnings",
              value: money(stats.pendingAmount, stats.currency),
              icon: Clock,
              color: "text-amber-500",
              bg: "bg-amber-500/10",
              amount: true,
            },
            {
              label: "Reversed",
              value: money(stats.reversedAmount, stats.currency),
              icon: RotateCcw,
              color: "text-red-500",
              bg: "bg-red-500/10",
              amount: true,
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className={`min-w-0 rounded-2xl border p-3.5 shadow-sm backdrop-blur-xl transition-all hover:-translate-y-0.5 sm:p-5 ${panel}`}
              >
                <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:h-11 sm:w-11 ${item.bg} ${item.color}`}
                  >
                    <Icon size={19} />
                  </div>

                  <div className="min-w-0">
                    <p
                      className={`truncate text-[11px] sm:text-sm ${textSecondary}`}
                    >
                      {item.label}
                    </p>

                    <p
                      className={`mt-1 truncate font-black tabular-nums ${
                        item.amount
                          ? "text-sm sm:text-lg"
                          : "text-xl sm:text-2xl"
                      } ${textPrimary}`}
                      title={String(item.value)}
                    >
                      {item.value}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Counts summary */}
        <div
          className={`grid grid-cols-3 gap-2 rounded-2xl border p-3 backdrop-blur-xl sm:gap-4 sm:p-4 ${panel}`}
        >
          <div className="min-w-0">
            <p className={`text-[11px] sm:text-xs ${textSecondary}`}>Pending</p>
            <p className="mt-1 text-lg font-bold tabular-nums text-amber-500 sm:text-xl">
              {stats.pendingCount}
            </p>
          </div>

          <div className="min-w-0 border-x border-slate-500/10 px-3">
            <p className={`text-[11px] sm:text-xs ${textSecondary}`}>
              Approved
            </p>
            <p className="mt-1 text-lg font-bold tabular-nums text-emerald-500 sm:text-xl">
              {stats.approvedCount}
            </p>
          </div>

          <div className="min-w-0">
            <p className={`text-[11px] sm:text-xs ${textSecondary}`}>
              Reversed
            </p>
            <p className="mt-1 text-lg font-bold tabular-nums text-red-500 sm:text-xl">
              {stats.reversedCount}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div
          className={`rounded-2xl border p-3.5 backdrop-blur-xl sm:p-4 ${panel}`}
        >
          <div className="mb-3 flex items-center gap-2">
            <Filter className="text-emerald-500" size={17} />
            <h3 className={`text-sm font-bold ${textPrimary}`}>
              Filter Commissions
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="relative">
              <Search
                size={17}
                className={`pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 ${textSecondary}`}
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search business or reference..."
                className={`w-full rounded-xl border py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-emerald-500 ${inputStyle}`}
              />
            </div>

            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className={`w-full appearance-none rounded-xl border px-3 py-2.5 pr-9 text-sm outline-none focus:border-emerald-500 ${inputStyle}`}
              >
                <option value="all">All statuses</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="reversed">Reversed</option>
              </select>
              <ChevronDown
                size={15}
                className={`pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 ${textSecondary}`}
              />
            </div>
          </div>
        </div>

        {/* Commissions Panel */}
        <div
          className={`overflow-hidden rounded-2xl border shadow-sm backdrop-blur-xl ${panel}`}
        >
          <div className="flex flex-col justify-between gap-2 border-b border-slate-500/10 p-3.5 sm:flex-row sm:items-center sm:px-5 sm:py-4">
            <div>
              <h3 className={`font-bold ${textPrimary}`}>
                Commission History
              </h3>
              <p className={`mt-0.5 text-xs ${textSecondary}`}>
                {filteredCommissions.length} commission(s) found
              </p>
            </div>
          </div>

          {/* Mobile View Cards */}
          <div className="grid grid-cols-1 gap-3 p-3 sm:grid-cols-2 sm:p-4 lg:hidden">
            {filteredCommissions.map((item, idx) => {
              const isOddLast =
                filteredCommissions.length % 2 === 1 &&
                idx === filteredCommissions.length - 1;

              return (
                <div
                  key={item.id}
                  className={`min-w-0 rounded-2xl border border-slate-200/80 bg-white/80 p-3.5 shadow-sm transition hover:border-emerald-500/40 dark:border-slate-700/70 dark:bg-slate-800/45 sm:p-4 ${
                    isOddLast ? "sm:col-span-2" : ""
                  }`}
                >
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500">
                        <Building2 size={18} />
                      </div>

                      <div className="min-w-0">
                        <h4
                          className={`truncate text-sm font-black ${textPrimary}`}
                          title={item.business?.name || "Unknown business"}
                        >
                          {item.business?.name || "Unknown business"}
                        </h4>
                        <p className={`truncate text-[11px] ${textSecondary}`}>
                          {item.business?.business_type || "Business"}
                        </p>
                      </div>
                    </div>

                    {statusBadge(item.status)}
                  </div>

                  <div className="mt-3 rounded-xl border border-emerald-500/15 bg-emerald-500/5 px-3 py-2.5">
                    <p
                      className={`text-[10px] font-semibold uppercase tracking-wider ${textSecondary}`}
                    >
                      Commission
                    </p>
                    <p className="mt-0.5 text-lg font-black tabular-nums text-emerald-500">
                      {money(item.commission_amount, item.currency)}
                    </p>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-500/10 pt-3">
                    <div className="min-w-0 rounded-xl bg-slate-50/80 p-2 dark:bg-slate-900/50">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Payment
                      </p>
                      <p
                        className={`mt-0.5 truncate text-xs font-semibold tabular-nums ${textPrimary}`}
                      >
                        {money(item.payment_amount, item.currency)}
                      </p>
                    </div>

                    <div className="min-w-0 rounded-xl bg-slate-50/80 p-2 dark:bg-slate-900/50">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Rate
                      </p>
                      <p
                        className={`mt-0.5 text-xs font-semibold tabular-nums ${textPrimary}`}
                      >
                        {Number(item.commission_rate || 0)}%
                      </p>
                    </div>

                    <div className="min-w-0 rounded-xl bg-slate-50/80 p-2 dark:bg-slate-900/50">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Date
                      </p>
                      <p
                        className={`mt-0.5 flex items-center gap-1 truncate text-xs font-semibold ${textPrimary}`}
                      >
                        <CalendarDays
                          className="shrink-0 text-emerald-500"
                          size={12}
                        />
                        {formatDate(item.created_at)}
                      </p>
                    </div>

                    <div className="min-w-0 rounded-xl bg-slate-50/80 p-2 dark:bg-slate-900/50">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Approved
                      </p>
                      <p
                        className={`mt-0.5 truncate text-xs font-semibold ${textPrimary}`}
                      >
                        {formatDate(item.approved_at)}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}

            {filteredCommissions.length === 0 && (
              <div className="col-span-full py-12 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-500">
                  <Wallet size={24} />
                </div>
                <p className={`mt-3 text-sm font-bold ${textPrimary}`}>
                  No commissions found
                </p>
                <p className={`mt-1 text-xs ${textSecondary}`}>
                  Commission records-kaaga halkan ayay kasoo muuqan doonaan.
                </p>
              </div>
            )}
          </div>

          {/* Desktop Table */}
          <div className="hidden w-full overflow-x-auto lg:block">
            <table className="w-full min-w-[950px] text-left">
              <thead
                className={
                  darkMode
                    ? "bg-slate-800/70 text-slate-400"
                    : "bg-slate-50 text-slate-500"
                }
              >
                <tr>
                  {[
                    "Business",
                    "Payment Amount",
                    "Commission Rate",
                    "Commission",
                    "Status",
                    "Date",
                    "Approved Date",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="whitespace-nowrap px-5 py-4 text-xs font-bold uppercase tracking-wider"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-500/10">
                {filteredCommissions.map((item) => (
                  <tr
                    key={item.id}
                    className={
                      darkMode
                        ? "transition hover:bg-slate-800/40"
                        : "transition hover:bg-slate-50"
                    }
                  >
                    <td className="whitespace-nowrap px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-500">
                          <Building2 size={17} />
                        </div>

                        <div>
                          <p className={`text-sm font-semibold ${textPrimary}`}>
                            {item.business?.name || "Unknown business"}
                          </p>
                          <p className={`text-xs ${textSecondary}`}>
                            {item.business?.business_type || "Business"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td
                      className={`whitespace-nowrap px-5 py-4 text-sm tabular-nums ${textSecondary}`}
                    >
                      {money(item.payment_amount, item.currency)}
                    </td>

                    <td
                      className={`whitespace-nowrap px-5 py-4 text-sm tabular-nums ${textSecondary}`}
                    >
                      {Number(item.commission_rate || 0)}%
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-sm font-bold tabular-nums text-emerald-500">
                      {money(item.commission_amount, item.currency)}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      {statusBadge(item.status)}
                    </td>

                    <td
                      className={`whitespace-nowrap px-5 py-4 text-sm ${textSecondary}`}
                    >
                      {formatDate(item.created_at)}
                    </td>

                    <td
                      className={`whitespace-nowrap px-5 py-4 text-sm ${textSecondary}`}
                    >
                      {formatDate(item.approved_at)}
                    </td>
                  </tr>
                ))}

                {filteredCommissions.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-5 py-12 text-center">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500">
                        <Wallet size={22} />
                      </div>

                      <p className={`mt-3 text-sm font-semibold ${textPrimary}`}>
                        No commissions found
                      </p>

                      <p className={`mt-1 text-xs ${textSecondary}`}>
                        Commission records-kaaga halkan ayay kasoo muuqan
                        doonaan.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div
            className={`flex items-center justify-between border-t border-slate-500/10 px-4 py-3 text-xs sm:px-5 ${textSecondary}`}
          >
            <span>
              Showing{" "}
              <strong className={textPrimary}>
                {filteredCommissions.length}
              </strong>{" "}
              of <strong className={textPrimary}>{commissions.length}</strong>{" "}
              commissions
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-500">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Agent commission records
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
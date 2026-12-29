import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Wallet,
  RefreshCw,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  XCircle,
  Banknote,
  CalendarDays,
  Hash,
  AlertCircle,
  Receipt,
  TrendingUp,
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

type Payout = {
  id: string;
  agent_id: number;
  payout_reference: string | null;
  amount: number;
  currency: string;
  payment_method: string | null;
  transaction_reference: string | null;
  status: string;
  requested_at: string | null;
  approved_at: string | null;
  paid_at: string | null;
  admin_note: string | null;
  created_at: string;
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

export default function AgentPayouts() {
  const { darkMode } = useApp();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [agent, setAgent] = useState<Agent | null>(null);
  const [payouts, setPayouts] = useState<Payout[]>([]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const cacheKey = (userId: string) =>
    `maamulx_agent_payouts_v1_${userId}`;

  const loadPayouts = useCallback(async (force = false) => {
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
              Array.isArray(parsed.payouts)
            ) {
              setAgent(parsed.agent);
              setPayouts(parsed.payouts);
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

      const { data, error: payoutError } = await supabase
        .from("agent_payouts")
        .select(
          `
          id,
          agent_id,
          payout_reference,
          amount,
          currency,
          payment_method,
          transaction_reference,
          status,
          requested_at,
          approved_at,
          paid_at,
          admin_note,
          created_at
        `
        )
        .eq("agent_id", agentData.id)
        .order("created_at", { ascending: false });

      if (payoutError) throw payoutError;

      const rows = (data || []) as Payout[];

      setPayouts(rows);

      localStorage.setItem(
        key,
        JSON.stringify({
          timestamp: Date.now(),
          agent: agentData,
          payouts: rows,
        })
      );
    } catch (err: any) {
      console.error("Agent payouts error:", err);
      setError(err.message || "Payouts-ka lama soo gelin.");
      setPayouts([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadPayouts(false);
  }, [loadPayouts]);

  const handleRefresh = () => {
    setRefreshing(true);
    void loadPayouts(true);
  };

  const filteredPayouts = useMemo(() => {
    return payouts.filter((item) => {
      const searchValue = search.toLowerCase().trim();

      const matchesSearch =
        !searchValue ||
        item.payout_reference?.toLowerCase().includes(searchValue) ||
        item.transaction_reference?.toLowerCase().includes(searchValue) ||
        item.payment_method?.toLowerCase().includes(searchValue) ||
        item.status?.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "all" ||
        normalizeStatus(item.status) === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [payouts, search, statusFilter]);

  const stats = useMemo(() => {
    const pending = payouts.filter(
      (item) => normalizeStatus(item.status) === "pending"
    );

    const approved = payouts.filter(
      (item) => normalizeStatus(item.status) === "approved"
    );

    const paid = payouts.filter(
      (item) => normalizeStatus(item.status) === "paid"
    );

    const rejected = payouts.filter(
      (item) => normalizeStatus(item.status) === "rejected"
    );

    const sum = (items: Payout[]) =>
      items.reduce((total, item) => total + Number(item.amount || 0), 0);

    const currency = payouts.find((item) => item.currency)?.currency || "ETB";

    return {
      total: payouts.length,
      pendingCount: pending.length,
      approvedCount: approved.length,
      paidCount: paid.length,
      rejectedCount: rejected.length,
      pendingAmount: sum(pending),
      approvedAmount: sum(approved),
      paidAmount: sum(paid),
      rejectedAmount: sum(rejected),
      currency,
    };
  }, [payouts]);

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

    if (value === "paid") {
      return (
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-500">
          <CheckCircle2 size={12} />
          Paid
        </span>
      );
    }

    if (value === "approved") {
      return (
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-blue-500/20 bg-blue-500/10 px-2.5 py-1 text-[11px] font-semibold text-blue-500">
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

    if (value === "rejected") {
      return (
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-red-500/20 bg-red-500/10 px-2.5 py-1 text-[11px] font-semibold text-red-500">
          <XCircle size={12} />
          Rejected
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
              <Banknote size={25} />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1
                  className={`text-xl font-black tracking-tight sm:text-2xl md:text-3xl ${textPrimary}`}
                >
                  My Payouts
                </h1>

                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  <Sparkles size={11} />
                  Agent Portal
                </span>
              </div>

              <p className={`mt-1 text-xs sm:text-sm ${textSecondary}`}>
                La soco lacagaha aad codsatay iyo xaaladdooda.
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
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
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

        {/* Agent */}
        {agent && (
          <div className="rounded-2xl border border-emerald-500/20 bg-gradient-to-r from-emerald-600 to-teal-600 p-4 text-white shadow-xl shadow-emerald-900/10 sm:p-5">
            <p className="text-sm text-emerald-50/80">Agent Account</p>
            <h2 className="mt-1 text-xl font-bold sm:text-2xl">
              {agent.full_name}
            </h2>
            <p className="mt-1 text-xs text-emerald-50/80">
              Referral code: {agent.referral_code}
            </p>
          </div>
        )}

        {/* Statistics */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {[
            {
              label: "Total Payouts",
              value: stats.total,
              icon: Receipt,
              color: "text-emerald-500",
              bg: "bg-emerald-500/10",
              amount: false,
            },
            {
              label: "Total Paid",
              value: money(stats.paidAmount, stats.currency),
              icon: TrendingUp,
              color: "text-teal-500",
              bg: "bg-teal-500/10",
              amount: true,
            },
            {
              label: "Pending Amount",
              value: money(stats.pendingAmount, stats.currency),
              icon: Clock,
              color: "text-amber-500",
              bg: "bg-amber-500/10",
              amount: true,
            },
            {
              label: "Approved Amount",
              value: money(stats.approvedAmount, stats.currency),
              icon: CheckCircle2,
              color: "text-blue-500",
              bg: "bg-blue-500/10",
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

        {/* Status counts */}
        <div
          className={`grid grid-cols-2 gap-3 rounded-2xl border p-3.5 backdrop-blur-xl sm:grid-cols-4 sm:p-4 ${panel}`}
        >
          {[
            {
              label: "Pending",
              value: stats.pendingCount,
              color: "text-amber-500",
            },
            {
              label: "Approved",
              value: stats.approvedCount,
              color: "text-blue-500",
            },
            {
              label: "Paid",
              value: stats.paidCount,
              color: "text-emerald-500",
            },
            {
              label: "Rejected",
              value: stats.rejectedCount,
              color: "text-red-500",
            },
          ].map((item) => (
            <div key={item.label} className="min-w-0">
              <p className={`text-xs ${textSecondary}`}>{item.label}</p>
              <p
                className={`mt-1 text-xl font-bold tabular-nums ${item.color}`}
              >
                {item.value}
              </p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div
          className={`rounded-2xl border p-3.5 backdrop-blur-xl sm:p-4 ${panel}`}
        >
          <div className="mb-3 flex items-center gap-2">
            <Filter size={17} className="text-emerald-500" />
            <h3 className={`text-sm font-bold ${textPrimary}`}>
              Filter Payouts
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
                placeholder="Search payout reference..."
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
                <option value="paid">Paid</option>
                <option value="rejected">Rejected</option>
              </select>
              <ChevronDown
                size={15}
                className={`pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 ${textSecondary}`}
              />
            </div>
          </div>
        </div>

        {/* Payouts Panel */}
        <div
          className={`overflow-hidden rounded-2xl border shadow-sm backdrop-blur-xl ${panel}`}
        >
          <div className="flex flex-col justify-between gap-2 border-b border-slate-500/10 p-3.5 sm:flex-row sm:items-center sm:px-5 sm:py-4">
            <div>
              <h3 className={`font-bold ${textPrimary}`}>Payout History</h3>
              <p className={`mt-0.5 text-xs ${textSecondary}`}>
                {filteredPayouts.length} payout(s) found
              </p>
            </div>
          </div>

          {/* Mobile View Cards */}
          <div className="grid grid-cols-1 gap-3 p-3 sm:grid-cols-2 sm:p-4 lg:hidden">
            {filteredPayouts.map((item, idx) => {
              const isOddLast =
                filteredPayouts.length % 2 === 1 &&
                idx === filteredPayouts.length - 1;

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
                        <Banknote size={18} />
                      </div>

                      <div className="min-w-0">
                        <h4
                          className={`truncate text-sm font-black ${textPrimary}`}
                          title={item.payout_reference || item.id}
                        >
                          {item.payout_reference || item.id.slice(0, 8)}
                        </h4>
                        <p className={`truncate text-[11px] ${textSecondary}`}>
                          {item.payment_method || "Payout"}
                        </p>
                      </div>
                    </div>

                    {statusBadge(item.status)}
                  </div>

                  <div className="mt-3 rounded-xl border border-emerald-500/15 bg-emerald-500/5 px-3 py-2.5">
                    <p
                      className={`text-[10px] font-semibold uppercase tracking-wider ${textSecondary}`}
                    >
                      Payout amount
                    </p>
                    <p className="mt-0.5 text-lg font-black tabular-nums text-emerald-500">
                      {money(item.amount, item.currency)}
                    </p>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-500/10 pt-3">
                    <div className="min-w-0 rounded-xl bg-slate-50/80 p-2 dark:bg-slate-900/50">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Reference
                      </p>
                      <p
                        className={`mt-0.5 flex items-center gap-1 truncate text-xs font-semibold ${textPrimary}`}
                      >
                        <Hash
                          size={12}
                          className="shrink-0 text-emerald-500"
                        />
                        {item.transaction_reference ||
                          item.payout_reference ||
                          item.id.slice(0, 8)}
                      </p>
                    </div>

                    <div className="min-w-0 rounded-xl bg-slate-50/80 p-2 dark:bg-slate-900/50">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Requested
                      </p>
                      <p
                        className={`mt-0.5 flex items-center gap-1 truncate text-xs font-semibold ${textPrimary}`}
                      >
                        <CalendarDays
                          size={12}
                          className="shrink-0 text-emerald-500"
                        />
                        {formatDate(item.requested_at || item.created_at)}
                      </p>
                    </div>

                    <div className="col-span-2 min-w-0 rounded-xl bg-slate-50/80 p-2 dark:bg-slate-900/50">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          Paid Date
                        </span>
                        <span
                          className={`truncate text-xs font-semibold ${textPrimary}`}
                        >
                          {formatDate(item.paid_at)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            {filteredPayouts.length === 0 && (
              <div className="col-span-full py-12 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-500">
                  <Wallet size={24} />
                </div>
                <p className={`mt-3 text-sm font-bold ${textPrimary}`}>
                  No payouts found
                </p>
                <p className={`mt-1 text-xs ${textSecondary}`}>
                  Payout records-kaaga halkan ayay kasoo muuqan doonaan.
                </p>
              </div>
            )}
          </div>

          {/* Desktop Table */}
          <div className="hidden w-full overflow-x-auto lg:block">
            <table className="w-full min-w-[1000px] text-left">
              <thead
                className={
                  darkMode
                    ? "bg-slate-800/70 text-slate-400"
                    : "bg-slate-50 text-slate-500"
                }
              >
                <tr>
                  {[
                    "Payout Reference",
                    "Amount",
                    "Payment Method",
                    "Transaction Reference",
                    "Status",
                    "Requested",
                    "Paid Date",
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
                {filteredPayouts.map((item) => (
                  <tr
                    key={item.id}
                    className={
                      darkMode
                        ? "transition hover:bg-slate-800/40"
                        : "transition hover:bg-slate-50"
                    }
                  >
                    <td className="whitespace-nowrap px-5 py-4">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-500">
                          <Receipt size={17} />
                        </div>
                        <span className={`text-sm font-semibold ${textPrimary}`}>
                          {item.payout_reference || item.id.slice(0, 8)}
                        </span>
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-sm font-bold tabular-nums text-emerald-500">
                      {money(item.amount, item.currency)}
                    </td>

                    <td
                      className={`whitespace-nowrap px-5 py-4 text-sm ${textSecondary}`}
                    >
                      {item.payment_method || "—"}
                    </td>

                    <td
                      className={`whitespace-nowrap px-5 py-4 text-sm ${textSecondary}`}
                    >
                      {item.transaction_reference || "—"}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      {statusBadge(item.status)}
                    </td>

                    <td
                      className={`whitespace-nowrap px-5 py-4 text-sm ${textSecondary}`}
                    >
                      {formatDate(item.requested_at || item.created_at)}
                    </td>

                    <td
                      className={`whitespace-nowrap px-5 py-4 text-sm ${textSecondary}`}
                    >
                      {formatDate(item.paid_at)}
                    </td>
                  </tr>
                ))}

                {filteredPayouts.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-5 py-12 text-center">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500">
                        <Wallet size={22} />
                      </div>

                      <p className={`mt-3 text-sm font-semibold ${textPrimary}`}>
                        No payouts found
                      </p>

                      <p className={`mt-1 text-xs ${textSecondary}`}>
                        Payout records-kaaga halkan ayay kasoo muuqan doonaan.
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
              <strong className={textPrimary}>{filteredPayouts.length}</strong>{" "}
              of <strong className={textPrimary}>{payouts.length}</strong>{" "}
              payouts
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-500">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Agent payout records
            </span>
          </div>
        </div>

        {/* Admin notes */}
        {filteredPayouts.some((item) => item.admin_note) && (
          <div
            className={`rounded-2xl border p-4 backdrop-blur-xl ${panel}`}
          >
            <h3
              className={`mb-3 flex items-center gap-2 font-bold ${textPrimary}`}
            >
              <AlertCircle size={17} className="text-emerald-500" />
              Admin Notes
            </h3>

            <div className="space-y-3">
              {filteredPayouts
                .filter((item) => item.admin_note)
                .map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-500/10 p-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className={`text-xs font-semibold ${textPrimary}`}>
                        {item.payout_reference || item.id.slice(0, 8)}
                      </span>
                      {statusBadge(item.status)}
                    </div>

                    <p className={`mt-2 text-sm ${textSecondary}`}>
                      {item.admin_note}
                    </p>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
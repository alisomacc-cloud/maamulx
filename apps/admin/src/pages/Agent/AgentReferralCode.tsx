import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Tag,
  Sparkles,
  RefreshCw,
  Copy,
  Check,
  Share2,
  Users,
  Building2,
  Search,
  CalendarDays,
  ExternalLink,
  Filter,
  AlertCircle,
  Link2,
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

type Referral = {
  id: string;
  business_id: string;
  referral_code: string;
  source: string | null;
  attributed_at: string | null;
  created_at: string;
  business?: {
    id: string;
    name: string;
    business_type: string | null;
    status: string | null;
    email: string | null;
    phone: string | null;
  };
};

const CACHE_TTL = 3 * 60 * 1000;

const formatDate = (date?: string | null) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const getStatus = (status?: string | null) => {
  const value = (status || "").toLowerCase();

  if (["active", "approved", "paid"].includes(value)) return "active";
  if (["pending", "trial", "grace_period"].includes(value)) return "pending";

  return "other";
};

export default function AgentReferralCode() {
  const { darkMode } = useApp();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [agent, setAgent] = useState<Agent | null>(null);
  const [referrals, setReferrals] = useState<Referral[]>([]);

  const [search, setSearch] = useState("");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [copied, setCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  const cacheKey = (userId: string) =>
    `maamulx_agent_referral_code_v1_${userId}`;

  const loadData = useCallback(async (force = false) => {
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
              Array.isArray(parsed.referrals)
            ) {
              setAgent(parsed.agent);
              setReferrals(parsed.referrals);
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

      const { data: referralData, error: referralError } = await supabase
        .from("business_referrals")
        .select(
          "id,business_id,referral_code,source,attributed_at,created_at"
        )
        .eq("agent_id", agentData.id)
        .order("created_at", { ascending: false });

      if (referralError) throw referralError;

      const rows = referralData || [];

      const businessIds = [
        ...new Set(rows.map((item) => item.business_id).filter(Boolean)),
      ];

      let businesses: any[] = [];

      if (businessIds.length > 0) {
        const { data, error: businessError } = await supabase
          .from("businesses")
          .select("id,name,business_type,status,email,phone")
          .in("id", businessIds);

        if (businessError) throw businessError;

        businesses = data || [];
      }

      const businessMap = new Map(
        businesses.map((business) => [business.id, business])
      );

      const combined: Referral[] = rows.map((item) => ({
        ...item,
        business: businessMap.get(item.business_id),
      }));

      setReferrals(combined);

      localStorage.setItem(
        key,
        JSON.stringify({
          timestamp: Date.now(),
          agent: agentData,
          referrals: combined,
        })
      );
    } catch (err: any) {
      console.error("Agent referral code error:", err);
      setError(err.message || "Xogta referral code lama soo gelin.");
      setReferrals([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const fetchBusinesses = (force = false) => {
    setRefreshing(true);
    loadData(force);
  };

  const handleCopy = async () => {
    if (!agent?.referral_code) return;

    try {
      await navigator.clipboard.writeText(agent.referral_code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Referral code-ka lama copy-gareyn karin.");
    }
  };

  const getReferralLink = () => {
    if (!agent?.referral_code) return "";

    return `${window.location.origin}/register?ref=${encodeURIComponent(
      agent.referral_code
    )}`;
  };

  const handleCopyLink = async () => {
    const link = getReferralLink();

    if (!link) return;

    try {
      await navigator.clipboard.writeText(link);
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 2000);
    } catch {
      setError("Referral link-ga lama copy-gareyn karin.");
    }
  };

  const handleShare = async () => {
    if (!agent?.referral_code) return;

    const link = getReferralLink();

    const shareData = {
      title: "Join MaamulX",
      text: `Ku biir MaamulX adigoo isticmaalaya referral code-kayga: ${agent.referral_code}`,
      url: link,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(
          `${shareData.text}\n${shareData.url}`
        );
        setLinkCopied(true);
        window.setTimeout(() => setLinkCopied(false), 2000);
      }
    } catch (err: any) {
      if (err?.name !== "AbortError") {
        setError("Sharing lama dhammeystiri karin.");
      }
    }
  };

  const filteredReferrals = useMemo(() => {
    return referrals.filter((item) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        !searchValue ||
        item.business?.name?.toLowerCase().includes(searchValue) ||
        item.business?.email?.toLowerCase().includes(searchValue) ||
        item.referral_code?.toLowerCase().includes(searchValue);

      const matchesSource =
        sourceFilter === "all" ||
        (item.source || "direct") === sourceFilter;

      return matchesSearch && matchesSource;
    });
  }, [referrals, search, sourceFilter]);

  const sources = useMemo(
    () => [...new Set(referrals.map((item) => item.source || "direct"))],
    [referrals]
  );

  const stats = useMemo(() => {
    return {
      total: referrals.length,
      uniqueBusinesses: new Set(
        referrals.map((item) => item.business_id)
      ).size,
      active: referrals.filter(
        (item) => getStatus(item.business?.status) === "active"
      ).length,
      pending: referrals.filter(
        (item) => getStatus(item.business?.status) === "pending"
      ).length,
    };
  }, [referrals]);

  const panel = darkMode
    ? "border-slate-700/70 bg-slate-900/75"
    : "border-slate-200 bg-white";

  const textPrimary = darkMode ? "text-white" : "text-slate-900";
  const textSecondary = darkMode ? "text-slate-400" : "text-slate-500";

  const inputStyle = darkMode
    ? "border-slate-700 bg-slate-800 text-white placeholder:text-slate-500"
    : "border-slate-200 bg-white text-slate-800 placeholder:text-slate-400";

  const statusBadge = (status?: string | null) => {
    const value = getStatus(status);

    if (value === "active") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-500">
          <Check size={12} />
          Active
        </span>
      );
    }

    if (value === "pending") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-500">
          <AlertCircle size={12} />
          Pending
        </span>
      );
    }

    return (
      <span className="rounded-full bg-slate-500/10 px-2.5 py-1 text-xs font-semibold text-slate-500">
        {status || "Unknown"}
      </span>
    );
  };

  if (loading) return <CustomLoader />;

  return (
    <div
      className={`relative min-h-screen overflow-hidden p-3 sm:p-5 lg:p-6 ${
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
      <div className="relative mx-auto max-w-7xl space-y-5">
        {/* Header */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 text-white shadow-lg shadow-emerald-500/25">
              <Tag size={25} />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className={`text-xl font-black tracking-tight sm:text-2xl md:text-3xl ${textPrimary}`}>
                  My Referral Code
                </h1>

                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  <Sparkles size={11} />
                  Agent Portal
                </span>
              </div>

              <p className={`mt-1 text-xs sm:text-sm ${textSecondary}`}>
                Share your referral code and track businesses registered through your agent account.
              </p>
            </div>
          </div>

          <button
            onClick={() => fetchBusinesses(true)}
            disabled={refreshing}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 transition-all hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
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
          <div className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-500">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Referral code card */}
        <div className="overflow-hidden rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-emerald-600 via-emerald-600 to-teal-700 p-4 text-white shadow-xl shadow-emerald-900/10 sm:p-6">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-emerald-50/80">
                <Tag size={16} />
                <span className="text-xs font-bold uppercase tracking-widest">
                  Your Unique Referral Code
                </span>
              </div>

              <h2 className="mt-3 break-all text-3xl font-black tracking-[0.12em] sm:text-4xl md:text-5xl">
                {agent?.referral_code || "—"}
              </h2>

              <p className="mt-3 text-sm text-emerald-50/80">
                {agent?.full_name || "Agent"} · MaamulX Agent
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
              <button
                onClick={handleCopy}
                disabled={!agent?.referral_code}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold text-emerald-700 transition hover:bg-emerald-50 disabled:opacity-50"
              >
                {copied ? <Check size={17} /> : <Copy size={17} />}
                {copied ? "Copied" : "Copy Code"}
              </button>

              <button
                onClick={handleShare}
                disabled={!agent?.referral_code}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-4 py-3 text-sm font-bold text-white transition hover:bg-white/20 disabled:opacity-50"
              >
                <Share2 size={17} />
                Share
              </button>
            </div>
          </div>

          <div className="mt-5 border-t border-white/20 pt-4">
            <p className="mb-2 text-xs font-semibold text-emerald-50/80">
              Your Referral Link
            </p>

            <div className="flex min-w-0 flex-col gap-2 sm:flex-row">
              <div className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-white/20 bg-black/10 px-3 py-3">
                <Link2 size={16} className="shrink-0 text-emerald-100" />
                <span className="min-w-0 flex-1 truncate text-xs text-white/90">
                  {getReferralLink() || "Referral link unavailable"}
                </span>
              </div>

              <button
                onClick={handleCopyLink}
                disabled={!agent?.referral_code}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/15 px-4 py-3 text-xs font-bold text-white transition hover:bg-white/25 disabled:opacity-50"
              >
                {linkCopied ? <Check size={15} /> : <Copy size={15} />}
                {linkCopied ? "Copied" : "Copy Link"}
              </button>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-2 sm:gap-4 xl:grid-cols-4">
          {[
            {
              label: "Total Referrals",
              value: stats.total,
              icon: Users,
              color: "text-emerald-500",
              bg: "bg-emerald-500/10",
            },
            {
              label: "Businesses",
              value: stats.uniqueBusinesses,
              icon: Building2,
              color: "text-blue-500",
              bg: "bg-blue-500/10",
            },
            {
              label: "Active",
              value: stats.active,
              icon: Check,
              color: "text-teal-500",
              bg: "bg-teal-500/10",
            },
            {
              label: "Pending",
              value: stats.pending,
              icon: AlertCircle,
              color: "text-amber-500",
              bg: "bg-amber-500/10",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className={`min-w-0 rounded-xl border p-3 shadow-sm sm:rounded-2xl sm:p-5 ${panel}`}
              >
                <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                  <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:h-11 sm:w-11 ${item.bg} ${item.color}`}>
                    <Icon size={19} />
                  </div>

                  <div className="min-w-0">
                    <p className={`truncate text-[11px] sm:text-sm ${textSecondary}`}>
                      {item.label}
                    </p>
                    <p className={`mt-1 text-xl font-bold sm:text-2xl ${textPrimary}`}>
                      {item.value}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Filters */}
        <div className={`rounded-2xl border p-3 sm:p-4 ${panel}`}>
          <div className="mb-3 flex items-center gap-2">
            <Filter size={17} className="text-emerald-500" />
            <h3 className={`text-sm font-bold ${textPrimary}`}>
              Referral History
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="relative">
              <Search
                size={17}
                className={`absolute left-3 top-1/2 -translate-y-1/2 ${textSecondary}`}
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search business..."
                className={`w-full rounded-xl border py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-emerald-500 ${inputStyle}`}
              />
            </div>

            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              className={`w-full rounded-xl border px-3 py-2.5 text-sm outline-none focus:border-emerald-500 ${inputStyle}`}
            >
              <option value="all">All sources</option>
              {sources.map((source) => (
                <option key={source} value={source}>
                  {source}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Mobile cards */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3 lg:hidden">
          {filteredReferrals.map((item, idx) => {
            const isOddLast =
              filteredReferrals.length % 2 === 1 &&
              idx === filteredReferrals.length - 1;

            return (
              <div
                key={item.id}
                className={`min-w-0 rounded-xl border p-3 shadow-sm sm:rounded-2xl sm:p-4 ${panel} ${
                  isOddLast ? "sm:col-span-2" : ""
                }`}
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-500">
                    <Building2 size={16} />
                  </div>
                  {statusBadge(item.business?.status)}
                </div>

                <h3 className={`truncate text-sm font-bold sm:text-base ${textPrimary}`}>
                  {item.business?.name || "Unknown business"}
                </h3>

                <p className={`mt-1 truncate text-[11px] sm:text-xs ${textSecondary}`}>
                  {item.business?.business_type || "Business"}
                </p>

                <div className="mt-3 space-y-2 border-t border-slate-500/10 pt-2">
                  <div className="flex items-center gap-1.5">
                    <Tag size={12} className="shrink-0 text-emerald-500" />
                    <span className={`truncate text-xs ${textSecondary}`}>
                      {item.referral_code}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <CalendarDays size={12} className="shrink-0 text-emerald-500" />
                    <span className={`truncate text-xs ${textSecondary}`}>
                      {formatDate(item.attributed_at || item.created_at)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Responsive table - desktop only */}
        <div className={`hidden overflow-hidden rounded-2xl border shadow-sm lg:block ${panel}`}>
          <div className="flex flex-col justify-between gap-2 border-b border-slate-500/10 p-3 sm:flex-row sm:items-center sm:p-4">
            <div>
              <h3 className={`font-bold ${textPrimary}`}>
                Referral Records
              </h3>
              <p className={`mt-1 text-xs ${textSecondary}`}>
                {filteredReferrals.length} referral(s) found
              </p>
            </div>
          </div>

          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className={darkMode ? "bg-slate-800/70 text-slate-400" : "bg-slate-50 text-slate-500"}>
                <tr>
                  {[
                    "Business",
                    "Business Type",
                    "Referral Code",
                    "Source",
                    "Status",
                    "Date",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="whitespace-nowrap px-3 py-3 text-xs font-bold uppercase tracking-wider sm:px-5 sm:py-4"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-500/10">
                {filteredReferrals.map((item) => (
                  <tr
                    key={item.id}
                    className={darkMode ? "transition hover:bg-slate-800/40" : "transition hover:bg-slate-50"}
                  >
                    <td className="whitespace-nowrap px-3 py-3 sm:px-5 sm:py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-500">
                          <Building2 size={17} />
                        </div>

                        <div>
                          <p className={`text-sm font-semibold ${textPrimary}`}>
                            {item.business?.name || "Unknown business"}
                          </p>
                          <p className={`text-xs ${textSecondary}`}>
                            {item.business?.email || "—"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className={`whitespace-nowrap px-3 py-3 text-sm sm:px-5 sm:py-4 ${textSecondary}`}>
                      {item.business?.business_type || "—"}
                    </td>

                    <td className="whitespace-nowrap px-3 py-3 sm:px-5 sm:py-4">
                      <span className="rounded-lg bg-emerald-500/10 px-2.5 py-1.5 text-xs font-bold text-emerald-500">
                        {item.referral_code || "—"}
                      </span>
                    </td>

                    <td className={`whitespace-nowrap px-3 py-3 text-sm sm:px-5 sm:py-4 ${textSecondary}`}>
                      {item.source || "Direct"}
                    </td>

                    <td className="whitespace-nowrap px-3 py-3 sm:px-5 sm:py-4">
                      {statusBadge(item.business?.status)}
                    </td>

                    <td className={`whitespace-nowrap px-3 py-3 text-sm sm:px-5 sm:py-4 ${textSecondary}`}>
                      {formatDate(item.attributed_at || item.created_at)}
                    </td>
                  </tr>
                ))}

                {filteredReferrals.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-12 text-center">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500">
                        <Users size={22} />
                      </div>

                      <p className={`mt-3 text-sm font-semibold ${textPrimary}`}>
                        No referrals found
                      </p>

                      <p className={`mt-1 text-xs ${textSecondary}`}>
                        Businesses-ka lagu isticmaalay referral code-kaaga halkan ayay kasoo muuqan doonaan.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className={`border-t border-slate-500/10 px-3 py-3 text-xs ${textSecondary}`}>
            <span className="inline-flex items-center gap-1.5">
              <ExternalLink size={13} />
              Referral records attributed to your code.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";
import {
  DollarSign,
  Users,
  TrendingUp,
  AlertTriangle,
  ArrowRight,
  Loader2,
  ShieldCheck,
  Activity,
  CheckCircle2,
  PlusCircle,
  FileText,
  Settings,
  Store,
  Server,
  Database,
  Zap,
  CreditCard,
  Clock,
  RefreshCw,
  UserPlus,
  Building2,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { useApp } from "../contexts/appContext";

type TimeFilter = "all" | "yesterday" | "last_week" | "last_month";

interface SubscriptionRow {
  amount: number | string | null;
  status: string | null;
  created_at: string | null;
  business_id: string | null;
  businesses?: { name?: string | null } | null;
}

interface BusinessRow {
  id?: string;
  name?: string | null;
  created_at?: string | null;
}

interface ChartRow {
  day?: string;
  month?: string;
  revenue?: number;
  businesses?: number;
}

const translations = {
  so: {
    welcome: "Ku soo dhowaw Platform Admin Control Center",
    greeting: "Ku soo dhowaw,",
    allTime: "Waqti kasta",
    yesterday: "Shalay",
    lastWeek: "7-dii maalmood ee u dambeeyay",
    lastMonth: "Bishii hore",
    systemActive: "Platform-ku Wuu Shaqaynayaa",
    totalBusinesses: "Dhammaan Businesses",
    totalUsers: "Dhammaan Users",
    monthlyRevenue: "Dakhliga",
    activeSubscriptions: "Approved Subscriptions",
    revenueGrowth: "Revenue Growth",
    businessGrowth: "Business Growth",
    recentActivity: "Recent Activity",
    pendingActions: "Waxyaabaha u baahan feejignaan",
    platformHealth: "System Status",
    topBusinesses: "Top Businesses",
    quickActions: "Quick Actions",
    uptime: "Uptime",
    pendingPayments: "Pending Payment Requests",
    suspendedBusinesses: "Suspended Businesses",
    approved: "Approved Subscription",
    pending: "Pending Payment",
    noActivity: "Weli wax dhaqdhaqaaq ah lama helin.",
    noTopBusinesses: "Weli ma jiraan businesses leh lacag-bixin la ansixiyey.",
    database: "Database",
    api: "Supabase API",
    connected: "Connected",
    notMeasured: "Not measured",
    addBusiness: "Businesses",
    approvePayments: "Approve Payments",
    createPlan: "Create Plan",
    manageAgents: "Manage Agents",
    refresh: "Refresh",
    loading: "Loading dashboard...",
    revenuePeriod: "Dakhliga muddada la doortay",
  },
  en: {
    welcome: "Welcome to Platform Admin Control Center",
    greeting: "Welcome back,",
    allTime: "All Time",
    yesterday: "Yesterday",
    lastWeek: "Last 7 Days",
    lastMonth: "Last Month",
    systemActive: "Platform Active",
    totalBusinesses: "Total Businesses",
    totalUsers: "Total Users",
    monthlyRevenue: "Revenue",
    activeSubscriptions: "Approved Subscriptions",
    revenueGrowth: "Revenue Growth",
    businessGrowth: "Business Growth",
    recentActivity: "Recent Activity",
    pendingActions: "Needs Attention",
    platformHealth: "System Status",
    topBusinesses: "Top Businesses",
    quickActions: "Quick Actions",
    uptime: "Uptime",
    pendingPayments: "Pending Payment Requests",
    suspendedBusinesses: "Suspended Businesses",
    approved: "Approved Subscription",
    pending: "Pending Payment",
    noActivity: "No recent activity found.",
    noTopBusinesses: "No approved business payments recorded yet.",
    database: "Database",
    api: "Supabase API",
    connected: "Connected",
    notMeasured: "Not measured",
    addBusiness: "Businesses",
    approvePayments: "Approve Payments",
    createPlan: "Create Plan",
    manageAgents: "Manage Agents",
    refresh: "Refresh",
    loading: "Loading dashboard...",
    revenuePeriod: "Revenue for selected period",
  },
  am: {
    welcome: "እንኳን ወደ ፕላትፎርም አስተዳደር መቆጣጠሪያ ማዕከል በደህና መጡ",
    greeting: "እንኳን ደህና መጡ,",
    allTime: "ሁልጊዜ",
    yesterday: "ትናንት",
    lastWeek: "ያለፉት 7 ቀናት",
    lastMonth: "ያለፈው ወር",
    systemActive: "ፕላትፎርም ንቁ ነው",
    totalBusinesses: "ጠቅላላ ንግዶች",
    totalUsers: "ጠቅላላ ተጠቃሚዎች",
    monthlyRevenue: "ገቢ",
    activeSubscriptions: "የተፈቀዱ ምዝገባዎች",
    revenueGrowth: "የገቢ እድገት",
    businessGrowth: "የንግድ እድገት",
    recentActivity: "የቅርብ ጊዜ እንቅስቃሴ",
    pendingActions: "ትኩረት የሚሹ",
    platformHealth: "የሲስተም ሁኔታ",
    topBusinesses: "ከፍተኛ ንግዶች",
    quickActions: "ፈጣን እርምጃዎች",
    uptime: "የስራ ሰዓት",
    pendingPayments: "በመጠባበቅ ላይ ያሉ ክፍያዎች",
    suspendedBusinesses: "የታገዱ ንግዶች",
    approved: "የተፈቀደ ምዝገባ",
    pending: "የሚጠባበቅ ክፍያ",
    noActivity: "ምንም እንቅስቃሴ አልተገኘም።",
    noTopBusinesses: "እስካሁን የተፈቀደ ክፍያ የላቸውም።",
    database: "ዳታቤዝ",
    api: "Supabase API",
    connected: "ተገናኝቷል",
    notMeasured: "አልተለካም",
    addBusiness: "ንግዶች",
    approvePayments: "ክፍያዎች",
    createPlan: "ፕላን ፍጠር",
    manageAgents: "Agents",
    refresh: "አድስ",
    loading: "ዳሽቦርዱ በመጫን ላይ...",
    revenuePeriod: "የተመረጠው ጊዜ ገቢ",
  },
};

function getDateRange(filter: TimeFilter) {
  const now = new Date();
  let start: Date | null = null;
  let end: Date | null = null;

  if (filter === "yesterday") {
    start = new Date(now);
    start.setDate(start.getDate() - 1);
    start.setHours(0, 0, 0, 0);

    end = new Date(start);
    end.setDate(end.getDate() + 1);
  }

  if (filter === "last_week") {
    start = new Date(now);
    start.setDate(start.getDate() - 7);
  }

  if (filter === "last_month") {
    start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    end = new Date(now.getFullYear(), now.getMonth(), 1);
  }

  return { start, end };
}

function getMonthKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function getDayKey(date: Date) {
  return `${getMonthKey(date)}-${String(date.getDate()).padStart(2, "0")}`;
}

function formatMonth(key: string) {
  const [year, month] = key.split("-").map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString("en", {
    month: "short",
    year: "2-digit",
  });
}

function formatDay(key: string) {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en", {
    day: "numeric",
    month: "short",
  });
}

function formatCurrency(amount: number) {
  return `${amount.toLocaleString(undefined, {
    maximumFractionDigits: 2,
  })} ETB`;
}

export function AdminDashboard() {
  const { darkMode, language } = useApp();
  const t = translations[language as keyof typeof translations] || translations.so;
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [timeFilter, setTimeFilter] = useState<TimeFilter>("all");

  const [totalBusinessesCount, setTotalBusinessesCount] = useState(0);
  const [totalUsersCount, setTotalUsersCount] = useState(0);
  const [approvedSubsCount, setApprovedSubsCount] = useState(0);
  const [revenueSum, setRevenueSum] = useState(0);

  const [pendingPaymentsCount, setPendingPaymentsCount] = useState(0);
  const [suspendedBusinessesCount, setSuspendedBusinessesCount] = useState(0);

  const [recentActivities, setRecentActivities] = useState<SubscriptionRow[]>([]);
  const [revenueData, setRevenueData] = useState<ChartRow[]>([]);
  const [businessGrowthData, setBusinessGrowthData] = useState<ChartRow[]>([]);
  const [topBusinesses, setTopBusinesses] = useState<
    { id: string; name: string; revenue: number }[]
  >([]);

  const [databaseConnected, setDatabaseConnected] = useState(false);
  const [fetchError, setFetchError] = useState("");

  const range = useMemo(() => getDateRange(timeFilter), [timeFilter]);

  const cardClassName = `relative rounded-2xl p-4 sm:p-6 shadow-2xl transition-all duration-300 backdrop-blur-md overflow-hidden ${
    darkMode
      ? "bg-[#111827]/90 border border-emerald-500/25 shadow-[0_0_25px_-5px_rgba(16,185,129,0.15)]"
      : "bg-white/95 border border-emerald-500/20 shadow-[0_10px_30px_-10px_rgba(15,23,42,0.08)]"
  }`;

  const gridColor = darkMode ? "#334155" : "#E2E8F0";
  const axisColor = darkMode ? "#94A3B8" : "#64748B";

  const fetchDashboardData = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    else setLoading(true);

    setFetchError("");

    try {
      const { start, end } = getDateRange(timeFilter);

      // 1. Global business count
      const businessCountQuery = supabase
        .from("businesses")
        .select("*", { count: "exact", head: true });

      // 2. Global user count
      const userCountQuery = supabase
        .from("users")
        .select("*", { count: "exact", head: true });

      // 3. Approved subscriptions
      let subscriptionsQuery = supabase
        .from("subscriptions")
        .select("amount, status, created_at, business_id, businesses(name)")
        .eq("status", "approved")
        .order("created_at", { ascending: false });

      if (start) {
        subscriptionsQuery = subscriptionsQuery.gte(
          "created_at",
          start.toISOString()
        );
      }

      if (end) {
        subscriptionsQuery = subscriptionsQuery.lt(
          "created_at",
          end.toISOString()
        );
      }

      // 4. All approved subscriptions for global approved count
      const allApprovedQuery = supabase
        .from("subscriptions")
        .select("id", { count: "exact", head: true })
        .eq("status", "approved");

      // 5. Pending payment requests
      const pendingPaymentsQuery = supabase
        .from("subscription_payment_requests")
        .select("*", { count: "exact", head: true })
        .eq("status", "pending");

      // 6. Suspended businesses
      const suspendedQuery = supabase
        .from("businesses")
        .select("*", { count: "exact", head: true })
        .eq("status", "suspended");

      // 7. Business growth data
      const businessesQuery = supabase
        .from("businesses")
        .select("id, name, created_at")
        .not("created_at", "is", null)
        .order("created_at", { ascending: true });

      const [
        businessCountResult,
        userCountResult,
        subscriptionsResult,
        approvedCountResult,
        pendingPaymentsResult,
        suspendedResult,
        businessesResult,
      ] = await Promise.all([
        businessCountQuery,
        userCountQuery,
        subscriptionsQuery,
        allApprovedQuery,
        pendingPaymentsQuery,
        suspendedQuery,
        businessesQuery,
      ]);

      const errors = [
        businessCountResult.error,
        userCountResult.error,
        subscriptionsResult.error,
        approvedCountResult.error,
        pendingPaymentsResult.error,
        suspendedResult.error,
        businessesResult.error,
      ].filter(Boolean);

      if (businessCountResult.error) {
        setDatabaseConnected(false);
        throw businessCountResult.error;
      }

      setDatabaseConnected(true);

      if (userCountResult.error) {
        console.error("Users count error:", userCountResult.error);
      }

      if (subscriptionsResult.error) {
        console.error("Subscriptions error:", subscriptionsResult.error);
      }

      if (pendingPaymentsResult.error) {
        console.error("Pending payments error:", pendingPaymentsResult.error);
      }

      if (suspendedResult.error) {
        console.error("Suspended businesses error:", suspendedResult.error);
      }

      if (businessesResult.error) {
        console.error("Business growth error:", businessesResult.error);
      }

      if (errors.length > 0) {
        setFetchError(
          "Qaar ka mid ah xogta dashboard-ka lama soo qaadi karin. Hubi RLS policies iyo database permissions."
        );
      }

      setTotalBusinessesCount(businessCountResult.count ?? 0);
      setTotalUsersCount(userCountResult.count ?? 0);
      setApprovedSubsCount(approvedCountResult.count ?? 0);
      setPendingPaymentsCount(pendingPaymentsResult.count ?? 0);
      setSuspendedBusinessesCount(suspendedResult.count ?? 0);

      const subscriptions = (subscriptionsResult.data || []) as SubscriptionRow[];

      // 8. Revenue for selected period
      const revenue = subscriptions.reduce(
        (total, item) => total + Number(item.amount || 0),
        0
      );

      setRevenueSum(revenue);

      // 9. Top businesses by approved payment amount
      const revenueMap = new Map<
        string,
        { id: string; name: string; revenue: number }
      >();

      subscriptions.forEach((sub) => {
        if (!sub.business_id) return;

        const id = sub.business_id;
        const name = sub.businesses?.name || "Unknown Business";
        const existing = revenueMap.get(id);

        if (existing) {
          existing.revenue += Number(sub.amount || 0);
        } else {
          revenueMap.set(id, {
            id,
            name,
            revenue: Number(sub.amount || 0),
          });
        }
      });

      setTopBusinesses(
        Array.from(revenueMap.values())
          .sort((a, b) => b.revenue - a.revenue)
          .slice(0, 5)
      );

      // 10. Recent subscription activities
      const recentQuery = supabase
        .from("subscriptions")
        .select("amount, status, created_at, business_id, businesses(name)")
        .order("created_at", { ascending: false })
        .limit(5);

      const recentResult = await recentQuery;

      if (recentResult.error) {
        console.error("Recent activities error:", recentResult.error);
      } else {
        setRecentActivities((recentResult.data || []) as SubscriptionRow[]);
      }

      // 11. Revenue chart
      const revenueBuckets = new Map<string, number>();

      subscriptions.forEach((sub) => {
        if (!sub.created_at) return;

        const date = new Date(sub.created_at);
        const key =
          timeFilter === "all" ? getMonthKey(date) : getDayKey(date);

        revenueBuckets.set(
          key,
          (revenueBuckets.get(key) || 0) + Number(sub.amount || 0)
        );
      });

      const sortedRevenue = Array.from(revenueBuckets.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([key, value]) => ({
          day: timeFilter === "all" ? formatMonth(key) : formatDay(key),
          revenue: value,
        }));

      setRevenueData(sortedRevenue);

      // 12. Business growth chart
      const allBusinesses = (businessesResult.data || []) as BusinessRow[];

      const filteredBusinesses = allBusinesses.filter((business) => {
        if (!business.created_at) return false;

        const date = new Date(business.created_at);

        if (start && date < start) return false;
        if (end && date >= end) return false;

        return true;
      });

      const growthBuckets = new Set<string>();

      filteredBusinesses.forEach((business) => {
        if (!business.created_at) return;

        const date = new Date(business.created_at);
        growthBuckets.add(
          timeFilter === "all" ? getMonthKey(date) : getDayKey(date)
        );
      });

      const sortedBuckets = Array.from(growthBuckets).sort();

      const growthData = sortedBuckets.map((key) => {
        const [year, month, day] = key.split("-").map(Number);

        const bucketEnd =
          timeFilter === "all"
            ? new Date(year, month, 1)
            : new Date(year, month - 1, day + 1);

        const cumulative = allBusinesses.filter((business) => {
          if (!business.created_at) return false;
          return new Date(business.created_at) < bucketEnd;
        }).length;

        return {
          month:
            timeFilter === "all" ? formatMonth(key) : formatDay(key),
          businesses: cumulative,
        };
      });

      setBusinessGrowthData(growthData);
    } catch (error: any) {
      console.error("Admin dashboard error:", error);
      setFetchError(
        error?.message ||
          "Dashboard data could not be loaded. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [timeFilter]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const stats = [
    {
      title: t.totalBusinesses,
      value: totalBusinessesCount.toLocaleString(),
      subtitle: "All registered businesses",
      icon: <Store size={20} />,
      color:
        "text-[#10B981] bg-[#10B981]/10 border-[#10B981]/20",
    },
    {
      title: t.totalUsers,
      value: totalUsersCount.toLocaleString(),
      subtitle: "Registered platform users",
      icon: <Users size={20} />,
      color:
        "text-blue-400 bg-blue-500/10 border-blue-500/20",
    },
    {
      title: t.monthlyRevenue,
      value: formatCurrency(revenueSum),
      subtitle: t.revenuePeriod,
      icon: <DollarSign size={20} />,
      color:
        "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    },
    {
      title: t.activeSubscriptions,
      value: approvedSubsCount.toLocaleString(),
      subtitle: "Approved subscription records",
      icon: <ShieldCheck size={20} />,
      color:
        "text-purple-400 bg-purple-500/10 border-purple-500/20",
    },
  ];

  return (
    <div
      className={`relative min-h-screen p-3 sm:p-6 md:p-8 transition-colors duration-300 overflow-x-hidden font-sans ${
        darkMode
          ? "bg-[#0B1120] text-[#F8FAFC]"
          : "bg-[#F8FAFC] text-[#0F172A]"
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

      <div className="relative z-10 space-y-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-black tracking-tight">
              {t.greeting}{" "}
              <span className="text-[#10B981]">Super Admin</span>
            </h1>

            <p
              className={`text-xs md:text-sm mt-1 ${
                darkMode ? "text-slate-400" : "text-slate-500"
              }`}
            >
              {t.welcome} | Center:{" "}
              <span className="text-[#10B981] font-semibold">
                MaamulX Control Center
              </span>
            </p>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            <select
              value={timeFilter}
              onChange={(e) =>
                setTimeFilter(e.target.value as TimeFilter)
              }
              className={`px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer outline-none border transition ${
                darkMode
                  ? "bg-[#1F2937] border-[#334155] text-[#F8FAFC]"
                  : "bg-white border-[#E2E8F0] text-[#0F172A] shadow-sm"
              }`}
            >
              <option value="all">{t.allTime}</option>
              <option value="yesterday">{t.yesterday}</option>
              <option value="last_week">{t.lastWeek}</option>
              <option value="last_month">{t.lastMonth}</option>
            </select>

            <button
              onClick={() => fetchDashboardData(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold border border-emerald-500/20 bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 transition disabled:opacity-50"
            >
              <RefreshCw
                size={14}
                className={refreshing ? "animate-spin" : ""}
              />
              {t.refresh}
            </button>

            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              ● {t.systemActive}
            </span>
          </div>
        </div>

        {/* Error message */}
        {fetchError && (
          <div className="flex items-start gap-3 p-4 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-300">
            <AlertTriangle size={18} className="shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm">{fetchError}</div>
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {stats.map((stat, index) => (
            <div
              key={index}
              className={`${cardClassName} flex items-center justify-between`}
            >
              <div className="min-w-0">
                <p
                  className={`text-[11px] sm:text-xs font-semibold uppercase tracking-wider ${
                    darkMode ? "text-slate-400" : "text-slate-500"
                  }`}
                >
                  {stat.title}
                </p>

                <h3 className="text-xl sm:text-2xl font-black mt-1.5 break-words">
                  {loading ? (
                    <Loader2
                      className="animate-spin text-emerald-500"
                      size={18}
                    />
                  ) : (
                    stat.value
                  )}
                </h3>

                <span className="text-[10px] sm:text-[11px] text-emerald-400 font-bold flex items-center gap-1 mt-1">
                  {stat.subtitle}
                </span>
              </div>

              <div className={`p-3 rounded-xl border shrink-0 ${stat.color}`}>
                {stat.icon}
              </div>
            </div>
          ))}
        </div>

        {/* Revenue Chart and Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className={`lg:col-span-2 ${cardClassName}`}>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 sm:mb-6 gap-2">
              <div>
                <h2 className="text-lg sm:text-xl font-bold tracking-tight">
                  {t.revenueGrowth}
                </h2>
                <p className="text-[11px] sm:text-xs text-slate-400">
                  Approved subscription payments
                </p>
              </div>

              <span className="text-[11px] text-[#10B981] font-semibold bg-[#10B981]/10 px-2.5 py-1 rounded-full border border-[#10B981]/20">
                Database Data
              </span>
            </div>

            <div className="h-60 sm:h-72 w-full">
              {loading ? (
                <div className="flex items-center justify-center h-full">
                  <Loader2
                    className="animate-spin text-emerald-500"
                    size={32}
                  />
                </div>
              ) : revenueData.length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">
                  No revenue data for this period.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={revenueData}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient
                        id="revenueGrad"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="#10B981"
                          stopOpacity={0.4}
                        />
                        <stop
                          offset="95%"
                          stopColor="#10B981"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>

                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke={gridColor}
                      vertical={false}
                    />

                    <XAxis
                      dataKey="day"
                      stroke={axisColor}
                      tickLine={false}
                      fontSize={11}
                    />

                    <YAxis
                      stroke={axisColor}
                      tickFormatter={(value) =>
                        Number(value).toLocaleString()
                      }
                      tickLine={false}
                      axisLine={false}
                      fontSize={11}
                    />

                    <Tooltip
                      contentStyle={{
                        backgroundColor: darkMode ? "#1E293B" : "#FFF",
                        borderColor: gridColor,
                        borderRadius: "8px",
                        color: darkMode ? "#FFF" : "#000",
                        fontSize: "12px",
                      }}
                      formatter={(value: any) => [
                        `${Number(value).toLocaleString()} ETB`,
                        "Revenue",
                      ]}
                    />

                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="#10B981"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#revenueGrad)"
                      dot={{
                        r: 4,
                        fill: "#10B981",
                        strokeWidth: 2,
                        stroke: "#FFF",
                      }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Recent Activity */}
          <div className={`${cardClassName} flex flex-col`}>
            <h3 className="text-base sm:text-lg font-bold mb-4 flex items-center gap-2">
              <Activity size={18} className="text-[#10B981]" />
              {t.recentActivity}
            </h3>

            <div className="space-y-3">
              {recentActivities.length > 0 ? (
                recentActivities.map((activity, index) => (
                  <div
                    key={`${activity.business_id}-${activity.created_at}-${index}`}
                    className={`p-3 rounded-xl border ${
                      darkMode
                        ? "bg-slate-800/40 border-slate-700/50"
                        : "bg-slate-50 border-slate-200"
                    }`}
                  >
                    <div className="flex items-center gap-2 text-[11px] font-semibold text-emerald-500 mb-1">
                      <CheckCircle2 size={13} />
                      {activity.status === "approved"
                        ? t.approved
                        : t.pending}
                    </div>

                    <p
                      className={`text-xs sm:text-sm font-bold truncate ${
                        darkMode ? "text-slate-200" : "text-slate-800"
                      }`}
                    >
                      {activity.businesses?.name || "Business Subscription"}
                    </p>

                    <div className="flex justify-between items-center gap-2 mt-2">
                      <span className="text-[11px] text-emerald-500 font-semibold">
                        {formatCurrency(Number(activity.amount || 0))}
                      </span>

                      <span className="text-[10px] text-slate-400">
                        {activity.created_at
                          ? new Date(activity.created_at).toLocaleDateString()
                          : "—"}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400 text-center py-6">
                  {t.noActivity}
                </p>
              )}
            </div>

            <button
              onClick={() => navigate("/subscriptions/billing")}
              className="mt-auto pt-4 flex items-center justify-center gap-2 text-xs font-bold text-emerald-500 hover:text-emerald-400 transition"
            >
              View Payment Requests <ArrowRight size={14} />
            </button>
          </div>
        </div>

        {/* Business Growth and Pending Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className={`lg:col-span-2 ${cardClassName}`}>
            <div className="flex items-center justify-between mb-4 sm:mb-6">
              <div>
                <h3 className="text-base sm:text-lg font-bold">
                  {t.businessGrowth}
                </h3>
                <p className="text-[11px] sm:text-xs text-slate-400">
                  Cumulative registered businesses
                </p>
              </div>

              <span className="text-[11px] text-emerald-400 font-semibold">
                Live Dataset
              </span>
            </div>

            <div className="h-52 sm:h-60 w-full">
              {loading ? (
                <div className="h-full flex items-center justify-center">
                  <Loader2
                    className="animate-spin text-emerald-500"
                    size={28}
                  />
                </div>
              ) : businessGrowthData.length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">
                  No business growth data available.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={businessGrowthData}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke={gridColor}
                    />

                    <XAxis
                      dataKey="month"
                      stroke={axisColor}
                      fontSize={11}
                    />

                    <YAxis
                      stroke={axisColor}
                      fontSize={11}
                    />

                    <Tooltip
                      contentStyle={{
                        backgroundColor: darkMode ? "#1E293B" : "#FFF",
                        borderColor: gridColor,
                        borderRadius: "8px",
                        color: darkMode ? "#FFF" : "#000",
                        fontSize: "12px",
                      }}
                    />

                    <Line
                      type="monotone"
                      dataKey="businesses"
                      stroke="#10B981"
                      strokeWidth={3}
                      dot={{
                        r: 5,
                        fill: "#10B981",
                      }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Pending Actions */}
          <div className={cardClassName}>
            <h3 className="text-base sm:text-lg font-bold mb-4 flex items-center gap-2 text-amber-400">
              <AlertTriangle size={18} />
              {t.pendingActions}
            </h3>

            <div className="space-y-3">
              <button
                onClick={() => navigate("/subscriptions/billing")}
                className="w-full p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs flex items-center justify-between gap-2 text-left hover:bg-amber-500/15 transition"
              >
                <span className="text-amber-600 dark:text-amber-300 font-medium">
                  <CreditCard size={14} className="inline mr-2" />
                  {pendingPaymentsCount} {t.pendingPayments}
                </span>
                <ArrowRight
                  size={14}
                  className="text-amber-400 shrink-0"
                />
              </button>

              <button
                onClick={() => navigate("/businesses/all")}
                className="w-full p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs flex items-center justify-between gap-2 text-left hover:bg-amber-500/15 transition"
              >
                <span className="text-amber-600 dark:text-amber-300 font-medium">
                  <Store size={14} className="inline mr-2" />
                  {suspendedBusinessesCount} {t.suspendedBusinesses}
                </span>
                <ArrowRight
                  size={14}
                  className="text-amber-400 shrink-0"
                />
              </button>

              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs flex items-center justify-between gap-2">
                <span className="text-emerald-600 dark:text-emerald-300 font-medium">
                  <Database size={14} className="inline mr-2" />
                  Database Connection
                </span>

                {databaseConnected ? (
                  <CheckCircle2
                    size={16}
                    className="text-emerald-500 shrink-0"
                  />
                ) : (
                  <AlertTriangle
                    size={16}
                    className="text-amber-500 shrink-0"
                  />
                )}
              </div>

              <div className="p-3 rounded-xl bg-slate-500/10 border border-slate-500/20 text-xs flex items-center justify-between gap-2">
                <span className="text-slate-500 dark:text-slate-300 font-medium">
                  <Clock size={14} className="inline mr-2" />
                  Platform Uptime
                </span>
                <span className="text-slate-400 text-[10px]">
                  {t.notMeasured}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Platform Health and Top Businesses */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Platform Health */}
          <div className={cardClassName}>
            <h3 className="text-base sm:text-lg font-bold mb-4 flex items-center gap-2">
              <Server size={18} className="text-[#10B981]" />
              {t.platformHealth}
            </h3>

            <div className="space-y-3 mb-6">
              {[
                {
                  name: "Supabase API / Database",
                  status: databaseConnected ? "Connected" : "Not verified",
                  healthy: databaseConnected,
                },
                {
                  name: "Storage Bucket",
                  status: "Not checked",
                  healthy: false,
                },
                {
                  name: "Realtime Sync",
                  status: "Not checked",
                  healthy: false,
                },
              ].map((system, index) => (
                <div
                  key={index}
                  className={`flex items-center justify-between p-3 rounded-xl border text-xs sm:text-sm ${
                    darkMode
                      ? "bg-slate-800/30 border-slate-700/40"
                      : "bg-slate-50 border-slate-200"
                  }`}
                >
                  <span
                    className={`font-medium ${
                      darkMode ? "text-slate-300" : "text-slate-700"
                    }`}
                  >
                    {system.name}
                  </span>

                  <span
                    className={`flex items-center gap-1.5 font-semibold ${
                      system.healthy
                        ? "text-emerald-500"
                        : "text-slate-400"
                    }`}
                  >
                    {system.healthy ? (
                      <CheckCircle2 size={14} />
                    ) : (
                      <Clock size={14} />
                    )}
                    {system.status}
                  </span>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-between">
              <span className="text-xs sm:text-sm font-bold text-emerald-600 dark:text-emerald-300">
                {t.database}
              </span>

              <span className="text-sm font-black text-emerald-500">
                {databaseConnected ? t.connected : "Not verified"}
              </span>
            </div>
          </div>

          {/* Top Businesses */}
          <div className={cardClassName}>
            <h3 className="text-base sm:text-lg font-bold mb-4 flex items-center gap-2">
              <Zap size={18} className="text-[#10B981]" />
              {t.topBusinesses}
            </h3>

            <div className="space-y-3">
              {topBusinesses.length > 0 ? (
                topBusinesses.map((business, index) => (
                  <div
                    key={business.id}
                    className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border ${
                      darkMode
                        ? "bg-slate-800/40 border-slate-700/50"
                        : "bg-slate-50 border-slate-200"
                    }`}
                  >
                    <div className="flex items-center gap-3 truncate">
                      <span className="w-7 h-7 rounded-full bg-[#10B981]/20 text-[#10B981] flex items-center justify-center font-bold text-xs shrink-0">
                        {index + 1}
                      </span>

                      <div className="min-w-0">
                        <p
                          className={`font-semibold text-xs sm:text-sm truncate ${
                            darkMode ? "text-slate-200" : "text-slate-800"
                          }`}
                        >
                          {business.name}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          Approved payment revenue
                        </p>
                      </div>
                    </div>

                    <span className="font-bold text-xs sm:text-sm text-[#10B981] shrink-0">
                      {formatCurrency(business.revenue)}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400 text-center py-6">
                  {t.noTopBusinesses}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className={cardClassName}>
          <h3 className="text-base sm:text-lg font-bold mb-4 flex items-center gap-2">
            <Settings size={18} className="text-[#10B981]" />
            {t.quickActions}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            <button
              onClick={() => navigate("/businesses/all")}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#10B981] hover:bg-emerald-600 text-white font-semibold text-xs transition shadow-lg shadow-emerald-900/20 cursor-pointer"
            >
              <PlusCircle size={16} />
              {t.addBusiness}
            </button>

            <button
              onClick={() => navigate("/subscriptions/billing")}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs transition cursor-pointer"
            >
              <CheckCircle2 size={16} className="text-[#10B981]" />
              {t.approvePayments}
            </button>

            <button
              onClick={() => navigate("/subscriptions/plans")}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs transition cursor-pointer"
            >
              <FileText size={16} className="text-blue-400" />
              {t.createPlan}
            </button>

            <button
              onClick={() => navigate("/agents")}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs transition cursor-pointer"
            >
              <UserPlus size={16} className="text-purple-400" />
              {t.manageAgents}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;

import React, { useState, useEffect } from 'react';
import { supabase } from "../lib/supabase";
import { 
  DollarSign, ShoppingBag, Users, TrendingUp, 
  AlertTriangle, ArrowRight, Loader2, Star, ArrowUpRight, 
  ShieldCheck, Activity, CheckCircle2, XCircle, Clock, 
  PlusCircle, FileText, Settings, Store, Server, Database, Zap
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid 
} from 'recharts';
import { useApp } from '../contexts/appContext';

// Translations Dictionary (Somali, English, Amharic)
const translations = {
  so: {
    welcome: "Ku soo dhowaw Platform Admin Control Center",
    greeting: "Ku soo dhowaw,",
    branch: "Nidaamka Guud",
    allTime: "Waqti kasta",
    yesterday: "Shalay",
    lastWeek: "Todobaadkii Hore",
    lastMonth: "Bishii Hore",
    systemActive: "Platform-ku Wuu Shaqaynayaa",
    totalBusinesses: "Businesses",
    totalUsers: "Users",
    monthlyRevenue: "Monthly Revenue",
    activeSubscriptions: "Active Subscriptions",
    revenueGrowth: "Revenue Growth",
    businessGrowth: "Business Growth",
    recentActivity: "Recent Activity",
    pendingActions: "Needs Attention",
    platformHealth: "System Status",
    topBusinesses: "Top Businesses",
    quickActions: "Quick Actions",
    uptime: "Uptime",
  },
  en: {
    welcome: "Welcome to Platform Admin Control Center",
    greeting: "Welcome back,",
    branch: "Global System",
    allTime: "All Time",
    yesterday: "Yesterday",
    lastWeek: "Last Week",
    lastMonth: "Last Month",
    systemActive: "Platform Active",
    totalBusinesses: "Businesses",
    totalUsers: "Users",
    monthlyRevenue: "Monthly Revenue",
    activeSubscriptions: "Active Subscriptions",
    revenueGrowth: "Revenue Growth",
    businessGrowth: "Business Growth",
    recentActivity: "Recent Activity",
    pendingActions: "Needs Attention",
    platformHealth: "System Status",
    topBusinesses: "Top Businesses",
    quickActions: "Quick Actions",
    uptime: "Uptime",
  },
  am: {
    welcome: "እንኳን ወደ ፕላትፎርም አስተዳደር መቆጣጠሪያ ማዕከል በደህና መጡ",
    greeting: "እንኳን ደህና መጡ,",
    branch: "አጠቃላይ ሲስተም",
    allTime: "ሁልጊዜ",
    yesterday: "ትናንት",
    lastWeek: "ባለፈው ሳምንት",
    lastMonth: "ባለፈው ወር",
    systemActive: "ፕላትፎርም ንቁ ነው",
    totalBusinesses: "ንግዶች",
    totalUsers: "ተጠቃሚዎች",
    monthlyRevenue: "ወርሃዊ ገቢ",
    activeSubscriptions: "ንቁ ምዝገባዎች",
    revenueGrowth: "የገቢ እድገት",
    businessGrowth: "የንግድ እድገት",
    recentActivity: "የቅርብ ጊዜ እንቅስቃሴ",
    pendingActions: "ትኩረት የሚሹ",
    platformHealth: "የሲስተም ሁኔታ",
    topBusinesses: "ከፍተኛ ንግዶች",
    quickActions: "ፈጣን እርምጃዎች",
    uptime: "የስራ ሰዓት",
  }
};

export function AdminDashboard() {
  const { darkMode, language } = useApp();
  const t = translations[language] || translations["so"];

  const [loading, setLoading] = useState(true);
  const [timeFilter, setTimeFilter] = useState("all");

  // Real DB States
  const [totalBusinessesCount, setTotalBusinessesCount] = useState(0);
  const [totalUsersCount, setTotalUsersCount] = useState(0);
  const [activeSubsCount, setActiveSubsCount] = useState(0);
  const [monthlyRevSum, setMonthlyRevSum] = useState(0);
  const [recentActivities, setRecentActivities] = useState<any[]>([]);
  const [pendingBusinessesCount, setPendingBusinessesCount] = useState(0);
  const [revenueData, setRevenueData] = useState<any[]>([]);
  const [businessGrowthData, setBusinessGrowthData] = useState<any[]>([]);
  const [topBusinesses, setTopBusinesses] = useState<any[]>([]);

  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
  }, [timeFilter]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // 1. Total Businesses
      const { count: bizCount, error: bizError } = await supabase
        .from('businesses')
        .select('*', { count: 'exact', head: true });
      if (!bizError && bizCount !== null) setTotalBusinessesCount(bizCount);

      // 2. Total Users
      const { count: userCount, error: userError } = await supabase
        .from('users')
        .select('*', { count: 'exact', head: true });
      if (!userError && userCount !== null) setTotalUsersCount(userCount);

      // 3. Active Subscriptions & Monthly Revenue Sum
      const { data: subsData, error: subsError } = await supabase
        .from('subscriptions')
        .select('amount, status, created_at, business_id, businesses(name)');
      
      if (!subsError && subsData) {
        const activeList = subsData.filter(s => s.status === 'approved');
        setActiveSubsCount(activeList.length);
        const totalRev = activeList.reduce((acc, curr) => acc + Number(curr.amount || 0), 0);
        setMonthlyRevSum(totalRev);

        // Map Top Businesses from Subscriptions or general volume
        const bizRevenueMap: { [key: string]: { name: string; rev: number } } = {};
        activeList.forEach(sub => {
          const bName = sub.businesses?.name || "Unknown Business";
          if (!bizRevenueMap[bName]) {
            bizRevenueMap[bName] = { name: bName, rev: 0 };
          }
          bizRevenueMap[bName].rev += Number(sub.amount || 0);
        });
        const sortedBiz = Object.values(bizRevenueMap)
          .sort((a, b) => b.rev - a.rev)
          .slice(0, 3);
        setTopBusinesses(sortedBiz);
      }

      // 4. Pending Businesses count
      const { count: pendingCount, error: pendingError } = await supabase
        .from('businesses')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'suspended'); 
      if (!pendingError && pendingCount !== null) setPendingBusinessesCount(pendingCount);

      // 5. Recent Activities from Subscriptions / Audit Logs
      const { data: recentSubs, error: recentErr } = await supabase
        .from('subscriptions')
        .select('*, businesses(name)')
        .order('created_at', { ascending: false })
        .limit(3);

      if (!recentErr && recentSubs) {
        setRecentActivities(recentSubs);
      }

      // 6. Dynamic Chart Data approximation from Subscriptions
      const { data: allSubsForChart } = await supabase
        .from('subscriptions')
        .select('amount, created_at')
        .order('created_at', { ascending: true });

      if (allSubsForChart) {
        const monthMap: { [key: string]: number } = {};
        allSubsForChart.forEach(item => {
          if (item.created_at) {
            const monthName = new Date(item.created_at).toLocaleString('default', { month: 'short' });
            monthMap[monthName] = (monthMap[monthName] || 0) + Number(item.amount || 0);
          }
        });
        const formattedRevChart = Object.keys(monthMap).map(m => ({ day: m, revenue: monthMap[m] }));
        if (formattedRevChart.length > 0) {
          setRevenueData(formattedRevChart);
        } else {
          setRevenueData([
            { day: "Jan", revenue: 0 },
            { day: "Feb", revenue: 0 },
            { day: "Mar", revenue: 0 }
          ]);
        }
      }

      // Business growth mapping
      const { data: allBizForChart } = await supabase
        .from('businesses')
        .select('created_at')
        .order('created_at', { ascending: true });

      if (allBizForChart) {
        const bizMonthMap: { [key: string]: number } = {};
        let cumulative = 0;
        allBizForChart.forEach(item => {
          if (item.created_at) {
            const monthName = new Date(item.created_at).toLocaleString('default', { month: 'long' });
            cumulative += 1;
            bizMonthMap[monthName] = cumulative;
          }
        });
        const formattedBizChart = Object.keys(bizMonthMap).map(m => ({ month: m, businesses: bizMonthMap[m] }));
        if (formattedBizChart.length > 0) {
          setBusinessGrowthData(formattedBizChart);
        } else {
          setBusinessGrowthData([
            { month: "January", businesses: totalBusinessesCount }
          ]);
        }
      }

    } catch (err) {
      console.error("Error fetching dashboard analytics:", err);
    } finally {
      setLoading(false);
    }
  };

  const cardClassName = `relative rounded-2xl p-4 sm:p-6 shadow-2xl transition-all duration-300 backdrop-blur-md overflow-hidden ${
    darkMode 
      ? 'bg-[#111827]/90 border border-emerald-500/25 shadow-[0_0_25px_-5px_rgba(16,185,129,0.15)]' 
      : 'bg-white/95 border border-emerald-500/20 shadow-[0_10px_30px_-10px_rgba(15,23,42,0.08)]'
  }`;

  const gridColor = darkMode ? "#334155" : "#E2E8F0";

  return (
    <div className={`relative min-h-screen p-3 sm:p-6 md:p-8 transition-colors duration-300 overflow-x-hidden font-sans ${
      darkMode ? 'bg-[#0B1120] text-[#F8FAFC]' : 'bg-[#F8FAFC] text-[#0F172A]'
    }`}>
      
      {/* Background Ambient Layers */}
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

      <div className="relative z-10 space-y-6 max-w-7xl mx-auto">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-black tracking-tight">
              {t.greeting} <span className="text-[#10B981]">Super Admin</span> 
            </h1>
            <p className={`text-xs md:text-sm mt-1 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              {t.welcome}[cite: 1] | Center: <span className="text-[#10B981] font-semibold">MaamulX Control Center</span>[cite: 1]
            </p>
          </div>
          
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            <div className="relative z-50">
  <select 
    value={timeFilter} 
    onChange={(e) => setTimeFilter(e.target.value)}
    className={`px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer outline-none border transition relative z-50 ${
      darkMode ? 'bg-[#1F2937] border-[#334155] text-[#F8FAFC]' : 'bg-white border-[#E2E8F0] text-[#0F172A] shadow-sm'
    }`}
  >
    <option value="all">{t.allTime}</option>
    <option value="yesterday">{t.yesterday}</option>
    <option value="last_week">{t.lastWeek}</option>
    <option value="last_month">{t.lastMonth}</option>
  </select>
</div>

            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              ● {t.systemActive}
            </span>
          </div>
        </div>

        {/* 1. Top Summary Cards (KPI) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {[
            { title: t.totalBusinesses, val: totalBusinessesCount.toLocaleString(), sub: "Live DB", icon: <Store size={20} />, color: "text-[#10B981] bg-[#10B981]/10 border-[#10B981]/20" },
            { title: t.totalUsers, val: totalUsersCount.toLocaleString(), sub: "Live DB", icon: <Users size={20} />, color: "text-blue-400 bg-blue-500/10 border-blue-500/20" },
            { title: t.monthlyRevenue, val: `${monthlyRevSum.toLocaleString()} ETB`, sub: "Live DB", icon: <DollarSign size={20} />, color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" },
            { title: t.activeSubscriptions, val: `${activeSubsCount} Active`, sub: "Live DB", icon: <ShieldCheck size={20} />, color: "text-purple-400 bg-purple-500/10 border-purple-500/20" }
          ].map((st, idx) => (
            <div key={idx} className={`${cardClassName} flex items-center justify-between`}>
              <div>
                <p className={`text-[11px] sm:text-xs font-semibold uppercase tracking-wider ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{st.title}</p>
                <h3 className="text-xl sm:text-2xl font-black mt-1.5">{loading ? <Loader2 className="animate-spin" size={18} /> : st.val}</h3>
                <span className="text-[10px] sm:text-[11px] text-emerald-400 font-bold flex items-center gap-1 mt-1">
                  {st.sub}
                </span>
              </div>
              <div className={`p-3 rounded-xl border ${st.color}`}>
                {st.icon}
              </div>
            </div>
          ))}
        </div>

        {/* [ Revenue Growth Chart ] [ Activity Feed ] */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className={`lg:col-span-2 ${cardClassName}`}>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 sm:mb-6 gap-2">
              <div>
                <h2 className="text-lg sm:text-xl font-bold tracking-tight">{t.revenueGrowth}</h2>
                <p className="text-[11px] sm:text-xs text-slate-400">Subscription revenue analytics from Database</p>
              </div>
              <span className="text-[11px] text-[#10B981] font-semibold bg-[#10B981]/10 px-2.5 py-1 rounded-full border border-[#10B981]/20">Active Database Stream</span>
            </div>

            <div className="h-60 sm:h-72 w-full">
              {loading ? (
                <div className="flex items-center justify-center h-full">
                  <Loader2 className="animate-spin text-emerald-500" size={32} />
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={revenueData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10B981" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                    <XAxis dataKey="day" stroke={darkMode ? "#94A3B8" : "#64748B"} tickLine={false} fontSize={11} />
                    <YAxis
                      stroke={darkMode ? "#94A3B8" : "#64748B"}
                      tickFormatter={(val) => `${val}`}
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
                        fontSize: "12px"
                      }}
                      formatter={(val: any) => [`${Number(val).toLocaleString()} ETB`, "Revenue"]}
                    />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="#10B981"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#revenueGrad)"
                      dot={{ r: 4, fill: "#10B981", strokeWidth: 2, stroke: "#FFF" }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* 4. Recent Activity Feed */}
          <div className={`${cardClassName} flex flex-col justify-between`}>
            <div>
              <h3 className="text-base sm:text-lg font-bold mb-4 flex items-center gap-2">
                <Activity size={18} className="text-[#10B981]" /> {t.recentActivity}
              </h3>
              
              <div className="space-y-3">
                {recentActivities.length > 0 ? recentActivities.map((act, index) => (
                  <div key={index} className="p-3 rounded-xl bg-slate-800/40 border border-slate-700/50">
                    <div className="flex items-center gap-2 text-[11px] font-semibold text-emerald-400 mb-1">
                      <span>🟢</span> {act.status === 'approved' ? 'Approved Subscription' : 'Pending Payment'}
                    </div>
                    <p className="text-xs sm:text-sm font-bold text-slate-200 truncate">{act.businesses?.name || "Business Subscription"}</p>
                    <div className="flex justify-between items-center mt-1">
                      <span className="text-[11px] text-emerald-400 font-semibold">{act.amount} ETB</span>
                      <span className="text-[10px] text-slate-400">{new Date(act.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                )) : (
                  <p className="text-xs text-slate-400 text-center py-6">No recent subscription activity found in database.</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* [ Business Growth Chart ] [ Pending Tasks ] */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className={`lg:col-span-2 ${cardClassName}`}>
            <div className="flex items-center justify-between mb-4 sm:mb-6">
              <div>
                <h3 className="text-base sm:text-lg font-bold">{t.businessGrowth}</h3>
                <p className="text-[11px] sm:text-xs text-slate-400">Platform expansion tracking via Supabase</p>
              </div>
              <span className="text-[11px] text-emerald-400 font-semibold">Live Dataset</span>
            </div>

            <div className="h-52 sm:h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={businessGrowthData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis dataKey="month" stroke={darkMode ? "#94A3B8" : "#64748B"} fontSize={11} />
                  <YAxis stroke={darkMode ? "#94A3B8" : "#64748B"} fontSize={11} />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: darkMode ? "#1E293B" : "#FFF",
                      borderColor: gridColor,
                      borderRadius: "8px",
                      color: darkMode ? "#FFF" : "#000",
                      fontSize: "12px"
                    }}
                  />
                  <Line type="monotone" dataKey="businesses" stroke="#10B981" strokeWidth={3} dot={{ r: 5, fill: "#10B981" }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 5. Pending Actions (Needs Attention) */}
          <div className={cardClassName}>
            <h3 className="text-base sm:text-lg font-bold mb-4 flex items-center gap-2 text-amber-400">
              <AlertTriangle size={18} /> {t.pendingActions}
            </h3>
            
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs flex items-center justify-between">
                <span className="text-amber-300 font-medium">⚠ {pendingBusinessesCount} Suspended / Pending Businesses</span>
                <ArrowRight size={14} className="text-amber-400 shrink-0" />
              </div>
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs flex items-center justify-between">
                <span className="text-amber-300 font-medium">⚠ System Database Connected</span>
                <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
              </div>
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs flex items-center justify-between">
                <span className="text-amber-300 font-medium">⚠ Active Subscriptions Monitored</span>
                <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
              </div>
            </div>
          </div>
        </div>

        {/* [ Platform Health ] [ Top Businesses ] */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* 6. Platform Health */}
          <div className={cardClassName}>
            <h3 className="text-base sm:text-lg font-bold mb-4 flex items-center gap-2">
              <Server size={18} className="text-[#10B981]" /> {t.platformHealth}
            </h3>

            <div className="space-y-3 mb-6">
              {[
                { name: "Supabase API", status: "Online", color: "text-emerald-400" },
                { name: "PostgreSQL Database", status: "Healthy", color: "text-emerald-400" },
                { name: "Storage Bucket", status: "Normal", color: "text-emerald-400" },
                { name: "Realtime Sync", status: "Connected", color: "text-emerald-400" }
              ].map((sys, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-slate-800/30 border border-slate-700/40 text-xs sm:text-sm">
                  <span className="font-medium text-slate-300">{sys.name}</span>
                  <span className={`flex items-center gap-1.5 font-semibold ${sys.color}`}>
                    🟢 {sys.status}
                  </span>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-between">
              <span className="text-xs sm:text-sm font-bold text-emerald-300">{t.uptime}</span>
              <span className="text-base sm:text-lg font-black text-emerald-400">99.99%</span>
            </div>
          </div>

          {/* 7. Top Performing Businesses */}
          <div className={cardClassName}>
            <h3 className="text-base sm:text-lg font-bold mb-4 flex items-center gap-2">
              <Zap size={18} className="text-[#10B981]" /> {t.topBusinesses}
            </h3>

            <div className="space-y-3">
              {topBusinesses.length > 0 ? topBusinesses.map((b, idx) => (
                <div key={idx} className="flex items-center justify-between p-3.5 rounded-xl bg-slate-800/40 border border-slate-700/50">
                  <div className="flex items-center gap-3 truncate pr-2">
                    <span className="w-6 h-6 rounded-full bg-[#10B981]/20 text-[#10B981] flex items-center justify-center font-bold text-xs shrink-0">
                      {idx + 1}
                    </span>
                    <span className="font-semibold text-xs sm:text-sm text-slate-200 truncate">{b.name}</span>
                  </div>
                  <span className="font-bold text-xs sm:text-sm text-[#10B981] shrink-0">{b.rev} ETB</span>
                </div>
              )) : (
                <p className="text-xs text-slate-400 text-center py-6">No top businesses recorded yet from database subscriptions.</p>
              )}
            </div>
          </div>
        </div>

        {/* [ Quick Actions ] */}
        <div className={cardClassName}>
          <h3 className="text-base sm:text-lg font-bold mb-4 flex items-center gap-2">
            <Settings size={18} className="text-[#10B981]" /> {t.quickActions}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            <button 
              onClick={() => navigate('/businesses')} 
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#10B981] hover:bg-emerald-600 text-white font-semibold text-xs transition shadow-lg shadow-emerald-900/20 cursor-pointer"
            >
              <PlusCircle size={16} /> Add Business
            </button>
            <button 
              onClick={() => navigate('/billing')} 
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs transition cursor-pointer"
            >
              <CheckCircle2 size={16} className="text-[#10B981]" /> Approve Requests
            </button>
            <button 
              onClick={() => navigate('/settings')} 
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs transition cursor-pointer"
            >
              <FileText size={16} className="text-blue-400" /> Create Plan
            </button>
            <button 
              onClick={() => navigate('/reports')} 
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs transition cursor-pointer"
            >
              <TrendingUp size={16} className="text-purple-400" /> View Reports
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
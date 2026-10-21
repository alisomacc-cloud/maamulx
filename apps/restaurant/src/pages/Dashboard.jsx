
      import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { 
  DollarSign, ShoppingBag, Utensils, Users, TrendingUp, 
  AlertTriangle, ArrowRight, Loader2, Star, ArrowUpRight, MapPin, 
  PieChart as PieIcon, Target, Download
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
  CartesianGrid, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { useApp } from '../contexts/appContext';

// Translations Dictionary (Somali, English, Amharic)
const translations = {
  so: {
    welcome: "Ku soo dhowaw Portal-ka Maamulka",
    greeting: "Ku soo dhowaw,",
    branch: "Laanta",
    allTime: "Waqti kasta",
    yesterday: "Shalay",
    lastWeek: "Todobaadkii Hore",
    lastMonth: "Bishii Hore",
    systemActive: "Nidaamku Wuu Shaqaynayaa",
    totalRevenue: "Dakhliga Guud",
    calculatedLive: "Waxa loo xisaabiyay live",
    totalOrders: "Khabarada Guud",
    ordersUnit: "Dalab",
    delivered: "la gaarsiiyay",
    cancelled: "la kansalay",
    activeTables: "Miisaska Mashquulka Ah",
    freeTables: "Miis oo bannaan",
    kitchenQueue: "Safka Jikada",
    queueItems: "Cunto",
    avgTime: "Celcelis: 12 daqiiqo",
    customerActivity: "Dhaqdhaqaaqa Macaamiisha",
    geoActivity: "Geo-Activity",
    customerDesc: "Muujinta baahinta dalabyada iyo meelaha ay macaamiishu ka yimaadaan.",
    peakZones: "Zonaha ugu sareeya",
    branchGrowth: "Heerka Koboca Laanta",
    targetStats: "Hadafka Iibka",
    growthDesc: "Isbarbar-dhiga kororka boqolleyda iibka iyo gaaritaanka hadafka.",
    growthPct: "Boqolleyda Koboca",
    monthlyTarget: "Hadafka Bisha oo la Gaaray",
    goal: "Hadafka: 50,000 ETB / bishii",
    onTrack: "Wuxuu ku jiraa wadadii saxda ahayd",
    reviewsTitle: "Faallooyinka & Qiimeynta",
    reviewsDesc: "Aragtida iyo qiimeynta macaamiisha ee la xaqiijiyay.",
    totalReviews: "Dhammaan Qiimeynta",
    seeAll: "Eeg dhammaan",
    staffPerf: "Falanqaynta Wax-qabadka Shaqaalaha",
    staffPerfDesc: "Isbarbar-dhiga wax-qabadka shaqaalaha dakhliga ay keeneen todobaadlaha",
    allStaff: "Dhammaan Shaqaalaha",
    orderDistribution: "Saami Qaybsiga Dalabyada",
    liveAnalytics: "Falanqaynta Nool",
    delivery: "Gudbin (Delivery)",
    dineIn: "Fadhi (Dine-in)",
    chartOrder: "Graph-ka Amarrada (Chart Order)",
    saveReport: "Save Report",
    recentOrders: "Dalabyadii u dambeeyay",
    inventoryAlerts: "Ogeysiisyada Bakhaarka",
    seeInventory: "Eeg Bakhaarka oo dhan",
    noAlerts: "Aad ayaa loo joogaa, wax ogeysiis bakhaar ah ma jiraan",
    remaining: "Hadhaaga",
    minLimit: "Ugu yaraan",
    customerHeader: "Macaamiisha",
    typeHeader: "Nooca",
    priceHeader: "Qiimaha",
    statusHeader: "Xaaladda",
    days: ["Isn", "Tal", "Arb", "Kham", "Jim", "Sab", "Axd"]
  },
  en: {
    welcome: "Welcome to Management Portal",
    greeting: "Welcome back,",
    branch: "Branch",
    allTime: "All Time",
    yesterday: "Yesterday",
    lastWeek: "Last Week",
    lastMonth: "Last Month",
    systemActive: "System Active",
    totalRevenue: "Total Revenue",
    calculatedLive: "Calculated live",
    totalOrders: "Total Orders",
    ordersUnit: "Orders",
    delivered: "delivered",
    cancelled: "cancelled",
    activeTables: "Active Tables",
    freeTables: "Tables available",
    kitchenQueue: "Kitchen Queue",
    queueItems: "Items",
    avgTime: "Avg: 12 mins",
    customerActivity: "Customer Activity",
    geoActivity: "Geo-Activity",
    customerDesc: "Showing order distribution and customer density.",
    peakZones: "Peak Zones",
    branchGrowth: "Branch Growth Rate",
    targetStats: "Target Stats",
    growthDesc: "Sales percentage increase vs target milestone.",
    growthPct: "Growth Percentage",
    monthlyTarget: "Monthly Target Achieved",
    goal: "Goal: 50,000 ETB / mo",
    onTrack: "On Track",
    reviewsTitle: "Reviews & Ratings",
    reviewsDesc: "Verified customer feedback and ratings.",
    totalReviews: "Total Reviews",
    seeAll: "See all",
    staffPerf: "Staff Performance Analysis",
    staffPerfDesc: "Weekly revenue contribution per staff member",
    allStaff: "All Staff",
    orderDistribution: "Order Distribution",
    liveAnalytics: "Live Analytics",
    delivery: "Delivery",
    dineIn: "Dine-in",
    chartOrder: "Chart Order",
    saveReport: "Save Report",
    recentOrders: "Recent Orders",
    inventoryAlerts: "Inventory Alerts",
    seeInventory: "View Full Inventory",
    noAlerts: "Stock is clear, no stock alerts",
    remaining: "Remaining",
    minLimit: "Min",
    customerHeader: "Customer",
    typeHeader: "Type",
    priceHeader: "Price",
    statusHeader: "Status",
    days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
  },
  am: {
    welcome: "እንኳን ወደ አስተዳደር ፖርታል በደህና መጡ",
    greeting: "እንኳን ደህና መጡ,",
    branch: "ቅርንጫፍ",
    allTime: "ሁልጊዜ",
    yesterday: "ትናንት",
    lastWeek: "ባለፈው ሳምንት",
    lastMonth: "ባለፈው ወር",
    systemActive: "ሲስተም ንቁ ነው",
    totalRevenue: "ጠቅላላ ገቢ",
    calculatedLive: "ቀጥታ የተሰላ",
    totalOrders: "ጠቅላላ ትዕዛዞች",
    ordersUnit: "ትዕዛዝ",
    delivered: "ተደርሷል",
    cancelled: "ተሰርዟል",
    activeTables: "ንቁ ጠረጴዛዎች",
    freeTables: "ክፍት ጠረጴዛዎች",
    kitchenQueue: "ወጥ ቤት ተራ",
    queueItems: "ምግብ",
    avgTime: "አማካኝ: 12 ደቂቃ",
    customerActivity: "የደንበኞች እንቅስቃሴ",
    geoActivity: "ጂኦ-እንቅስቃሴ",
    customerDesc: "የትዕዛዝ ስርጭት እና የደንበኞች አቀማመጥ ያሳያል።",
    peakZones: "ከፍተኛ ቦታዎች",
    branchGrowth: "የቅርንጫፍ እድገት መጠን",
    targetStats: "የግብ ስታቲስቲክስ",
    growthDesc: "የሽያጭ መቶኛ እድገት ከዒላማው ጋር ሲነጻጸር።",
    growthPct: "የእድገት መቶኛ",
    monthlyTarget: "ወርሃዊ ግብ ተሳክቷል",
    goal: "ግብ: 50,000 ETB / በወር",
    onTrack: "በትክክለኛው መንገድ ላይ",
    reviewsTitle: "ግምገማዎች እና ደረጃዎች",
    reviewsDesc: "የተረጋገጡ የደንበኞች አስተያየቶች።",
    totalReviews: "ጠቅላላ ግምገማዎች",
    seeAll: "ሁሉንም ይመልከቱ",
    staffPerf: "የሰራተኞች አፈፃፀም ትንተና",
    staffPerfDesc: "በሳምንት የሰራተኞች የገቢ አስተዋጽኦ",
    allStaff: "ሁሉም ሰራተኞች",
    orderDistribution: "የትዕዛዝ ስርጭት",
    liveAnalytics: "ቀጥታ ትንታኔ",
    delivery: "ማድረስ (Delivery)",
    dineIn: "በቦታው (Dine-in)",
    chartOrder: "ትዕዛዝ ገበታ",
    saveReport: "ሪፖርት አስቀምጥ",
    recentOrders: "የቅርብ ጊዜ ትዕዛዞች",
    inventoryAlerts: "የዕቃ ቤት ማስጠንቀቂያዎች",
    seeInventory: "ሙሉ ዕቃ ቤቱን ይመልከቱ",
    noAlerts: "ምንም የማስጠንቀቂያ ዕቃዎች የሉም",
    remaining: "ቀሪ",
    minLimit: "አነስተኛ",
    customerHeader: "ደንበኛ",
    typeHeader: "ዓይነት",
    priceHeader: "ዋጋ",
    statusHeader: "ሁኔታ",
    days: ["ሰኞ", "ማክሰ", "ረቡዕ", "ሐሙስ", "አርብ", "ቅዳሜ", "እሁድ"]
  }
};

const revenueGraphData = [
  { day: "Monday", November: 48000, October: 42000 },
  { day: "Tuesday", November: 84230, October: 24000 },
  { day: "Wednesday", November: 63000, October: 43330 },
  { day: "Thursday", November: 32000, October: 51000 },
  { day: "Friday", November: 88000, October: 70000 },
  { day: "Saturday", November: 42000, October: 62000 },
  { day: "Sunday", November: 65000, October: 63000 },
];

const orderChartData = [
  { day: "M", orders: 45 },
  { day: "T", orders: 20 },
  { day: "W", orders: 32 },
  { day: "T", orders: 22 },
  { day: "F", orders: 40 },
  { day: "S", orders: 84 },
  { day: "S", orders: 12 },
];

export default function Dashboard({ branchId, userId }) {
  const { darkMode, language } = useApp();
  const gold = "#F97316";
  const t = translations[language] || translations["so"];

  const [dynamicRoleName, setDynamicRoleName] = useState("Manager");
  const [dynamicBranchName, setDynamicBranchName] = useState("Main Branch");

  const [stats, setStats] = useState({
    activeTables: 0,
    totalTables: 0,
    kitchenQueue: 0
  });

  const [inventoryAlerts, setInventoryAlerts] = useState([]);
  const [rawOrders, setRawOrders] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeFilter, setTimeFilter] = useState("all");
  
  const [staffList, setStaffList] = useState([]);
  const [selectedStaffFilter, setSelectedStaffFilter] = useState("all");

  const [statsData, setStatsData] = useState({
    totalOrders: 0,
    totalDelivered: 0,
    totalCancelled: 0,
    totalRevenue: 0
  });
  
  const [reviews, setReviews] = useState([]);

  const [analytics, setAnalytics] = useState({
    pieRatios: { deliveryPct: 55, dineInPct: 35, cancelledPct: 10 },
    orderFlow: [0, 0, 0, 0, 0, 0, 0], 
    topDayIndex: 0,
    revenueComparison: { currentMonthTotal: 0, prevMonthTotal: 0 },
    customerMap: [0, 0, 0, 0, 0, 0, 0], 
    branchGrowth: { percentage: 0, targetAchieved: 0 },
    staffPerformanceTrend: [],
    allStaffPerformanceTrends: []
  });

  const navigate = useNavigate();

  // Fetching dynamic role name from 'roles' table[cite: 4] and branch name from 'branches' table[cite: 4]
  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        // Fetching role name from roles table column 'name'[cite: 4]
        const { data: roleData, error: roleError } = await supabase
          .from('roles')
          .select('name')
          .limit(1)
          .single();
        if (!roleError && roleData?.name) {
          setDynamicRoleName(roleData.name);
        }

        // Fetching branch name from branches table column 'branch_name'[cite: 4]
        if (branchId) {
          const { data: branchData, error: branchError } = await supabase
            .from('branches')
            .select('branch_name')
            .eq('id', branchId)
            .single();
          if (!branchError && branchData?.branch_name) {
            setDynamicBranchName(branchData.branch_name);
          }
        }
      } catch (err) {
        console.error('Error fetching role/branch metadata:', err.message);
      }
    };

    fetchMetadata();
  }, [branchId]);

  useEffect(() => {
    fetchDashboardData();

    const channel = supabase
      .channel('dashboard_realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => fetchDashboardData())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'dining_tables' }, () => fetchDashboardData())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'ingredients' }, () => fetchDashboardData())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [branchId, userId]);

  useEffect(() => {
    if (rawOrders.length > 0) {
      processOrdersData(rawOrders, timeFilter, selectedStaffFilter, staffList);
    }
  }, [timeFilter, selectedStaffFilter, rawOrders, staffList]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      let ordersQuery = supabase.from('orders').select('*').order('created_at', { ascending: false });
      let staffQuery = supabase.from('staff').select('*');
      let tablesQuery = supabase.from('dining_tables').select('*');
      let inventoryQuery = supabase.from('ingredients').select('*');
      let testimonialsQuery = supabase.from("testimonials").select("*").eq("is_approved", true).order("created_at", { ascending: false }).limit(3);

      if (branchId) {
        ordersQuery = ordersQuery.eq("branch_id", branchId);
        staffQuery = staffQuery.eq("branch_id", branchId);
        tablesQuery = tablesQuery.eq("branch_id", branchId);
        inventoryQuery = inventoryQuery.eq("branch_id", branchId);
        testimonialsQuery = testimonialsQuery.eq("branch_id", branchId);
      }

      const [
        { data: ordersData, error: ordersError }, 
        { data: staffData },
        { data: tablesData },
        { data: inventoryData },
        { data: testimonialsData }
      ] = await Promise.all([ordersQuery, staffQuery, tablesQuery, inventoryQuery, testimonialsQuery]);

      if (ordersError) throw ordersError;

      if (staffData) setStaffList(staffData);

      if (tablesData) {
        const activeCount = tablesData.filter(t => t.status?.toLowerCase() === 'occupied').length;
        const totalCount = tablesData.length;
        setStats(prev => ({ ...prev, activeTables: activeCount, totalTables: totalCount }));
      }

      if (ordersData) {
        setRawOrders(ordersData);
        setRecentOrders(ordersData.slice(0, 5));

        const kitchenCount = ordersData.filter(o => ['pending', 'in_progress', 'cooking'].includes(o.status?.toLowerCase())).length;
        setStats(prev => ({ ...prev, kitchenQueue: kitchenCount }));

        processOrdersData(ordersData, timeFilter, selectedStaffFilter, staffData || []);
      }

      if (inventoryData) {
        const alerts = inventoryData.filter(item => Number(item.quantity) <= 5);
        setInventoryAlerts(alerts);
      }

      if (testimonialsData) {
        setReviews(testimonialsData.map(item => ({
          id: item.id,
          name: item.customer_name,
          time: new Date(item.created_at).toLocaleDateString(),
          comment: item.comment,
          rating: Number(item.rating || 5.0)
        })));
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const processOrdersData = (orders, filter, staffFilter, staffMembers) => {
    let filteredOrders = [...orders];
    const now = new Date();
    
    // Time filtering logic including Yesterday and Last Week[cite: 4]
    if (filter === "yesterday") {
      const yesterdayStart = new Date();
      yesterdayStart.setDate(now.getDate() - 1);
      yesterdayStart.setHours(0, 0, 0, 0);

      const yesterdayEnd = new Date();
      yesterdayEnd.setDate(now.getDate() - 1);
      yesterdayEnd.setHours(23, 59, 59, 999);

      filteredOrders = orders.filter(o => {
        if (!o.created_at) return false;
        const d = new Date(o.created_at);
        return d >= yesterdayStart && d <= yesterdayEnd;
      });
    } else if (filter === "last_week") {
      const lastWeekStart = new Date();
      lastWeekStart.setDate(now.getDate() - 7);
      lastWeekStart.setHours(0, 0, 0, 0);

      filteredOrders = orders.filter(o => {
        if (!o.created_at) return false;
        const d = new Date(o.created_at);
        return d >= lastWeekStart && d <= now;
      });
    } else if (filter === "last_month") {
      const currentMonthIndex = now.getMonth();
      const currentYear = now.getFullYear();
      const prevMonthIndex = currentMonthIndex === 0 ? 11 : currentMonthIndex - 1;
      const prevMonthYear = currentMonthIndex === 0 ? currentYear - 1 : currentYear;

      filteredOrders = orders.filter(o => {
        if (!o.created_at) return false;
        const d = new Date(o.created_at);
        return d.getMonth() === prevMonthIndex && d.getFullYear() === prevMonthYear;
      });
    }

    let staffFilteredOrders = [...filteredOrders];
    if (staffFilter !== "all") {
      const targetStaff = staffMembers.find(s => String(s.id) === String(staffFilter));
      if (targetStaff) {
        staffFilteredOrders = staffFilteredOrders.filter(o => 
          o.waiter_name && o.waiter_name.trim().toLowerCase() === targetStaff.name.trim().toLowerCase()
        );
      }
    }

    const totalOrders = staffFilteredOrders.length;
    const totalDelivered = staffFilteredOrders.filter(o => 
      ["delivered", "completed", "ready"].includes(o.status?.toLowerCase())
    ).length;
    const totalCancelled = staffFilteredOrders.filter(o => o.status?.toLowerCase() === "cancelled").length;

    const completedOrdersSum = staffFilteredOrders
      .filter(o => o.status?.toLowerCase() !== "cancelled")
      .reduce((sum, order) => sum + Number(order.total_price || 0), 0);

    let totalCarriedBalance = 0;
    if (staffFilter !== "all") {
      const targetStaff = staffMembers.find(s => String(s.id) === String(staffFilter));
      totalCarriedBalance = targetStaff ? Number(targetStaff.carried_balance || 0) : 0;
    } else {
      totalCarriedBalance = staffMembers.reduce((sum, s) => sum + Number(s.carried_balance || 0), 0);
    }

    const totalRevenue = completedOrdersSum - totalCarriedBalance;
    setStatsData({ totalOrders, totalDelivered, totalCancelled, totalRevenue });

    const deliveryCount = staffFilteredOrders.filter(o => o.order_type?.toLowerCase().includes("delivery")).length;
    const dineInCount = staffFilteredOrders.filter(o => o.order_type?.toLowerCase().includes("dine-in")).length;
    
    const deliveryPct = totalOrders > 0 ? Math.round((deliveryCount / totalOrders) * 100) : 0;
    const dineInPct = totalOrders > 0 ? Math.round((dineInCount / totalOrders) * 100) : 0;
    const cancelledPct = totalOrders > 0 ? Math.round((totalCancelled / totalOrders) * 100) : 0;

    const flowCounts = [0, 0, 0, 0, 0, 0, 0];
    staffFilteredOrders.forEach(o => {
      if (o.created_at) {
        const date = new Date(o.created_at);
        let day = date.getDay(); 
        let adjustedDay = day === 0 ? 6 : day - 1; 
        flowCounts[adjustedDay]++;
      }
    });
    const maxFlow = Math.max(...flowCounts, 1);
    const orderFlowPercentages = flowCounts.map(count => Math.round((count / maxFlow) * 100));
    const topDayIndex = flowCounts.indexOf(Math.max(...flowCounts));

    const staffPerfDaily = [0, 0, 0, 0, 0, 0, 0];
    staffFilteredOrders.forEach(o => {
      if (o.created_at && o.status?.toLowerCase() !== "cancelled") {
        const date = new Date(o.created_at);
        let day = date.getDay();
        let adjustedDay = day === 0 ? 6 : day - 1;
        staffPerfDaily[adjustedDay] += Number(o.total_price || 0);
      }
    });
    const maxStaffPerf = Math.max(...staffPerfDaily, 1);
    const staffPerfPoints = staffPerfDaily.map(val => Math.round((val / maxStaffPerf) * 120));

    const lineColors = ["#F97316", "#3b82f6", "#22c55e", "#a855f7", "#ec4899", "#E11D48", "#06b6d4"];
    let globalMaxVal = 1;
    const staffComputedData = staffMembers.map((staff, idx) => {
      const dailyVals = [0, 0, 0, 0, 0, 0, 0];
      filteredOrders.forEach(o => {
        if (o.waiter_name && o.waiter_name.trim().toLowerCase() === staff.name.trim().toLowerCase() && o.created_at && o.status?.toLowerCase() !== "cancelled") {
          const date = new Date(o.created_at);
          let day = date.getDay();
          let adjustedDay = day === 0 ? 6 : day - 1;
          dailyVals[adjustedDay] += Number(o.total_price || 0);
        }
      });
      const localMax = Math.max(...dailyVals);
      if (localMax > globalMaxVal) globalMaxVal = localMax;
      return { id: staff.id, name: staff.name, color: lineColors[idx % lineColors.length], rawDaily: dailyVals };
    });

    const allStaffTrends = staffComputedData.map(st => ({
      ...st,
      points: st.rawDaily.map(val => Math.round((val / globalMaxVal) * 120))
    }));

    const currentMonthIndex = now.getMonth();
    const currentYear = now.getFullYear();
    const prevMonthIndex = currentMonthIndex === 0 ? 11 : currentMonthIndex - 1;
    const prevMonthYear = currentMonthIndex === 0 ? currentYear - 1 : currentYear;

    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const currentMonthLabel = monthNames[currentMonthIndex];
    const prevMonthLabel = monthNames[prevMonthIndex];

    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    let currentMonthRevenue = 0;
    let prevMonthRevenue = 0;

    orders.forEach(o => {
      if (!o.created_at || o.status?.toLowerCase() === "cancelled") return;
      const d = new Date(o.created_at);
      const m = d.getMonth();
      const y = d.getFullYear();
      const amount = Number(o.total_price || 0);

      if (m === currentMonthIndex && y === currentYear) {
        currentMonthRevenue += amount;
      } else if (m === prevMonthIndex && y === prevMonthYear) {
        prevMonthRevenue += amount;
      }
    });

    const customerMapHeights = flowCounts.map(c => Math.max(20, Math.round((c / maxFlow) * 100)));
    let growthPct = prevMonthRevenue > 0 ? Math.round(((currentMonthRevenue - prevMonthRevenue) / prevMonthRevenue) * 100) : (currentMonthRevenue > 0 ? 100 : 0);
    const targetAchieved = Math.min(100, Math.round((currentMonthRevenue / 50000) * 100));

    setAnalytics({
      pieRatios: { deliveryPct, dineInPct, cancelledPct },
      orderFlow: orderFlowPercentages,
      topDayIndex,
      revenueComparison: { currentMonthTotal: currentMonthRevenue, prevMonthTotal: prevMonthRevenue },
      customerMap: customerMapHeights,
      branchGrowth: { percentage: growthPct, targetAchieved },
      staffPerformanceTrend: staffPerfPoints,
      allStaffPerformanceTrends: allStaffTrends,
      dynamicMonths: { current: currentMonthLabel, previous: prevMonthLabel }
    });
  };

  const cardClassName = `relative rounded-2xl p-6 shadow-2xl transition-all duration-300 backdrop-blur-md overflow-hidden ${
    darkMode 
      ? 'bg-[#111827]/90 border border-orange-500/25 shadow-[0_0_25px_-5px_rgba(249,115,22,0.15)]' 
      : 'bg-white/95 border border-orange-500/20 shadow-[0_10px_30px_-10px_rgba(15,23,42,0.08)]'
  }`;

  const gridColor = darkMode ? "#334155" : "#E2E8F0";

  const circularMetrics = [
    { title: t.dineIn, value: analytics.pieRatios.dineInPct, color: "#EF4444", bg: "#FCA5A5" },
    { title: t.delivery, value: analytics.pieRatios.deliveryPct, color: "#22C55E", bg: "#86EFAC" },
    { title: t.cancelled, value: analytics.pieRatios.cancelledPct, color: "#2563EB", bg: "#BFDBFE" }
  ];

  return (
  <div className={`relative min-h-screen p-6 md:p-8 transition-colors duration-300 overflow-hidden font-sans ${
      darkMode ? 'bg-[#0B1120] text-[#F8FAFC]' : 'bg-[#F8FAFC] text-[#0F172A]'
    }`}>
      
      {/* Background Ambient Layers with Enhanced Glowing Effects */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {darkMode && (
          <>
            {/* Primary Intense Glowing Orb */}
            <div 
              className="absolute rounded-full filter blur-[24px] animate-pulse"
              style={{
                bottom: '-720px',
                left: '-150px',
                width: '750px',
                height: '750px',
                background: 'radial-gradient(circle at 50% 50%, rgba(255, 237, 213, 1) 0%, rgba(249, 115, 22, 0.95) 25%, rgba(194, 65, 12, 0.5) 50%, rgba(11, 17, 32, 0) 75%)',
                boxShadow: 'inset -15px 15px 50px rgba(255, 255, 255, 0.8), 0 0 80px rgba(249, 115, 22, 0.6)'
              }}
            />
            {/* Secondary Accent Neon Glow */}
            <div 
              className="absolute top-[20%] right-[-100px] w-[400px] h-[400px] rounded-full filter blur-[40px] opacity-40"
              style={{
                background: 'radial-gradient(circle, rgba(249, 115, 22, 0.8) 0%, rgba(139, 92, 246, 0.2) 60%, transparent 100%)',
                boxShadow: '0 0 100px rgba(249, 115, 22, 0.4)'
              }}
            />
          </>
        )}

        {!darkMode && (
          <>
            <div className="absolute top-[15%] -left-[100px] w-[260px] h-[260px] rounded-full bg-[#FFEAD5] opacity-80 blur-[4px] shadow-[0_0_30px_rgba(249,115,22,0.2)]" />
            <div className="absolute top-[18%] -right-[80px] w-[220px] h-[220px] rounded-full bg-[#FFEAD5] opacity-80 blur-[4px] shadow-[0_0_30px_rgba(249,115,22,0.2)]" />
          </>
        )}

        <div 
          className="absolute inset-0" 
          style={{
            background: `radial-gradient(ellipse 900px 300px at 10% 85%, rgba(249, 115, 22, ${darkMode ? '0.22' : '0.08'}), transparent)`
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
              <stop offset="0%" stopColor="#F97316" stopOpacity="0.2" />
              <stop offset="35%" stopColor="#FB923C" stopOpacity="1" />
              <stop offset="70%" stopColor="#F97316" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#EA580C" stopOpacity="0.2" />
            </linearGradient>
            
            {/* Glowing Drop Filter for SVG Lines */}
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
      <div className="relative z-10 space-y-8 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight">
              {t.greeting} <span className="text-[#F97316]">{dynamicRoleName}</span> 
            </h1>
            <p className={`text-xs md:text-sm mt-1 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              {t.welcome} | {t.branch}: <span className="text-[#F97316] font-semibold">{dynamicBranchName}</span>
            </p>
          </div>
          
          <div className="flex items-center gap-3 flex-wrap">
            <select 
              value={timeFilter} 
              onChange={(e) => setTimeFilter(e.target.value)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer outline-none border transition ${
                darkMode ? 'bg-[#1F2937] border-[#334155] text-[#F8FAFC]' : 'bg-white border-[#E2E8F0] text-[#0F172A] shadow-sm'
              }`}
            >
              <option value="all">{t.allTime}</option>
              <option value="yesterday">{t.yesterday}</option>
              <option value="last_week">{t.lastWeek}</option>
              <option value="last_month">{t.lastMonth}</option>
            </select>

            <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              ● {t.systemActive}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { title: t.totalRevenue, val: `${statsData.totalRevenue.toLocaleString()} ETB`, sub: t.calculatedLive, icon: <DollarSign size={22} />, color: "text-[#F97316] bg-[#F97316]/10 border-[#F97316]/20" },
            { title: t.totalOrders, val: `${statsData.totalOrders} ${t.ordersUnit}`, sub: `${statsData.totalDelivered} ${t.delivered} / ${statsData.totalCancelled} ${t.cancelled}`, icon: <ShoppingBag size={22} />, color: "text-blue-400 bg-blue-500/10 border-blue-500/20" },
            { title: t.activeTables, val: `${stats.activeTables} / ${stats.totalTables}`, sub: `${Math.max(0, stats.totalTables - stats.activeTables)} ${t.freeTables}`, icon: <Utensils size={22} />, color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" },
            { title: t.kitchenQueue, val: `${stats.kitchenQueue} ${t.queueItems}`, sub: t.avgTime, icon: <Users size={22} />, color: "text-purple-400 bg-purple-500/10 border-purple-500/20" }
          ].map((st, idx) => (
            <div key={idx} className={`${cardClassName} flex items-center justify-between`}>
              <div>
                <p className={`text-xs font-semibold uppercase tracking-wider ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{st.title}</p>
                <h3 className="text-2xl font-black mt-1.5">{st.val}</h3>
                <span className={`text-[11px] flex items-center gap-1 mt-1 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  {st.sub}
                </span>
              </div>
              <div className={`p-3.5 rounded-xl border ${st.color}`}>
                {st.icon}
              </div>
            </div>
          ))}
        </div>

        <div className={cardClassName}>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
            <div>
              <h2 className="text-xl font-bold tracking-tight">Total Revenue Comparison</h2>
              <p className="text-xs text-slate-400">Monthly Sales (Last 2 Months)</p>
            </div>
            <div className="flex items-center gap-6 text-sm font-medium">
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded-full bg-[#8B5CF6]"></span>
                <span className={darkMode ? "text-slate-300" : "text-slate-600"}>
                  {analytics.dynamicMonths?.current || "Current"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded-full bg-[#F59E0B]"></span>
                <span className={darkMode ? "text-slate-300" : "text-slate-600"}>
                  {analytics.dynamicMonths?.previous || "Previous"}
                </span>
              </div>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={revenueGraphData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis dataKey="day" stroke={darkMode ? "#94A3B8" : "#64748B"} tickLine={false} />
                <YAxis
                  stroke={darkMode ? "#94A3B8" : "#64748B"}
                  tickFormatter={(val) => `${val / 1000}k`}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: darkMode ? "#1E293B" : "#FFF",
                    borderColor: gridColor,
                    borderRadius: "8px",
                    color: darkMode ? "#FFF" : "#000",
                  }}
                  formatter={(val) => [`${val.toLocaleString()} ETB`, ""]}
                />
                <Line
                  type="monotone"
                  dataKey={analytics.dynamicMonths?.current || "Current"}
                  stroke="#8B5CF6"
                  strokeWidth={4}
                  dot={{ r: 5, fill: "#8B5CF6", strokeWidth: 2, stroke: "#FFF" }}
                  activeDot={{ r: 8 }}
                />
                <Line
                  type="monotone"
                  dataKey={analytics.dynamicMonths?.previous || "Previous"}
                  stroke="#F59E0B"
                  strokeWidth={4}
                  dot={{ r: 5, fill: "#F59E0B", strokeWidth: 2, stroke: "#FFF" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className={`${cardClassName} flex flex-col justify-between`}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold flex items-center gap-2">
                <PieIcon size={20} className="text-[#F97316]" /> {t.orderDistribution}
              </h3>
              <span className="text-xs text-[#F97316] font-semibold">{t.liveAnalytics}</span>
            </div>
            
            <div className="grid grid-cols-3 gap-2 items-center justify-center my-auto py-4">
              {circularMetrics.map((item, idx) => {
                const chartData = [
                  { name: "Completed", value: item.value },
                  { name: "Remaining", value: Math.max(0, 100 - item.value) },
                ];

                return (
                  <div key={idx} className="flex flex-col items-center">
                    <div className="relative w-24 h-24 sm:w-28 sm:h-28">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={chartData}
                            innerRadius="65%"
                            outerRadius="90%"
                            startAngle={90}
                            endAngle={-270}
                            dataKey="value"
                            stroke="none"
                          >
                            <Cell fill={item.color} />
                            <Cell fill={darkMode ? "#334155" : item.bg} />
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-sm sm:text-base font-bold">{item.value}%</span>
                      </div>
                    </div>
                    <span className={`mt-3 text-xs sm:text-sm font-medium text-center ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                      {item.title}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className={cardClassName}>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold tracking-tight">{t.chartOrder}</h3>
              <button className="flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg border border-teal-500 text-teal-400 hover:bg-teal-500/10 transition">
                <Download className="w-3.5 h-3.5" />
                {t.saveReport}
              </button>
            </div>

            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={orderChartData}>
                  <defs>
                    <linearGradient id="orderGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#F97316" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#F97316" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis dataKey="day" stroke={darkMode ? "#94A3B8" : "#64748B"} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: darkMode ? "#1E293B" : "#FFF",
                      borderColor: gridColor,
                      borderRadius: "8px",
                      color: darkMode ? "#FFF" : "#000",
                    }}
                    formatter={(val) => [`${val} orders`, "Total"]}
                  />
                  <Area
                    type="monotone"
                    dataKey="orders"
                    stroke="#F97316"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#orderGradient)"
                    dot={{ r: 4, fill: "#F97316", stroke: "#FFF", strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className={`${cardClassName} flex flex-col justify-between`}>
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-base font-bold flex items-center gap-2">
                  <MapPin size={18} className="text-[#F97316]" /> {t.customerActivity}
                </h3>
                <span className="text-[10px] bg-[#F97316]/10 text-[#F97316] px-2 py-0.5 rounded font-semibold">{t.geoActivity}</span>
              </div>
              <p className={`text-xs mb-6 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                {t.customerDesc}
              </p>
            </div>

            <div className="h-44 flex items-end justify-between gap-3 px-2 pt-6 border-b border-slate-700/30 pb-2">
              {t.days.map((day, i) => {
                const heightVal = analytics.customerMap[i] || 30;
                return (
                  <div key={i} className="flex flex-col items-center flex-1 h-full justify-end group">
                    <div className="relative w-full flex justify-center">
                      <span className="absolute -top-7 opacity-0 group-hover:opacity-100 transition bg-[#F97316] text-white text-[9px] px-1.5 py-0.5 rounded font-bold">
                        {heightVal}%
                      </span>
                      <motion.div 
                        initial={{ height: 0 }}
                        animate={{ height: `${heightVal}%` }}
                        transition={{ duration: 0.5, delay: i * 0.1 }}
                        className="w-5 rounded-t-lg bg-gradient-to-t from-orange-600 to-[#F97316] shadow-md shadow-[#F97316]/20 group-hover:brightness-125 transition"
                      />
                    </div>
                    <span className={`text-[10px] mt-2 font-medium ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>{day}</span>
                  </div>
                );
              })}
            </div>
            <div className="flex items-center justify-between mt-4 text-[11px] text-slate-400">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#F97316]"></span> {t.peakZones}</span>
              <span className="text-[#F97316] font-semibold">Jigjiga Central & Suburbs</span>
            </div>
          </div>

          <div className={`${cardClassName} flex flex-col justify-between`}>
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-base font-bold flex items-center gap-2">
                  <TrendingUp size={18} className="text-emerald-400" /> {t.branchGrowth}
                </h3>
                <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded font-semibold">{t.targetStats}</span>
              </div>
              <p className={`text-xs mb-4 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                {t.growthDesc}
              </p>
            </div>

            <div className="space-y-4 my-auto">
              <div className={`p-4 rounded-xl border ${darkMode ? 'bg-[#1F2937]/50 border-[#334155]' : 'bg-slate-50 border-slate-200'}`}>
                <div className="flex justify-between items-center mb-1.5">
                  <span className={`text-xs font-semibold ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>{t.growthPct}</span>
                  <span className="text-sm font-black text-emerald-400 flex items-center gap-1">
                    <ArrowUpRight size={14} /> +{analytics.branchGrowth.percentage}%
                  </span>
                </div>
                <div className="w-full bg-slate-700/30 h-2 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full rounded-full transition-all duration-1000" style={{ width: `${Math.min(100, Math.max(15, analytics.branchGrowth.percentage))}%` }}></div>
                </div>
              </div>

              <div className={`p-4 rounded-xl border ${darkMode ? 'bg-[#1F2937]/50 border-[#334155]' : 'bg-slate-50 border-slate-200'}`}>
                <div className="flex justify-between items-center mb-1.5">
                  <span className={`text-xs font-semibold ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>{t.monthlyTarget}</span>
                  <span className="text-sm font-black text-[#F97316] flex items-center gap-1">
                    <Target size={14} /> {analytics.branchGrowth.targetAchieved}%
                  </span>
                </div>
                <div className="w-full bg-slate-700/30 h-2 rounded-full overflow-hidden">
                  <div className="bg-[#F97316] h-full rounded-full transition-all duration-1000" style={{ width: `${analytics.branchGrowth.targetAchieved}%` }}></div>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-700/30 text-[11px] text-slate-400 flex justify-between">
              <span>{t.goal}</span>
              <span className="text-emerald-400 font-semibold">{t.onTrack}</span>
            </div>
          </div>

          <div className={`${cardClassName} flex flex-col justify-between`}>
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-base font-bold flex items-center gap-2">
                  <Star size={18} className="text-[#F97316] fill-[#F97316]" /> {t.reviewsTitle}
                </h3>
                <span className="text-[10px] bg-[#F97316]/10 text-[#F97316] px-2 py-0.5 rounded font-semibold">4.9 / 5.0 Rating</span>
              </div>
              <p className={`text-xs mb-4 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                {t.reviewsDesc}
              </p>
            </div>

            <div className="space-y-3 my-auto">
              {reviews.slice(0, 2).map((rev) => (
                <div key={rev.id} className={`p-3.5 rounded-xl border transition ${
                  darkMode ? 'bg-[#1F2937]/40 border-[#334155]' : 'bg-slate-50 border-slate-200'
                }`}>
                  <div className="flex justify-between items-center mb-1">
                    <h4 className="font-semibold text-xs text-current">{rev.name}</h4>
                    <div className="flex items-center gap-1 bg-[#F97316]/10 px-1.5 py-0.5 rounded border border-[#F97316]/20">
                      <Star size={10} className="text-[#F97316] fill-[#F97316]" />
                      <span className="text-[10px] font-bold text-[#F97316]">{rev.rating}</span>
                    </div>
                  </div>
                  <p className={`text-[11px] italic line-clamp-2 ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>"{rev.comment}"</p>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-700/30 flex justify-between items-center text-xs">
              <span className="text-slate-400">{t.totalReviews}: {reviews.length}+</span>
              <button onClick={() => navigate('/reports')} className="text-[#F97316] font-bold hover:underline flex items-center gap-1">
                {t.seeAll} →
              </button>
            </div>
          </div>
        </div>

        <div className={cardClassName}>
          <div className="flex items-center justify-between mb-4 flex-wrap gap-4">
            <div>
              <h3 className="text-lg font-bold flex items-center gap-2">
                <Users size={18} className="text-[#F97316]" /> {t.staffPerf}
              </h3>
              <p className={`text-xs mt-0.5 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t.staffPerfDesc}</p>
            </div>
            <div>
              <select
                value={selectedStaffFilter}
                onChange={(e) => setSelectedStaffFilter(e.target.value)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer outline-none border ${
                  darkMode ? 'bg-[#1F2937] border-[#334155] text-slate-200' : 'bg-slate-100 border-slate-300 text-slate-800'
                }`}
              >
                <option value="all">{t.allStaff}</option>
                {staffList.map((st) => (
                  <option key={st.id} value={st.id}>{st.name} ({st.role})</option>
                ))}
              </select>
            </div>
          </div>

          {selectedStaffFilter === "all" && analytics.allStaffPerformanceTrends.length > 0 && (
            <div className={`flex flex-wrap gap-3 mb-4 p-2.5 rounded-xl border ${darkMode ? 'bg-[#1F2937]/50 border-[#334155]' : 'bg-slate-50 border-slate-200'}`}>
              {analytics.allStaffPerformanceTrends.map((st) => (
                <div key={st.id} className="flex items-center gap-2 text-xs">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: st.color }}></span>
                  <span className={`font-medium ${darkMode ? 'text-slate-200' : 'text-slate-700'}`}>{st.name}</span>
                </div>
              ))}
            </div>
          )}

          <div className="relative w-full h-48">
            <svg viewBox="0 0 700 160" className="w-full h-full overflow-visible">
              {[0, 40, 80, 120, 160].map((y, i) => (
                <line key={i} x1="40" y1={y} x2="680" y2={y} stroke={darkMode ? "#334155" : "#E2E8F0"} strokeWidth="1" strokeDasharray="3 3" />
              ))}
              
              {selectedStaffFilter === "all" ? (
                analytics.allStaffPerformanceTrends.map((staffObj) => {
                  const pts = staffObj.points;
                  const pathString = `M 70 ${150 - (pts[0] || 0)} C 170 ${150 - (pts[1] || 0)}, 270 ${150 - (pts[2] || 0)}, 370 ${150 - (pts[3] || 0)} C 470 ${150 - (pts[4] || 0)}, 570 ${150 - (pts[5] || 0)}, 670 ${150 - (pts[6] || 0)}`;
                  return (
                    <g key={staffObj.id}>
                      <path d={pathString} fill="none" stroke={staffObj.color} strokeWidth="2.5" strokeLinecap="round" />
                      {t.days.map((_, i) => (
                        <circle key={i} cx={70 + i * (600 / 6)} cy={150 - (pts[i] || 0)} r="3" fill={staffObj.color} stroke={darkMode ? "#111827" : "#FFFFFF"} strokeWidth="1" />
                      ))}
                    </g>
                  );
                })
              ) : (
                <>
                  <path 
                    d={`M 70 ${150 - (analytics.staffPerformanceTrend[0] || 0)} C 170 ${150 - (analytics.staffPerformanceTrend[1] || 0)}, 270 ${150 - (analytics.staffPerformanceTrend[2] || 0)}, 370 ${150 - (analytics.staffPerformanceTrend[3] || 0)} C 470 ${150 - (analytics.staffPerformanceTrend[4] || 0)}, 570 ${150 - (analytics.staffPerformanceTrend[5] || 0)}, 670 ${150 - (analytics.staffPerformanceTrend[6] || 0)}`}
                    fill="none" stroke={gold} strokeWidth="3" strokeLinecap="round" 
                  />
                  {t.days.map((_, i) => (
                    <circle key={i} cx={70 + i * (600 / 6)} cy={150 - (analytics.staffPerformanceTrend[i] || 0)} r="4" fill={gold} stroke={darkMode ? "#111827" : "#FFFFFF"} strokeWidth="2" />
                  ))}
                </>
              )}

              {t.days.map((day, i) => (
                <text key={i} x={70 + i * (600 / 6)} y="175" fill={darkMode ? "#94A3B8" : "#64748B"} fontSize="11" textAnchor="middle">{day}</text>
              ))}
            </svg>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className={`lg:col-span-2 ${cardClassName}`}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold">{t.recentOrders}</h3>
              <button onClick={() => navigate('/orders')} className="text-xs text-[#F97316] hover:underline font-semibold flex items-center gap-1">
                {t.seeAll} <ArrowRight size={14} />
              </button>
            </div>

            <div className="overflow-x-auto">
              {loading ? (
                <div className="flex justify-center p-8 text-[#F97316]">
                  <Loader2 className="animate-spin" size={28} />
                </div>
              ) : (
                <table className={`w-full text-left text-sm ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                  <thead className={`text-xs uppercase border-b ${darkMode ? 'bg-[#1F2937]/80 text-slate-400 border-[#334155]' : 'bg-slate-100 text-slate-600 border-slate-200'}`}>
                    <tr>
                      <th className="px-4 py-3 rounded-l-lg">ID</th>
                      <th className="px-4 py-3">{t.customerHeader}</th>
                      <th className="px-4 py-3">{t.typeHeader}</th>
                      <th className="px-4 py-3">{t.priceHeader}</th>
                      <th className="px-4 py-3 rounded-r-lg">{t.statusHeader}</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${darkMode ? 'divide-[#334155]' : 'divide-slate-200'}`}>
                    {recentOrders.map((ord) => (
                      <tr key={ord.id} className={`transition ${darkMode ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50'}`}>
                        <td className="px-4 py-3 font-semibold text-current">#{String(ord.id).slice(0, 6)}</td>
                        <td className="px-4 py-3">{ord.customer_name || 'Customer'}</td>
                        <td className="px-4 py-3">
                          <span className="px-2 py-0.5 rounded text-[11px] bg-blue-500/10 text-blue-400 font-medium">
                            {ord.order_type || 'Dine-In'}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-bold text-[#F97316]">{ord.total_price} ETB</td>
                        <td className="px-4 py-3">
                          <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                            ['completed', 'delivered', 'ready'].includes(ord.status?.toLowerCase())
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                              : ord.status?.toLowerCase() === 'cancelled'
                              ? 'bg-red-500/10 text-red-400 border-red-500/20'
                              : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                          }`}>
                            {ord.status || 'Pending'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          <div className={`${cardClassName} flex flex-col justify-between`}>
            <div>
              <h3 className="text-lg font-bold mb-4">{t.inventoryAlerts}</h3>
              <div className="space-y-3">
                {inventoryAlerts.length > 0 ? (
                  inventoryAlerts.map((item) => (
                    <div key={item.id} className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 flex items-start gap-3">
                      <AlertTriangle className="text-red-400 shrink-0 mt-0.5" size={18} />
                      <div>
                        <h4 className="text-xs font-bold text-red-300">{item.name}</h4>
                        <p className={`text-[11px] mt-0.5 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                          {t.remaining}: {item.quantity} {item.unit || 'KG'}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-emerald-400 italic p-3">{t.noAlerts}</p>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-700/30 mt-4">
              <button onClick={() => navigate('/inventory')} className={`w-full py-2.5 border font-semibold text-xs rounded-xl transition ${
                darkMode ? 'bg-[#1F2937] hover:bg-slate-800 border-[#334155] text-white' : 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
              }`}>
                {t.seeInventory} →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
import React from "react";
import {
  Activity,
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  CreditCard,
  Loader2,
  Receipt,
  Sparkles,
  WalletCards,
} from "lucide-react";

import StatCard from "./shared/StatCard";
import PaymentStatusChart from "./shared/PaymentStatusChart";

// ============================================================
// APP CONTEXT
// ============================================================
// If your AppContext is located somewhere else, only change
// this import path. The rest of the code remains unchanged.
import { useApp } from "../../contexts/appContext";

/* ============================================================
   TYPES
============================================================ */

interface CashierDashboardProps {
  t: any;
  darkMode: boolean;
  currentUser: any;

  dbStats: any;

  selectedYear: string;
  setSelectedYear: (value: string) => void;

  todaySchedule: any[];
  liveActivities: any[];

  loadingMetrics: boolean;
  loadingSchedule: boolean;
  loadingActivity: boolean;

  aiFeeDesc?: string;
}

/* ============================================================
   COMPONENT
============================================================ */

export default function CashierDashboard({
  t,
  darkMode,
  currentUser,

  dbStats,

  selectedYear,
  setSelectedYear,

  todaySchedule,
  liveActivities,

  loadingMetrics,
  loadingSchedule,
  loadingActivity,

  aiFeeDesc,
}: CashierDashboardProps) {
  void selectedYear;
  void setSelectedYear;
  void todaySchedule;
  void loadingSchedule;

  /* ==========================================================
     APP CONTEXT
  ========================================================== */

  const appContext = useApp() as any;

  const language =
    appContext?.language ??
    appContext?.currentLanguage ??
    "en";

  const cashierId = String(
    currentUser?.id ??
      currentUser?.userId ??
      currentUser?.user_id ??
      currentUser?.profile?.id ??
      ""
  ).trim();

  const cashierBranchId = String(
    currentUser?.branchId ??
      currentUser?.school_branch_id ??
      currentUser?.schoolBranchId ??
      ""
  ).trim();

  const rawActivities = Array.isArray(liveActivities) ? liveActivities : [];

  const hasAnyActorId = rawActivities.some((activity: any) => {
    const actorId =
      activity?.userId ??
      activity?.user_id ??
      activity?.createdBy ??
      activity?.created_by ??
      activity?.actorId ??
      activity?.actor_id ??
      activity?.user?.id ??
      activity?.actor?.id;
    return actorId != null && String(actorId).trim() !== "";
  });

  const cashierActivities = rawActivities.filter((activity: any) => {
    const actorId =
      activity?.userId ??
      activity?.user_id ??
      activity?.createdBy ??
      activity?.created_by ??
      activity?.actorId ??
      activity?.actor_id ??
      activity?.user?.id ??
      activity?.actor?.id;

    if (cashierId && actorId != null && String(actorId).trim() !== "") {
      return String(actorId).trim() === cashierId;
    }

    if (!hasAnyActorId && cashierBranchId && activity?.branchId != null) {
      return String(activity.branchId).trim() === cashierBranchId;
    }

    return !hasAnyActorId;
  });

  /* ==========================================================
     TRANSLATION HELPER
  ========================================================== */

  const translations: Record<
    string,
    Record<string, string>
  > = {
    en: {
      financeCenter: "Finance Center",
      dailyCollectionsPayments:
        "Daily collections, payments and outstanding fees",
      paymentSystemActive: "Payment System Active",

      dailyCollection: "Daily Collection",
      todaysCollectedAmount:
        "Today's collected amount",

      totalRevenue: "Total Revenue",
      collectedFees: "Collected fees",

      pendingFees: "Pending Fees",
      pendingRecords: "pending records",

      collectionRate: "Collection Rate",
      collectedVsTotalTracked:
        "Collected vs total tracked",

      collectionOverview: "Collection Overview",
      currentFinancialPerformance:
        "Current financial performance",

      paymentStatus: "Payment Status",
      collectedVsOutstanding:
        "Collected vs outstanding fees",

      financialSummary: "Financial Summary",
      currentCollectionPosition:
        "Current collection position",

      collected: "Collected",
      pending: "Pending",
      totalTracked: "Total Tracked",

      collectionProgress:
        "Collection Progress",

      cashierInsights: "Cashier Insights",
      financialObservations:
        "Automated observations from your financial data",

      collection: "Collection",
      outstandingFees: "Outstanding Fees",
      transactions: "Transactions",

      monitorDailyCollections:
        "Monitor daily collections and keep payment records up to date.",

      outstandingFeesMessage:
        "There are ETB {amount} in outstanding fees requiring follow-up.",

      noOutstandingFees:
        "No outstanding fees are currently recorded.",

      transactionsRecorded:
        "{count} transactions have been recorded today.",

      transactionActivity:
        "Transaction activity will appear here as payments are recorded.",

      todaysFinancialActivity:
        "Today's financial activity",

      today: "Today",
      todaysCollection: "Today's Collection",

      latestPaymentActivity:
        "Latest payment and system activity",

      liveActivity: "Live Activity",

      noRecentActivity:
        "No recent activity",

      paymentRecordsSynchronized:
        "Payment records synchronized",

      latestAvailableData:
        "Financial dashboard is using the latest available data",

      active: "Active",

      loading: "Loading...",
    },

    so: {
      financeCenter: "Xarunta Maaliyadda",
      dailyCollectionsPayments:
        "Ururinta maalinlaha ah, lacag-bixinnada iyo khidmadaha harsan",
      paymentSystemActive:
        "Nidaamka Lacag-bixintu Wuu Shaqaynayaa",

      dailyCollection: "Ururinta Maanta",
      todaysCollectedAmount:
        "Lacagta maanta la ururiyey",

      totalRevenue: "Dakhliga Guud",
      collectedFees: "Khidmadaha la ururiyey",

      pendingFees: "Khidmadaha Harsan",
      pendingRecords: "diiwaan oo harsan",

      collectionRate: "Heerka Ururinta",
      collectedVsTotalTracked:
        "La ururiyey marka loo eego wadarta",

      collectionOverview: "Guudmarka Ururinta",
      currentFinancialPerformance:
        "Waxqabadka maaliyadeed ee hadda",

      paymentStatus: "Xaaladda Lacag-bixinta",
      collectedVsOutstanding:
        "La ururiyey marka loo eego kuwa harsan",

      financialSummary: "Soo Koobidda Maaliyadda",
      currentCollectionPosition:
        "Xaaladda ururinta hadda",

      collected: "La Ururiyey",
      pending: "Harsan",
      totalTracked: "Wadarta La Raacay",

      collectionProgress:
        "Horumarka Ururinta",

      cashierInsights: "Aragtiyada AI (Cashier)",
      financialObservations:
        "Falanqayn otomaatig ah oo laga sameeyey xogta maaliyadda",

      collection: "Ururin",
      outstandingFees: "Khidmadaha Harsan",
      transactions: "Macamalaadka",

      monitorDailyCollections:
        "La soco ururinta maalinlaha ah oo hubi in diiwaannada lacag-bixintu ay cusboon yihiin.",

      outstandingFeesMessage:
        "Waxaa jira ETB {amount} oo khidmad ah oo harsan oo u baahan dabagal.",

      noOutstandingFees:
        "Hadda lama diiwaangelin khidmad harsan.",

      transactionsRecorded:
        "Maanta waxaa la diiwaangeliyey {count} macaamil.",

      transactionActivity:
        "Hawlaha lacag-bixintu halkan ayay ka muuqan doonaan marka lacag la diiwaangeliyo.",

      todaysFinancialActivity:
        "Hawlaha maaliyadeed ee maanta",

      today: "Maanta",
      todaysCollection: "Ururinta Maanta",

      latestPaymentActivity:
        "Lacag-bixinnadii iyo hawlihii ugu dambeeyey",

      liveActivity: "Hawlaha Tooska ah",

      noRecentActivity:
        "Hawl dhowaan dhacay ma jiro",

      paymentRecordsSynchronized:
        "Diiwaannada lacag-bixinta waa la waafajiyey",

      latestAvailableData:
        "Dashboard-ka maaliyaddu wuxuu isticmaalayaa xogta ugu dambeysa ee la heli karo",

      active: "Firfircoon",

      loading: "Waa la soo dejinayaa...",
    },

    am: {
      financeCenter: "የፋይናንስ ማዕከል",
      dailyCollectionsPayments:
        "ዕለታዊ ስብስቦች፣ ክፍያዎች እና ያልተከፈሉ ክፍያዎች",
      paymentSystemActive:
        "የክፍያ ስርዓቱ ንቁ ነው",

      dailyCollection: "የዛሬ ስብስብ",
      todaysCollectedAmount:
        "ዛሬ የተሰበሰበው መጠን",

      totalRevenue: "ጠቅላላ ገቢ",
      collectedFees: "የተሰበሰቡ ክፍያዎች",

      pendingFees: "ያልተከፈሉ ክፍያዎች",
      pendingRecords: "ያልተከፈሉ መዝገቦች",

      collectionRate: "የስብስብ መጠን",
      collectedVsTotalTracked:
        "የተሰበሰበው ከጠቅላላው ጋር",

      collectionOverview: "የስብስብ አጠቃላይ እይታ",
      currentFinancialPerformance:
        "የአሁኑ የፋይናንስ አፈጻጸም",

      paymentStatus: "የክፍያ ሁኔታ",
      collectedVsOutstanding:
        "የተሰበሰበው ከቀሪው ጋር",

      financialSummary: "የፋይናንስ ማጠቃለያ",
      currentCollectionPosition:
        "የአሁኑ የስብስብ ሁኔታ",

      collected: "የተሰበሰበ",
      pending: "ቀሪ",
      totalTracked: "ጠቅላላ",

      collectionProgress:
        "የስብስብ እድገት",

      cashierInsights: "የAI ግንዛቤዎች",
      financialObservations:
        "ከፋይናንስ መረጃ የተወሰዱ ራስ-ሰር ትንታኔዎች",

      collection: "ስብስብ",
      outstandingFees: "ያልተከፈሉ ክፍያዎች",
      transactions: "ግብይቶች",

      monitorDailyCollections:
        "ዕለታዊ ስብስቦችን ይከታተሉ እና የክፍያ መዝገቦችን ወቅታዊ ያድርጉ።",

      outstandingFeesMessage:
        "ETB {amount} ያልተከፈለ ክፍያ አለ፣ ክትትል ያስፈልገዋል።",

      noOutstandingFees:
        "በአሁኑ ጊዜ ያልተከፈለ ክፍያ የለም።",

      transactionsRecorded:
        "ዛሬ {count} ግብይቶች ተመዝግበዋል።",

      transactionActivity:
        "ክፍያዎች ሲመዘገቡ የግብይት እንቅስቃሴ እዚህ ይታያል።",

      todaysFinancialActivity:
        "የዛሬ የፋይናንስ እንቅስቃሴ",

      today: "ዛሬ",
      todaysCollection: "የዛሬ ስብስብ",

      latestPaymentActivity:
        "የቅርብ ጊዜ የክፍያ እና የስርዓት እንቅስቃሴ",

      liveActivity: "ቀጥታ እንቅስቃሴ",

      noRecentActivity:
        "የቅርብ ጊዜ እንቅስቃሴ የለም",

      paymentRecordsSynchronized:
        "የክፍያ መዝገቦች ተመሳስለዋል",

      latestAvailableData:
        "የፋይናንስ dashboard የቅርብ ጊዜ የሚገኝ መረጃን እየተጠቀመ ነው",

      active: "ንቁ",

      loading: "በመጫን ላይ...",
    },
  };

  /* ==========================================================
     TRANSLATION FUNCTION
  ========================================================== */

  const tr = (
    key: string,
    replacements?: Record<string, string | number>
  ) => {
    let value =
      translations?.[language]?.[key] ??
      translations?.en?.[key] ??
      key;

    try {
      if (typeof t === "function") {
        const contextValue = t(key);

        if (
          contextValue &&
          contextValue !== key
        ) {
          value = contextValue;
        }
      }
    } catch {
      // Keep local translation fallback.
    }

    if (replacements) {
      Object.entries(replacements).forEach(
        ([placeholder, replacement]) => {
          value = value.replace(
            `{${placeholder}}`,
            String(replacement)
          );
        }
      );
    }

    return value;
  };

  /* ==========================================================
     COMMON CARD STYLES
  ========================================================== */

  const cardClass = `
    rounded-3xl
    border
    shadow-sm
    relative
    overflow-hidden
    transition-all
    duration-500
    ease-out
    hover:-translate-y-1
    ${
      darkMode
        ? "bg-[#0B1120] border-blue-500/15 hover:border-blue-500/40 hover:shadow-[0_0_30px_rgba(59,130,246,0.14)]"
        : "bg-white border-slate-200 hover:border-blue-300 hover:shadow-[0_0_30px_rgba(59,130,246,0.12)]"
    }
  `;

  const softCardClass = `
    rounded-2xl
    border
    relative
    overflow-hidden
    transition-all
    duration-500
    ease-out
    hover:-translate-y-1
    ${
      darkMode
        ? "bg-slate-900/50 border-slate-800 hover:border-blue-500/30 hover:shadow-[0_0_25px_rgba(59,130,246,0.10)]"
        : "bg-slate-50 border-slate-200 hover:border-blue-200 hover:shadow-[0_0_25px_rgba(59,130,246,0.10)]"
    }
  `;

  const animatedCardClass = `
    ${softCardClass}
    dashboard-card-enter
  `;

  /* ==========================================================
     DATABASE VALUES
  ========================================================== */

  const totalRevenue = Number(
    dbStats?.totalRevenue ?? 0
  );

  const pendingFees = Number(
    dbStats?.pendingFees ?? 0
  );

  const pendingFeesCount = Number(
    dbStats?.pendingFeesCount ?? 0
  );

  const totalTracked =
    totalRevenue + pendingFees;

  const collectionRate =
    totalTracked > 0
      ? Math.round(
          (totalRevenue / totalTracked) * 100
        )
      : 0;

  const pendingRate =
    totalTracked > 0
      ? Math.min(100, Math.max(0, Math.round((pendingFees / totalTracked) * 100)))
      : 0;

  const todayTransactions = Number(
    dbStats?.todayTransactions ??
      dbStats?.transactionsToday ??
      0
  );

  const todayCollection = Number(
    dbStats?.todayCollection ??
      dbStats?.dailyCollection ??
      totalRevenue
  );

  const txPct = Math.min(
    100,
    Math.max(
      todayTransactions > 0 ? 18 : 0,
      Math.round((todayTransactions / Math.max(20, pendingFeesCount + todayTransactions)) * 100)
    )
  );

  const renderSpeedometerPie = ({
    percent,
    centerLabel,
    subLabel,
    strokeColor,
    trackColor,
  }: {
    percent: number;
    centerLabel: string;
    subLabel: string;
    strokeColor: string;
    trackColor: string;
  }) => {
    const clamped = Math.min(100, Math.max(0, percent));
    const radius = 54;
    const circumference = Math.PI * radius;
    const dashOffset = circumference * (1 - clamped / 100);

    return (
      <div className="relative flex flex-col items-center justify-center pt-1 pb-1 select-none">
        <svg viewBox="0 0 140 84" className="w-28 sm:w-40 h-16 sm:h-24 overflow-visible" aria-hidden="true">
          {[0, 0.25, 0.5, 0.75, 1].map((tStep, i) => {
            const angle = Math.PI - tStep * Math.PI;
            const x1 = 70 + (radius - 9) * Math.cos(angle);
            const y1 = 70 - (radius - 9) * Math.sin(angle);
            const x2 = 70 + (radius - 4) * Math.cos(angle);
            const y2 = 70 - (radius - 4) * Math.sin(angle);
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={darkMode ? "rgba(148,163,184,0.35)" : "rgba(100,116,139,0.35)"}
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            );
          })}

          <path
            d={`M ${70 - radius} 70 A ${radius} ${radius} 0 0 1 ${70 + radius} 70`}
            fill="none"
            stroke={trackColor}
            strokeWidth="11"
            strokeLinecap="round"
          />

          <path
            d={`M ${70 - radius} 70 A ${radius} ${radius} 0 0 1 ${70 + radius} 70`}
            fill="none"
            stroke={strokeColor}
            strokeWidth="11"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className="transition-all duration-700 ease-out"
            style={{ filter: `drop-shadow(0 0 8px ${strokeColor}55)` }}
          />
        </svg>

        <div className="-mt-5 sm:-mt-7 text-center">
          <div className="text-sm sm:text-lg font-black tracking-tight leading-none" style={{ color: strokeColor }}>
            {centerLabel}
          </div>
          <div className="text-[9px] sm:text-[10px] font-bold text-slate-400 mt-1 truncate max-w-[120px] sm:max-w-none">
            {subLabel}
          </div>
        </div>
      </div>
    );
  };

  /* ==========================================================
     RENDER
  ========================================================== */

  return (
    <>
      <style>
        {`
          @keyframes dashboardFadeUp {
            0% {
              opacity: 0;
              transform: translateY(16px) scale(0.985);
            }

            100% {
              opacity: 1;
              transform: translateY(0) scale(1);
            }
          }

          @keyframes dashboardGlow {
            0%, 100% {
              opacity: .35;
              transform: scale(1);
            }

            50% {
              opacity: .65;
              transform: scale(1.08);
            }
          }

          @keyframes dashboardPulseGlow {
            0%, 100% {
              box-shadow: 0 0 0 rgba(59,130,246,0);
            }

            50% {
              box-shadow: 0 0 28px rgba(59,130,246,.12);
            }
          }

          .dashboard-card-enter {
            animation: dashboardFadeUp .55s ease-out both;
          }

          .dashboard-glow-orb {
            animation: dashboardGlow 5s ease-in-out infinite;
          }

          .dashboard-pulse-glow {
            animation: dashboardPulseGlow 4s ease-in-out infinite;
          }

          @media (prefers-reduced-motion: reduce) {
            .dashboard-card-enter,
            .dashboard-glow-orb,
            .dashboard-pulse-glow {
              animation: none !important;
            }
          }
        `}
      </style>

      <div className="space-y-4 sm:space-y-6 min-w-0">

        {/* 1. CASHIER HEADER / FINANCIAL HEALTH */}
        <section
          className={`
            dashboard-card-enter
            p-4 sm:p-6
            rounded-3xl
            border
            shadow-xl
            relative
            overflow-hidden
            dashboard-pulse-glow
            ${
              darkMode
                ? "bg-gradient-to-br from-[#0B1120] to-[#040812] border-blue-500/30"
                : "bg-gradient-to-br from-white to-slate-50 border-slate-200"
            }
          `}
          style={{
            animationDelay: "0ms",
          }}
        >
          <div
            className="
              dashboard-glow-orb
              absolute
              top-0
              right-0
              w-96
              h-96
              bg-blue-500/5
              rounded-full
              blur-3xl
              pointer-events-none
            "
          />

          <div className="absolute bottom-0 left-0 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5 sm:mb-6">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center shadow-[0_0_18px_rgba(59,130,246,0.18)]">
                    <WalletCards size={16} />
                  </div>
                  <span className="text-xs font-black uppercase tracking-wider text-blue-500">
                    {tr("financeCenter")}
                  </span>
                </div>

                <h2 className="text-base sm:text-lg font-black">
                  {tr("financeCenter")}
                </h2>

                <p className="text-xs text-slate-400 mt-1">
                  {tr("dailyCollectionsPayments")}
                </p>
              </div>

              <div className="flex items-center gap-2 self-start md:self-auto">
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-green-500/10 border border-green-500/20 shadow-[0_0_18px_rgba(34,197,94,0.10)]">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-xs font-bold text-green-500">
                    {tr("paymentSystemActive")}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 [&>*]:min-w-0">
              <div className="dashboard-card-enter" style={{ animationDelay: "80ms" }}>
                <StatCard
                  title={tr("dailyCollection")}
                  value={`ETB ${todayCollection.toLocaleString()}`}
                  subtitle={tr("todaysCollectedAmount")}
                  icon={WalletCards}
                  darkMode={darkMode}
                  loading={loadingMetrics}
                  iconClassName="bg-green-500/10 text-green-500"
                  valueClassName="text-green-500"
                />
              </div>

              <div className="dashboard-card-enter" style={{ animationDelay: "150ms" }}>
                <StatCard
                  title={tr("totalRevenue")}
                  value={`ETB ${totalRevenue.toLocaleString()}`}
                  subtitle={tr("collectedFees")}
                  icon={Receipt}
                  darkMode={darkMode}
                  loading={loadingMetrics}
                  iconClassName="bg-blue-500/10 text-blue-500"
                  valueClassName="text-blue-500"
                />
              </div>

              <div className="dashboard-card-enter" style={{ animationDelay: "220ms" }}>
                <StatCard
                  title={tr("pendingFees")}
                  value={`ETB ${pendingFees.toLocaleString()}`}
                  subtitle={`${pendingFeesCount.toLocaleString()} ${tr("pendingRecords")}`}
                  icon={CreditCard}
                  darkMode={darkMode}
                  loading={loadingMetrics}
                  iconClassName="bg-orange-500/10 text-orange-500"
                  valueClassName="text-orange-500"
                />
              </div>

              <div className="dashboard-card-enter" style={{ animationDelay: "290ms" }}>
                <StatCard
                  title={tr("collectionRate")}
                  value={`${collectionRate}%`}
                  subtitle={tr("collectedVsTotalTracked")}
                  icon={CheckCircle2}
                  darkMode={darkMode}
                  loading={loadingMetrics}
                  iconClassName="bg-purple-500/10 text-purple-500"
                  valueClassName="text-purple-500"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 2. COLLECTION OVERVIEW */}
        <div
          className={`
            dashboard-card-enter
            p-3.5 sm:p-6
            rounded-3xl
            border
            shadow-sm
            relative
            overflow-hidden
            ${
              darkMode
                ? "bg-gradient-to-r from-blue-950/20 via-[#0B1120] to-[#0B1120] border-blue-500/30"
                : "bg-blue-50/40 border-blue-200"
            }
          `}
          style={{
            animationDelay: "360ms",
          }}
        >
          <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-blue-500/5 blur-3xl pointer-events-none" />

          <section className="relative z-10">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center shadow-[0_0_18px_rgba(59,130,246,0.14)]">
                <BarChart3 size={17} />
              </div>

              <div>
                <h2 className="text-sm sm:text-base font-black">
                  {tr("collectionOverview")}
                </h2>
                <p className="text-xs text-slate-400">
                  {tr("currentFinancialPerformance")}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
              <div className="lg:col-span-2 min-w-0">
                <PaymentStatusChart
                  collected={totalRevenue}
                  pending={pendingFees}
                  loading={loadingMetrics}
                  darkMode={darkMode}
                  title={tr("paymentStatus")}
                  subtitle={tr("collectedVsOutstanding")}
                />
              </div>

              <div className={`${cardClass} p-4 sm:p-6 dashboard-card-enter min-w-0`} style={{ animationDelay: "430ms" }}>
                <div className="absolute -top-10 -right-10 w-28 h-28 bg-blue-500/5 rounded-full blur-2xl pointer-events-none" />

                <div className="flex items-center gap-2 mb-5 relative z-10">
                  <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
                    <BarChart3 size={15} />
                  </div>

                  <div>
                    <h3 className="text-sm font-black">
                      {tr("financialSummary")}
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      {tr("currentCollectionPosition")}
                    </p>
                  </div>
                </div>

                <div className="space-y-4 relative z-10">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-slate-400">{tr("collected")}</span>
                    <strong className="text-xs sm:text-sm text-green-500 truncate">
                      ETB {totalRevenue.toLocaleString()}
                    </strong>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-slate-400">{tr("pending")}</span>
                    <strong className="text-xs sm:text-sm text-orange-500 truncate">
                      ETB {pendingFees.toLocaleString()}
                    </strong>
                  </div>

                  <div className="h-px bg-slate-500/10" />

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold">{tr("totalTracked")}</span>
                    <strong className="text-xs sm:text-sm text-blue-500 truncate">
                      ETB {totalTracked.toLocaleString()}
                    </strong>
                  </div>

                  <div className="pt-2">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400">
                        {tr("collectionProgress")}
                      </span>
                      <span className="text-xs font-black text-blue-500">
                        {collectionRate}%
                      </span>
                    </div>

                    <div className="h-2 rounded-full bg-slate-500/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-blue-500 transition-all duration-700 shadow-[0_0_12px_rgba(59,130,246,0.45)]"
                        style={{ width: `${collectionRate}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* 3. CASHIER INSIGHTS */}
        <div
          className={`
            dashboard-card-enter
            p-4 sm:p-6
            rounded-3xl
            border
            shadow-sm
            relative
            overflow-hidden
            ${
              darkMode
                ? "bg-gradient-to-r from-blue-950/20 via-[#0B1120] to-[#0B1120] border-blue-500/30"
                : "bg-blue-50/40 border-blue-200"
            }
          `}
          style={{
            animationDelay: "500ms",
          }}
        >
          <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

          <section className="relative z-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-500 flex items-center justify-center shadow-[0_0_18px_rgba(59,130,246,0.14)]">
                  <Sparkles size={17} />
                </div>

                <div>
                  <h2 className="text-sm sm:text-base font-black tracking-tight">
                    {tr("cashierInsights")}
                  </h2>
                  <p className="text-xs text-slate-400">
                    {tr("financialObservations")}
                  </p>
                </div>
              </div>

              <span className="hidden md:inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 self-start sm:self-auto">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                Gauge Telemetry
              </span>
            </div>

            <div className="grid grid-cols-2 xl:grid-cols-3 gap-2.5 sm:gap-4 [&>*]:min-w-0">
              <div className={`${animatedCardClass} p-3 sm:p-5 flex flex-col justify-between`} style={{ animationDelay: "560ms" }}>
                <div>
                  <div className="flex items-center justify-between gap-1 mb-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 flex items-center justify-center shrink-0">
                        <CheckCircle2 size={14} />
                      </div>
                      <span className="text-[11px] sm:text-xs font-black truncate">{tr("collection")}</span>
                    </div>
                    <span className="text-[9px] sm:text-[10px] font-extrabold px-1.5 sm:px-2 py-0.5 rounded-lg bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 shrink-0">
                      {collectionRate}%
                    </span>
                  </div>

                  {renderSpeedometerPie({
                    percent: collectionRate,
                    centerLabel: `${collectionRate}%`,
                    subLabel: `${tr("collected")}: ${totalRevenue.toLocaleString()}`,
                    strokeColor: "#10B981",
                    trackColor: darkMode ? "rgba(16, 185, 129, 0.14)" : "rgba(16, 185, 129, 0.16)",
                  })}
                </div>

                <p className="text-[10px] sm:text-[11px] leading-4 text-slate-400 mt-2 pt-2 border-t border-slate-500/10 line-clamp-3">
                  {aiFeeDesc || tr("monitorDailyCollections")}
                </p>
              </div>

              <div className={`${animatedCardClass} p-3 sm:p-5 flex flex-col justify-between`} style={{ animationDelay: "630ms" }}>
                <div>
                  <div className="flex items-center justify-between gap-1 mb-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-orange-500/10 text-orange-500 border border-orange-500/20 flex items-center justify-center shrink-0">
                        <AlertCircle size={14} />
                      </div>
                      <span className="text-[11px] sm:text-xs font-black truncate">{tr("outstandingFees")}</span>
                    </div>
                    <span className="text-[9px] sm:text-[10px] font-extrabold px-1.5 sm:px-2 py-0.5 rounded-lg bg-orange-500/10 text-orange-500 border border-orange-500/20 shrink-0">
                      {pendingRate}%
                    </span>
                  </div>

                  {renderSpeedometerPie({
                    percent: pendingRate,
                    centerLabel: `${pendingFeesCount.toLocaleString()}`,
                    subLabel: `${tr("pending")}: ${pendingFees.toLocaleString()}`,
                    strokeColor: "#F97316",
                    trackColor: darkMode ? "rgba(249, 115, 22, 0.14)" : "rgba(249, 115, 22, 0.16)",
                  })}
                </div>

                <p className="text-[10px] sm:text-[11px] leading-4 text-slate-400 mt-2 pt-2 border-t border-slate-500/10 line-clamp-3">
                  {pendingFees > 0
                    ? tr("outstandingFeesMessage", { amount: pendingFees.toLocaleString() })
                    : tr("noOutstandingFees")}
                </p>
              </div>

              <div className={`${animatedCardClass} p-3 sm:p-5 col-span-2 xl:col-span-1 flex flex-col justify-between`} style={{ animationDelay: "700ms" }}>
                <div>
                  <div className="flex items-center justify-between gap-1 mb-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-blue-500/10 text-blue-500 border border-blue-500/20 flex items-center justify-center shrink-0">
                        <Activity size={14} />
                      </div>
                      <span className="text-[11px] sm:text-xs font-black truncate">{tr("transactions")}</span>
                    </div>
                    <span className="text-[9px] sm:text-[10px] font-extrabold px-1.5 sm:px-2 py-0.5 rounded-lg bg-blue-500/10 text-blue-500 border border-blue-500/20 shrink-0">
                      {txPct}%
                    </span>
                  </div>

                  {renderSpeedometerPie({
                    percent: txPct,
                    centerLabel: `${todayTransactions.toLocaleString()}`,
                    subLabel: tr("today"),
                    strokeColor: "#3B82F6",
                    trackColor: darkMode ? "rgba(59, 130, 246, 0.14)" : "rgba(59, 130, 246, 0.16)",
                  })}
                </div>

                <p className="text-[10px] sm:text-[11px] leading-4 text-slate-400 mt-2 pt-2 border-t border-slate-500/10 line-clamp-3">
                  {todayTransactions > 0
                    ? tr("transactionsRecorded", { count: todayTransactions.toLocaleString() })
                    : tr("transactionActivity")}
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* 4. DAILY COLLECTION */}
        <section className={`${cardClass} p-4 sm:p-6 dashboard-card-enter`} style={{ animationDelay: "770ms" }}>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5 sm:mb-6">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
                  <WalletCards size={17} />
                </div>
                <h2 className="text-sm sm:text-base font-black">{tr("dailyCollection")}</h2>
              </div>
              <p className="text-xs text-slate-400 mt-1">{tr("todaysFinancialActivity")}</p>
            </div>

            <div className="md:text-right">
              <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400">{tr("today")}</span>
              <div className="text-lg sm:text-xl font-black text-green-500 drop-shadow-[0_0_10px_rgba(34,197,94,0.25)]">
                ETB {todayCollection.toLocaleString()}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5 sm:gap-4 [&>*]:min-w-0">
            <div className={`${softCardClass} p-3.5 sm:p-5 ${darkMode ? "bg-green-500/5 border-green-500/10" : "bg-green-50 border-green-100"}`} style={{ animationDelay: "820ms" }}>
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-[11px] sm:text-xs text-slate-400">{tr("todaysCollection")}</span>
                  <h3 className="text-sm sm:text-xl font-black text-green-500 mt-1 truncate">
                    ETB {todayCollection.toLocaleString()}
                  </h3>
                </div>
                <ArrowUpRight size={18} className="text-green-500 shrink-0" />
              </div>
            </div>

            <div className={`${softCardClass} p-3.5 sm:p-5 ${darkMode ? "bg-blue-500/5 border-blue-500/10" : "bg-blue-50 border-blue-100"}`}>
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-[11px] sm:text-xs text-slate-400">{tr("transactions")}</span>
                  <h3 className="text-sm sm:text-xl font-black text-blue-500 mt-1 truncate">
                    {todayTransactions.toLocaleString()}
                  </h3>
                </div>
                <Receipt size={18} className="text-blue-500 shrink-0" />
              </div>
            </div>

            <div className={`${softCardClass} p-3.5 sm:p-5 col-span-2 md:col-span-1 ${darkMode ? "bg-orange-500/5 border-orange-500/10" : "bg-orange-50 border-orange-100"}`}>
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-[11px] sm:text-xs text-slate-400">{tr("pending")}</span>
                  <h3 className="text-sm sm:text-xl font-black text-orange-500 mt-1 truncate">
                    ETB {pendingFees.toLocaleString()}
                  </h3>
                </div>
                <ArrowDownRight size={18} className="text-orange-500 shrink-0" />
              </div>
            </div>
          </div>
        </section>

        {/* 5. LIVE FINANCIAL ACTIVITY */}
        <section className={`${cardClass} p-4 sm:p-6 dashboard-card-enter`} style={{ animationDelay: "1050ms" }}>
          <div className="flex items-center justify-between mb-5">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
                  <Activity size={17} />
                </div>
                <h2 className="text-sm sm:text-base font-black">{tr("liveActivity")}</h2>
              </div>
              <p className="text-xs text-slate-400 mt-1">{tr("latestPaymentActivity")}</p>
            </div>

            {loadingActivity && <Loader2 size={17} className="animate-spin text-blue-500" />}
          </div>

          {cashierActivities.length === 0 ? (
            <div className="py-8 text-center">
              <AlertCircle size={30} className="mx-auto mb-3 text-slate-600" />
              <p className="text-sm font-bold text-slate-400">{tr("noRecentActivity")}</p>
            </div>
          ) : (
            <div className="space-y-2">
              {cashierActivities.map((activity: any, index: number) => (
                <div
                  key={`${activity.time}-${index}`}
                  className={`${softCardClass} p-3.5 sm:p-4 flex items-center gap-3 dashboard-card-enter`}
                  style={{ animationDelay: `${1100 + index * 60}ms` }}
                >
                  <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center shrink-0 shadow-[0_0_15px_rgba(59,130,246,0.10)]">
                    <Activity size={14} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold truncate">{activity.text}</p>
                    <span className="text-[10px] text-slate-400">{activity.time}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 6. CASHIER FOOTER STATUS */}
        <section className={`${cardClass} p-4 sm:p-5 dashboard-card-enter`} style={{ animationDelay: "1200ms" }}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-green-500/10 text-green-500 flex items-center justify-center shadow-[0_0_18px_rgba(34,197,94,0.12)]">
                <CheckCircle2 size={17} />
              </div>

              <div>
                <h3 className="text-sm font-black">{tr("paymentRecordsSynchronized")}</h3>
                <p className="text-[11px] text-slate-400">{tr("latestAvailableData")}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.65)]" />
              <span className="text-xs font-bold text-green-500">{tr("active")}</span>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
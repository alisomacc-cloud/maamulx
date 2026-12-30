import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  AlertCircle,
  AlertTriangle,
  Bell,
  BellRing,
  Check,
  CheckCheck,
  Circle,
  Clock3,
  CreditCard,
  Inbox,
  Info,
  Loader2,
  Megaphone,
  RefreshCw,
  Search,
  ShieldAlert,
  Sparkles,
  Trash2,
  Wrench,
  X,
} from "lucide-react";

import { useApp } from "../contexts/appContext";
import { NetworkSensor } from "../components/common/NetworkSensor";

import {
  Notification,
  getCurrentUser,
  getUserProfile,
  fetchNotifications as fetchNotificationsService,
  updateNotificationReadState,
  markAllNotificationsAsRead,
  deleteNotification as deleteNotificationService,
  deleteAllReadNotifications,
  subscribeToNotifications,
  unsubscribeFromNotifications,
  saveLocalNotifications,
  loadLocalNotifications,
} from "../services/notificationService";

/* ============================================================
   TYPES
============================================================ */

type Language = "so" | "en" | "am";

type NotificationFilter =
  | "all"
  | "school"
  | "platform"
  | "unread"
  | "important";

type ExtendedNotification = Notification & {
  category?: string | null;
  type?: string | null;
  priority?: string | null;
  source?: string | null;
  action_url?: string | null;
  action_label?: string | null;
  entity_type?: string | null;
  entity_id?: string | null;
  is_platform?: boolean | null;
  target_role?: string | null;
  metadata?: Record<string, unknown> | null;
};

interface UserProfile {
  id: string;
  school_id: string | null;
  school_branch_id: string | null;
  role_id: string | null;
  name?: string | null;

  roles?: {
    id?: string;
    name?: string;
    role?: string;
  } | null;

  subscription?: {
    plan_name?: string | null;
    status?: string | null;
    expires_at?: string | null;
  } | null;

  subscription_expires_at?: string | null;
}

/* ============================================================
   TRANSLATIONS
============================================================ */

const translations = {
  so: {
    title: "Notifications",
    subtitle:
      "Dhammaan fariimaha, ogeysiisyada school-ka iyo updates-ka MaamulX.",

    all: "Dhammaan",
    school: "School",
    platform: "MaamulX",
    unread: "Aan la akhrin",
    important: "Muhiim",

    searchPlaceholder: "Raadi notification...",

    markRead: "Ka dhig la akhriyey",
    markUnread: "Ka dhig aan la akhriyey",
    markAllRead: "Dhammaan ka dhig la akhriyey",

    delete: "Tirtir",
    deleteConfirm:
      "Ma hubtaa inaad tirtirto notification-kan?",

    deleteAllRead: "Tirtir kuwa la akhriyey",
    deleteAllReadConfirm:
      "Ma hubtaa inaad tirtirto dhammaan notifications-ka la akhriyey?",

    refresh: "Cusboonaysii",

    noNotifications:
      "Wax notifications ah ma jiraan.",

    noUnread:
      "Ma jiraan notifications aan la akhriyey.",

    noImportant:
      "Ma jiraan notifications muhiim ah.",

    noPlatform:
      "Ma jiraan MaamulX updates.",

    loading: "Loading...",

    justNow: "Hadda",
    minutesAgo: "daqiiqo ka hor",
    hoursAgo: "saacadood ka hor",
    daysAgo: "maalmo ka hor",

    accessDeniedTitle: "Ogolaansho Lama Hayo",

    loginRequired:
      "Fadlan marka hore gal account-kaaga.",

    markedRead:
      "Notification-ka waa la akhriyey.",

    markedUnread:
      "Notification-ka dib ayaa aan loo akhrin.",

    allMarkedRead:
      "Dhammaan notifications-ka waa la akhriyey.",

    deleted:
      "Notification-ka waa la tirtiray.",

    deletedAll:
      "Dhammaan notifications-ka la akhriyey waa la tirtiray.",

    networkOffline:
      "Internet-ka lama hayo. Xogta local-ka ayaa la isticmaalayaa.",

    networkOnline:
      "Internet-ka waa soo noqday.",

    notificationsCount:
      "notifications",

    currentUser: "User",

    online: "Online",
    offline: "Offline",

    errorTitle: "Waxbaa khaldamay",

    errorDescription:
      "Notifications-ka lama soo qaadi karin.",

    retry: "Mar kale isku day",

    connectionError:
      "Waxaa dhacay cilad xiriir.",

    needsAttention:
      "U baahan fiiro",

    subscription:
      "Subscription",

    expiresIn:
      "wuxuu dhacayaa",

    days:
      "maalmood",

    expired:
      "Subscription-ka wuu dhacay",

    noSubscriptionDate:
      "Subscription expiry lama helin.",

    productUpdate:
      "Product Update",

    maintenance:
      "Maintenance",

    announcement:
      "Announcement",

    billing:
      "Billing",

    schoolActivity:
      "School Activity",

    action:
      "Fur",

    daysRemaining:
      "maalmood ayaa ka haray",

    today:
      "Maanta",

    expiresToday:
      "Subscription-ka maanta ayuu dhacayaa!",

    expiredDays:
      "Subscription-ku wuu dhacay",

    platformDescription:
      "Product updates, announcements, maintenance iyo billing.",

    schoolDescription:
      "Attendance, students, exams, fees iyo school activity.",
  },

  en: {
    title: "Notifications",

    subtitle:
      "School activity, important alerts and MaamulX platform updates.",

    all: "All",
    school: "School",
    platform: "MaamulX",
    unread: "Unread",
    important: "Important",

    searchPlaceholder:
      "Search notifications...",

    markRead: "Mark as read",
    markUnread: "Mark as unread",
    markAllRead: "Mark all as read",

    delete: "Delete",

    deleteConfirm:
      "Are you sure you want to delete this notification?",

    deleteAllRead:
      "Delete read",

    deleteAllReadConfirm:
      "Are you sure you want to delete all read notifications?",

    refresh: "Refresh",

    noNotifications:
      "No notifications found.",

    noUnread:
      "No unread notifications.",

    noImportant:
      "No important notifications.",

    noPlatform:
      "No MaamulX updates.",

    loading: "Loading...",

    justNow: "Just now",
    minutesAgo: "minutes ago",
    hoursAgo: "hours ago",
    daysAgo: "days ago",

    accessDeniedTitle:
      "Access Denied",

    loginRequired:
      "Please sign in to your account first.",

    markedRead:
      "Notification marked as read.",

    markedUnread:
      "Notification marked as unread.",

    allMarkedRead:
      "All notifications marked as read.",

    deleted:
      "Notification deleted.",

    deletedAll:
      "All read notifications deleted.",

    networkOffline:
      "You are offline. Local data is being used.",

    networkOnline:
      "Connection restored.",

    notificationsCount:
      "notifications",

    currentUser:
      "User",

    online: "Online",
    offline: "Offline",

    errorTitle:
      "Something went wrong",

    errorDescription:
      "Notifications could not be loaded.",

    retry:
      "Try again",

    connectionError:
      "A connection error occurred.",

    needsAttention:
      "Needs attention",

    subscription:
      "Subscription",

    expiresIn:
      "expires in",

    days:
      "days",

    expired:
      "Subscription expired",

    noSubscriptionDate:
      "Subscription expiry is not available.",

    productUpdate:
      "Product Update",

    maintenance:
      "Maintenance",

    announcement:
      "Announcement",

    billing:
      "Billing",

    schoolActivity:
      "School Activity",

    action:
      "Open",

    daysRemaining:
      "days remaining",

    today:
      "Today",

    expiresToday:
      "Subscription expires today!",

    expiredDays:
      "Subscription has expired",

    platformDescription:
      "Product updates, announcements, maintenance and billing.",

    schoolDescription:
      "Attendance, students, exams, fees and school activity.",
  },

  am: {
    title: "ማሳወቂያዎች",

    subtitle:
      "የትምህርት ቤት እንቅስቃሴ፣ አስፈላጊ ማሳወቂያዎች እና MaamulX updates።",

    all: "ሁሉም",
    school: "ትምህርት ቤት",
    platform: "MaamulX",
    unread: "ያልተነበቡ",
    important: "አስፈላጊ",

    searchPlaceholder:
      "ማሳወቂያ ይፈልጉ...",

    markRead:
      "እንደተነበበ አድርግ",

    markUnread:
      "እንዳልተነበበ አድርግ",

    markAllRead:
      "ሁሉንም እንደተነበቡ አድርግ",

    delete: "ሰርዝ",

    deleteConfirm:
      "ይህን ማሳወቂያ መሰረዝ እርግጠኛ ነዎት?",

    deleteAllRead:
      "የተነበቡትን ሰርዝ",

    deleteAllReadConfirm:
      "ሁሉንም የተነበቡ ማሳወቂያዎች መሰረዝ እርግጠኛ ነዎት?",

    refresh: "አድስ",

    noNotifications:
      "ምንም ማሳወቂያ የለም።",

    noUnread:
      "ያልተነበበ ማሳወቂያ የለም።",

    noImportant:
      "አስፈላጊ ማሳወቂያ የለም።",

    noPlatform:
      "MaamulX updates የሉም።",

    loading:
      "በመጫን ላይ...",

    justNow:
      "አሁን",

    minutesAgo:
      "ደቂቃዎች በፊት",

    hoursAgo:
      "ሰዓታት በፊት",

    daysAgo:
      "ቀናት በፊት",

    accessDeniedTitle:
      "ፈቃድ ተከልክሏል",

    loginRequired:
      "እባክዎ መጀመሪያ ይግቡ።",

    markedRead:
      "ማሳወቂያው እንደተነበበ ተመዝግቧል።",

    markedUnread:
      "ማሳወቂያው እንዳልተነበበ ተመዝግቧል።",

    allMarkedRead:
      "ሁሉም ማሳወቂያዎች እንደተነበቡ ተመዝግበዋል።",

    deleted:
      "ማሳወቂያው ተሰርዟል።",

    deletedAll:
      "ሁሉም የተነበቡ ማሳወቂያዎች ተሰርዘዋል።",

    networkOffline:
      "ኢንተርኔት የለም። Local data እየተጠቀሙ ነው።",

    networkOnline:
      "ግንኙነቱ ተመልሷል።",

    notificationsCount:
      "ማሳወቂያዎች",

    currentUser:
      "ተጠቃሚ",

    online: "Online",
    offline: "Offline",

    errorTitle:
      "አንድ ችግር ተፈጥሯል",

    errorDescription:
      "ማሳወቂያዎችን መጫን አልተቻለም።",

    retry:
      "እንደገና ይሞክሩ",

    connectionError:
      "የግንኙነት ችግር ተፈጥሯል።",

    needsAttention:
      "ትኩረት ይፈልጋል",

    subscription:
      "Subscription",

    expiresIn:
      "ይጠናቀቃል",

    days:
      "ቀናት",

    expired:
      "Subscription አልቋል",

    noSubscriptionDate:
      "Subscription expiry አልተገኘም።",

    productUpdate:
      "Product Update",

    maintenance:
      "Maintenance",

    announcement:
      "Announcement",

    billing:
      "Billing",

    schoolActivity:
      "School Activity",

    action:
      "ክፈት",

    daysRemaining:
      "ቀናት ቀርተዋል",

    today:
      "ዛሬ",

    expiresToday:
      "Subscription ዛሬ ይጠናቀቃል!",

    expiredDays:
      "Subscription አልቋል",

    platformDescription:
      "Product updates, announcements, maintenance እና billing.",

    schoolDescription:
      "Attendance, students, exams, fees እና school activity.",
  },
};

/* ============================================================
   HELPERS
============================================================ */

const normalizeRole = (profile: UserProfile | null) =>
  String(
    profile?.roles?.name ||
      profile?.roles?.role ||
      ""
  )
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_");

const isManagementRole = (role: string) =>
  ["owner", "manager", "school_owner"].includes(role);

const asExtended = (n: Notification) =>
  n as ExtendedNotification;

const isPlatformNotification = (
  notification: Notification
) => {
  const x = asExtended(notification);

  const text =
    `${x.title || ""} ${
      x.message || ""
    } ${x.category || ""} ${
      x.type || ""
    } ${x.source || ""}`.toLowerCase();

  return Boolean(
    x.is_platform === true ||
      [
        "platform",
        "maamulx",
        "subscription",
        "billing",
        "maintenance",
        "product_update",
        "announcement",
      ].includes(
        String(x.category || "").toLowerCase()
      ) ||
      text.includes("maamulx") ||
      text.includes("subscription") ||
      text.includes("maintenance")
  );
};

const getPriority = (
  notification: Notification
) => {
  const x = asExtended(notification);

  const priority =
    String(x.priority || "").toLowerCase();

  const text =
    `${x.title || ""} ${
      x.message || ""
    }`.toLowerCase();

  if (
    ["critical", "urgent", "high"].includes(
      priority
    )
  ) {
    return "critical";
  }

  if (
    ["important", "warning", "medium"].includes(
      priority
    )
  ) {
    return "important";
  }

  if (
    text.includes("urgent") ||
    text.includes("critical") ||
    text.includes("expired") ||
    text.includes("expires tomorrow") ||
    text.includes("subscription")
  ) {
    return "important";
  }

  return "normal";
};

const getCategory = (
  notification: Notification
) => {
  const x = asExtended(notification);

  const raw = String(
    x.category || x.type || ""
  ).toLowerCase();

  if (isPlatformNotification(notification)) {
    if (
      raw.includes("subscription") ||
      raw.includes("billing")
    ) {
      return "subscription";
    }

    if (raw.includes("maintenance")) {
      return "maintenance";
    }

    if (
      raw.includes("product") ||
      raw.includes("feature")
    ) {
      return "product_update";
    }

    return "announcement";
  }

  if (
    raw.includes("payment") ||
    raw.includes("fee") ||
    raw.includes("finance")
  ) {
    return "finance";
  }

  if (raw.includes("attendance")) {
    return "attendance";
  }

  if (
    raw.includes("exam") ||
    raw.includes("result")
  ) {
    return "exam";
  }

  if (raw.includes("student")) {
    return "student";
  }

  return "school";
};

const getNotificationIcon = (
  notification: Notification
) => {
  const category = getCategory(notification);
  const priority = getPriority(notification);

  if (priority === "critical") {
    return (
      <AlertTriangle
        size={21}
        className="text-rose-400"
      />
    );
  }

  if (category === "subscription") {
    return (
      <CreditCard
        size={21}
        className="text-amber-400"
      />
    );
  }

  if (category === "maintenance") {
    return (
      <Wrench
        size={21}
        className="text-violet-400"
      />
    );
  }

  if (category === "product_update") {
    return (
      <Sparkles
        size={21}
        className="text-cyan-400"
      />
    );
  }

  if (category === "announcement") {
    return (
      <Megaphone
        size={21}
        className="text-blue-400"
      />
    );
  }

  if (category === "finance") {
    return (
      <CreditCard
        size={21}
        className="text-emerald-400"
      />
    );
  }

  if (category === "attendance") {
    return (
      <Clock3
        size={21}
        className="text-blue-400"
      />
    );
  }

  if (category === "exam") {
    return (
      <Info
        size={21}
        className="text-violet-400"
      />
    );
  }

  if (category === "student") {
    return (
      <BellRing
        size={21}
        className="text-cyan-400"
      />
    );
  }

  return (
    <Bell
      size={21}
      className="text-blue-400"
    />
  );
};

/* ============================================================
   COMPONENT
============================================================ */

function NotificationSkeleton({
  darkMode,
}: {
  darkMode: boolean;
}) {
  const surface = darkMode
    ? "bg-slate-700/60"
    : "bg-slate-200/80";

  return (
    <div className="animate-pulse divide-y divide-slate-500/10">
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="flex items-start gap-4 p-4 sm:p-5"
        >
          <div className={`h-11 w-11 shrink-0 rounded-xl ${surface}`} />
          <div className="min-w-0 flex-1 space-y-3 pt-1">
            <div className={`h-3.5 w-2/5 rounded-md ${surface}`} />
            <div className={`h-3 w-full max-w-2xl rounded-md ${surface}`} />
            <div className={`h-3 w-4/5 max-w-xl rounded-md ${surface}`} />
            <div className="flex flex-wrap gap-2 pt-1">
              <div className={`h-7 w-24 rounded-lg ${surface}`} />
              <div className={`h-7 w-28 rounded-lg ${surface}`} />
            </div>
          </div>
          <div className={`hidden h-3 w-16 rounded-md sm:block ${surface}`} />
        </div>
      ))}
    </div>
  );
}

function NotificationPageSkeleton({ darkMode }: { darkMode: boolean }) {
  const surface = darkMode ? "bg-slate-700/60" : "bg-slate-200/80";
  const panel = darkMode
    ? "border-blue-500/30 bg-gradient-to-r from-[#0B1120] via-[#0B1120] to-[#0B1120]"
    : "border-blue-200 bg-blue-50/70";

  return (
    <div
      className={`min-h-screen w-full overflow-x-hidden px-1.5 pt-0 pb-2 sm:px-2 lg:px-3 ${
        darkMode ? "bg-[#0B1120]" : "bg-[#F8FAFC]"
      }`}
    >
      {/* Skeleton-ka wuxuu raacayaa isla container-ka page-ka dhabta ah */}
      <div className={`w-full max-w-none rounded-2xl border p-3 shadow-sm sm:p-4 lg:p-5 ${panel}`}>
        <div className="animate-pulse space-y-4 lg:space-y-5">
          {/* Header skeleton */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              <div className={`h-12 w-12 shrink-0 rounded-2xl ${surface}`} />
              <div className="min-w-0 flex-1 space-y-2">
                <div className={`h-3 w-28 rounded ${surface}`} />
                <div className={`h-7 w-56 max-w-full rounded-lg ${surface}`} />
                <div className={`h-3 w-72 max-w-full rounded ${surface}`} />
              </div>
            </div>
            <div className={`h-10 w-full rounded-xl sm:w-36 ${surface}`} />
          </div>

          {/* Stats skeleton: 2 columns on mobile, last odd card spans both */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className={`rounded-2xl border p-4 ${
                  darkMode ? "border-blue-500/20 bg-[#111827]/90" : "border-blue-500/15 bg-white/95"
                } ${index === 4 ? "col-span-2 lg:col-span-1" : ""}`}
              >
                <div className={`h-3 w-2/3 rounded ${surface}`} />
                <div className={`mt-4 h-7 w-1/3 rounded ${surface}`} />
              </div>
            ))}
          </div>

          {/* Main content skeleton inside the same page container */}
          <div className={`overflow-hidden rounded-2xl border ${
            darkMode ? "border-blue-500/20 bg-[#111827]/80" : "border-blue-500/15 bg-white/90"
          }`}>
            <div className="border-b border-slate-500/10 p-3 sm:p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className={`h-10 w-full rounded-xl ${surface}`} />
                <div className={`h-10 w-full rounded-xl sm:w-32 ${surface}`} />
              </div>
            </div>
            <NotificationSkeleton darkMode={darkMode} />
          </div>
        </div>
      </div>
    </div>
  );
}

export function Notifications() {
  const { darkMode, language } = useApp();

  const t =
    translations[
      (language as Language) || "so"
    ] || translations.so;

  /* ----------------------------------------------------------
     STATE
  ---------------------------------------------------------- */

  const [
    authLoading,
    setAuthLoading,
  ] = useState(true);

  const [
    currentUserId,
    setCurrentUserId,
  ] = useState<string | null>(null);

  const [
    userProfile,
    setUserProfile,
  ] = useState<UserProfile | null>(null);

  const [
    notifications,
    setNotifications,
  ] = useState<Notification[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [loadError, setLoadError] =
    useState<string | null>(null);

  const [searchTerm, setSearchTerm] =
    useState("");

  const [filter, setFilter] =
    useState<NotificationFilter>("all");

  const [
    actionLoading,
    setActionLoading,
  ] = useState<string | null>(null);

  const [online, setOnline] = useState(
    typeof navigator !== "undefined"
      ? navigator.onLine
      : true
  );

  const [toast, setToast] =
    useState<{
      message: string;
      type: "success" | "error";
    } | null>(null);

  /* ----------------------------------------------------------
     TOAST
  ---------------------------------------------------------- */

  const showToast = useCallback(
    (
      message: string,
      type: "success" | "error" = "success"
    ) => {
      setToast({
        message,
        type,
      });

      window.setTimeout(
        () => setToast(null),
        3000
      );
    },
    []
  );

  /* ----------------------------------------------------------
     ROLE
  ---------------------------------------------------------- */

  const role =
    normalizeRole(userProfile);

  const canSeePlatform =
    isManagementRole(role);

  /* ----------------------------------------------------------
     FETCH
  ---------------------------------------------------------- */

  const fetchNotifications =
    useCallback(
      async (userId: string) => {
        if (!userId) return;

        setLoading(true);
        setLoadError(null);

        try {
          if (!navigator.onLine) {
            setNotifications(
              loadLocalNotifications(userId)
            );

            return;
          }

          const data =
            await fetchNotificationsService(
              userId
            );

          setNotifications(data);

          saveLocalNotifications(
            userId,
            data
          );
        } catch (error) {
          console.error(
            "[Notifications] Fetch error:",
            error
          );

          const localData =
            loadLocalNotifications(
              userId
            );

          if (localData.length > 0) {
            setNotifications(
              localData
            );
          } else {
            setNotifications([]);
            setLoadError(
              t.errorDescription
            );
          }
        } finally {
          setLoading(false);
        }
      },
      [t.errorDescription]
    );

  /* ----------------------------------------------------------
     NETWORK
  ---------------------------------------------------------- */

  useEffect(() => {
    const handleOnline = () => {
      setOnline(true);

      showToast(
        t.networkOnline,
        "success"
      );

      if (currentUserId) {
        fetchNotifications(
          currentUserId
        );
      }
    };

    const handleOffline = () => {
      setOnline(false);

      showToast(
        t.networkOffline,
        "error"
      );

      if (currentUserId) {
        setNotifications(
          loadLocalNotifications(
            currentUserId
          )
        );
      }
    };

    window.addEventListener(
      "online",
      handleOnline
    );

    window.addEventListener(
      "offline",
      handleOffline
    );

    return () => {
      window.removeEventListener(
        "online",
        handleOnline
      );

      window.removeEventListener(
        "offline",
        handleOffline
      );
    };
  }, [
    currentUserId,
    fetchNotifications,
    showToast,
    t.networkOffline,
    t.networkOnline,
  ]);

  /* ----------------------------------------------------------
     AUTH
  ---------------------------------------------------------- */

  const loadCurrentUser =
    useCallback(async () => {
      setAuthLoading(true);

      try {
        const user =
          await getCurrentUser();

        if (!user) {
          setCurrentUserId(null);
          setUserProfile(null);
          return null;
        }

        setCurrentUserId(user.id);

        const profile =
          await getUserProfile(
            user.id
          );

        setUserProfile(
          profile as UserProfile | null
        );

        return user.id;
      } catch (error) {
        console.error(
          "[Notifications] Auth error:",
          error
        );

        setCurrentUserId(null);
        setUserProfile(null);

        return null;
      } finally {
        setAuthLoading(false);
      }
    }, []);

  useEffect(() => {
    loadCurrentUser();
  }, [loadCurrentUser]);

  /* ----------------------------------------------------------
     FETCH WHEN USER READY
  ---------------------------------------------------------- */

  useEffect(() => {
    if (!currentUserId) return;

    fetchNotifications(
      currentUserId
    );
  }, [
    currentUserId,
    fetchNotifications,
  ]);

  /* ----------------------------------------------------------
     REALTIME
  ---------------------------------------------------------- */

  useEffect(() => {
    if (!currentUserId) return;

    const channel =
      subscribeToNotifications(
        currentUserId,
        {
          onInsert: (
            newNotification
          ) => {
            setNotifications(
              (previous) => {
                if (
                  previous.some(
                    (item) =>
                      item.id ===
                      newNotification.id
                  )
                ) {
                  return previous;
                }

                const updated = [
                  newNotification,
                  ...previous,
                ];

                saveLocalNotifications(
                  currentUserId,
                  updated
                );

                return updated;
              }
            );

            showToast(
              newNotification.title ||
                "New notification",
              "success"
            );
          },

          onUpdate: (
            updatedNotification
          ) => {
            setNotifications(
              (previous) => {
                const updated =
                  previous.map(
                    (item) =>
                      item.id ===
                      updatedNotification.id
                        ? updatedNotification
                        : item
                  );

                saveLocalNotifications(
                  currentUserId,
                  updated
                );

                return updated;
              }
            );
          },

          onDelete: (
            deletedId
          ) => {
            setNotifications(
              (previous) => {
                const updated =
                  previous.filter(
                    (item) =>
                      item.id !==
                      deletedId
                  );

                saveLocalNotifications(
                  currentUserId,
                  updated
                );

                return updated;
              }
            );
          },
        }
      );

    return () => {
      unsubscribeFromNotifications(
        channel
      );
    };
  }, [
    currentUserId,
    showToast,
  ]);

  /* ----------------------------------------------------------
     COUNTS
  ---------------------------------------------------------- */

  const unreadCount =
    notifications.filter(
      (item) => !item.is_read
    ).length;

  const readCount =
    notifications.filter(
      (item) => item.is_read
    ).length;

  const schoolCount =
    notifications.filter(
      (item) =>
        !isPlatformNotification(item)
    ).length;

  const platformCount =
    canSeePlatform
      ? notifications.filter(
          (item) =>
            isPlatformNotification(item)
        ).length
      : 0;

  const importantCount =
    notifications.filter(
      (item) =>
        getPriority(item) !== "normal"
    ).length;

  const platformUnreadCount =
    canSeePlatform
      ? notifications.filter(
          (item) =>
            isPlatformNotification(
              item
            ) &&
            !item.is_read
        ).length
      : 0;

  /* ----------------------------------------------------------
     SUBSCRIPTION
  ---------------------------------------------------------- */

  const subscriptionNotification =
    useMemo(() => {
      if (!canSeePlatform) {
        return null;
      }

      return (
        notifications.find(
          (item) =>
            isPlatformNotification(
              item
            ) &&
            getCategory(item) ===
              "subscription"
        ) || null
      );
    }, [
      notifications,
      canSeePlatform,
    ]);

  const subscriptionExpiry =
    useMemo(() => {
      const profileExpiry =
        userProfile?.subscription_expires_at ||
        userProfile?.subscription
          ?.expires_at;

      const metadataExpiry =
        asExtended(
          subscriptionNotification ||
            ({} as Notification)
        ).metadata?.expires_at;

      const value =
        profileExpiry ||
        (typeof metadataExpiry ===
        "string"
          ? metadataExpiry
          : null);

      if (!value) return null;

      const date = new Date(value);

      if (
        Number.isNaN(
          date.getTime()
        )
      ) {
        return null;
      }

      const ms =
        date.getTime() -
        Date.now();

      const days = Math.ceil(
        ms / 86400000
      );

      return {
        date,
        days,
      };
    }, [
      userProfile,
      subscriptionNotification,
    ]);

  /* ----------------------------------------------------------
     RELATIVE DATE
  ---------------------------------------------------------- */

  const formatRelativeDate = (
    dateString: string
  ) => {
    const date =
      new Date(dateString);

    if (
      Number.isNaN(
        date.getTime()
      )
    ) {
      return "";
    }

    const diff =
      Date.now() -
      date.getTime();

    const minutes =
      Math.floor(
        diff / 60000
      );

    const hours =
      Math.floor(
        diff / 3600000
      );

    const days =
      Math.floor(
        diff / 86400000
      );

    if (minutes < 1) {
      return t.justNow;
    }

    if (minutes < 60) {
      return `${minutes} ${t.minutesAgo}`;
    }

    if (hours < 24) {
      return `${hours} ${t.hoursAgo}`;
    }

    if (days < 7) {
      return `${days} ${t.daysAgo}`;
    }

    return date.toLocaleDateString();
  };

  /* ----------------------------------------------------------
     FILTER
  ---------------------------------------------------------- */

  const filteredNotifications =
    useMemo(() => {
      const search =
        searchTerm
          .trim()
          .toLowerCase();

      return notifications.filter(
        (notification) => {
          const platform =
            isPlatformNotification(
              notification
            );

          const priority =
            getPriority(
              notification
            );

          if (
            platform &&
            !canSeePlatform
          ) {
            return false;
          }

          if (
            filter === "school" &&
            platform
          ) {
            return false;
          }

          if (
            filter === "platform" &&
            !platform
          ) {
            return false;
          }

          if (
            filter === "unread" &&
            notification.is_read
          ) {
            return false;
          }

          if (
            filter === "important" &&
            priority === "normal"
          ) {
            return false;
          }

          if (!search) {
            return true;
          }

          const x =
            asExtended(
              notification
            );

          const searchable = [
            x.title,
            x.message,
            x.category,
            x.type,
            x.priority,
            x.source,
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();

          return searchable.includes(
            search
          );
        }
      );
    }, [
      notifications,
      searchTerm,
      filter,
      canSeePlatform,
    ]);

  /* ----------------------------------------------------------
     TOGGLE READ
  ---------------------------------------------------------- */

  const toggleRead = async (
    notification: Notification
  ) => {
    if (!currentUserId) return;

    const newReadState =
      !notification.is_read;

    setActionLoading(
      notification.id
    );

    try {
      if (navigator.onLine) {
        await updateNotificationReadState(
          notification.id,
          currentUserId,
          newReadState
        );
      }

      const updated =
        notifications.map(
          (item) =>
            item.id ===
            notification.id
              ? {
                  ...item,
                  is_read:
                    newReadState,
                }
              : item
        );

      setNotifications(updated);

      saveLocalNotifications(
        currentUserId,
        updated
      );

      showToast(
        newReadState
          ? t.markedRead
          : t.markedUnread,
        "success"
      );
    } catch (error) {
      console.error(
        "[Notifications] Read state error:",
        error
      );

      showToast(
        t.connectionError,
        "error"
      );
    } finally {
      setActionLoading(null);
    }
  };

  /* ----------------------------------------------------------
     MARK ALL
  ---------------------------------------------------------- */

  const markAllAsRead = async () => {
    if (
      !currentUserId ||
      unreadCount === 0
    ) {
      return;
    }

    setActionLoading("all");

    try {
      if (navigator.onLine) {
        await markAllNotificationsAsRead(
          currentUserId
        );
      }

      const updated =
        notifications.map(
          (item) => ({
            ...item,
            is_read: true,
          })
        );

      setNotifications(updated);

      saveLocalNotifications(
        currentUserId,
        updated
      );

      showToast(
        t.allMarkedRead,
        "success"
      );
    } catch (error) {
      console.error(
        "[Notifications] Mark all error:",
        error
      );

      showToast(
        t.connectionError,
        "error"
      );
    } finally {
      setActionLoading(null);
    }
  };

  /* ----------------------------------------------------------
     DELETE
  ---------------------------------------------------------- */

  const deleteNotification = async (
    notification: Notification
  ) => {
    if (!currentUserId) return;

    if (
      !window.confirm(
        t.deleteConfirm
      )
    ) {
      return;
    }

    setActionLoading(
      notification.id
    );

    try {
      if (navigator.onLine) {
        await deleteNotificationService(
          notification.id,
          currentUserId
        );
      }

      const updated =
        notifications.filter(
          (item) =>
            item.id !==
            notification.id
        );

      setNotifications(updated);

      saveLocalNotifications(
        currentUserId,
        updated
      );

      showToast(
        t.deleted,
        "success"
      );
    } catch (error) {
      console.error(
        "[Notifications] Delete error:",
        error
      );

      showToast(
        t.connectionError,
        "error"
      );
    } finally {
      setActionLoading(null);
    }
  };

  /* ----------------------------------------------------------
     DELETE ALL READ
  ---------------------------------------------------------- */

  const deleteAllRead =
    async () => {
      if (
        !currentUserId ||
        readCount === 0
      ) {
        return;
      }

      if (
        !window.confirm(
          t.deleteAllReadConfirm
        )
      ) {
        return;
      }

      setActionLoading(
        "delete-read"
      );

      try {
        if (navigator.onLine) {
          await deleteAllReadNotifications(
            currentUserId
          );
        }

        const updated =
          notifications.filter(
            (item) =>
              !item.is_read
          );

        setNotifications(updated);

        saveLocalNotifications(
          currentUserId,
          updated
        );

        showToast(
          t.deletedAll,
          "success"
        );
      } catch (error) {
        console.error(
          "[Notifications] Delete all error:",
          error
        );

        showToast(
          t.connectionError,
          "error"
        );
      } finally {
        setActionLoading(null);
      }
    };

  /* ----------------------------------------------------------
     REFRESH
  ---------------------------------------------------------- */

  const handleRefresh =
    async () => {
      if (!currentUserId) return;

      setRefreshing(true);

      try {
        await fetchNotifications(
          currentUserId
        );
      } finally {
        setRefreshing(false);
      }
    };

  /* ----------------------------------------------------------
     CARD
  ---------------------------------------------------------- */

  const cardClassName = `
    relative rounded-2xl
    transition-all duration-300
    backdrop-blur-md
    overflow-hidden
    ${
      darkMode
        ? "bg-[#111827]/90 border border-blue-500/20 shadow-[0_0_30px_-5px_rgba(59,130,246,0.15)]"
        : "bg-white/95 border border-blue-500/15 shadow-[0_10px_30px_-10px_rgba(15,23,42,0.08)]"
    }
  `;

  /* ==========================================================
     LOADING
  ========================================================== */

  if (authLoading) {
    return <NotificationPageSkeleton darkMode={darkMode} />;
  }

  /* ==========================================================
     NO USER
  ========================================================== */

  if (!currentUserId) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center p-6 ${
          darkMode
            ? "bg-[#0B1120]"
            : "bg-[#F8FAFC]"
        }`}
      >
        <div
          className={`w-full max-w-md rounded-3xl p-8 text-center border ${
            darkMode
              ? "bg-[#111827] border-rose-500/30"
              : "bg-white border-rose-200"
          }`}
        >
          <div className="mx-auto mb-5 w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center">
            <ShieldAlert
              size={32}
              className="text-rose-400"
            />
          </div>

          <h2
            className={`text-xl font-black ${
              darkMode
                ? "text-white"
                : "text-slate-900"
            }`}
          >
            {t.accessDeniedTitle}
          </h2>

          <p className="mt-3 text-sm text-slate-400">
            {t.loginRequired}
          </p>
        </div>
      </div>
    );
  }

  /* ==========================================================
     MAIN
  ========================================================== */

  return (
    <div
      className={`relative w-full min-w-0 min-h-screen px-1.5 pt-0 pb-2 sm:px-2 lg:px-3 space-y-2 transition-colors duration-300 overflow-x-hidden font-sans ${
        darkMode ? 'bg-[#0B1120] text-[#F8FAFC]' : 'bg-[#F8FAFC] text-[#0F172A]'
      }`}
    >
      {/* Background Ambient Layers with Blue Glowing Effects */}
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
                background: 'radial-gradient(circle at 50% 50%, rgba(191, 219, 254, 1) 0%, rgba(59, 130, 246, 0.95) 25%, rgba(29, 78, 216, 0.5) 50%, rgba(11, 17, 32, 0) 75%)',
                boxShadow: 'inset -15px 15px 50px rgba(255, 255, 255, 0.8), 0 0 80px rgba(59, 130, 246, 0.6)'
              }}
            />
            <div
              className="absolute top-[20%] right-[-100px] w-[400px] h-[400px] rounded-full filter blur-[40px] opacity-40"
              style={{
                background: 'radial-gradient(circle, rgba(59, 130, 246, 0.8) 0%, rgba(139, 92, 246, 0.2) 60%, transparent 100%)',
                boxShadow: '0 0 100px rgba(59, 130, 246, 0.4)'
              }}
            />
          </>
        )}

        {!darkMode && (
          <>
            <div className="absolute top-[15%] -left-[100px] w-[260px] h-[260px] rounded-full bg-[#DBEAFE] opacity-80 blur-[4px] shadow-[0_0_30px_rgba(59,130,246,0.2)]" />
            <div className="absolute top-[18%] -right-[80px] w-[220px] h-[220px] rounded-full bg-[#DBEAFE] opacity-80 blur-[4px] shadow-[0_0_30px_rgba(59,130,246,0.2)]" />
          </>
        )}

        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(ellipse 900px 300px at 10% 85%, rgba(59, 130, 246, ${darkMode ? '0.22' : '0.08'}), transparent)`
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
              <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.2" />
              <stop offset="35%" stopColor="#60A5FA" stopOpacity="1" />
              <stop offset="70%" stopColor="#3B82F6" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0.2" />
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

      
      <NetworkSensor />

      {!online && (
        <div
          role="status"
          aria-live="polite"
          className={`relative z-10 flex items-start gap-3 rounded-xl border px-4 py-3 text-xs ${
            darkMode
              ? "border-amber-500/25 bg-amber-500/10 text-amber-200"
              : "border-amber-200 bg-amber-50 text-amber-800"
          }`}
        >
          <AlertTriangle size={16} className="mt-0.5 shrink-0" />
          <div className="min-w-0">
            <p className="font-bold">{t.offline}</p>
            <p className="mt-0.5 opacity-80">{t.networkOffline}</p>
          </div>
          <span className="ml-auto shrink-0 rounded-full border border-current/20 px-2 py-1 text-[9px] font-black uppercase tracking-wider">
            Local cache
          </span>
        </div>
      )}

      
<div className={`w-full max-w-none p-3 sm:p-4 lg:p-5 space-y-4 lg:space-y-5 rounded-2xl border shadow-sm relative overflow-hidden -mt-1 ${
        darkMode ? "bg-gradient-to-r from-blue-0/950 via-[#0B1120] to-[#0B1120] border-blue-500/30" : "bg-blue-10 border-blue-200"
      }`}>
      <div className="relative z-10 w-full min-w-0 max-w-none mx-auto space-y-4">
        {/* ====================================================
            HEADER
        ==================================================== */}

        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                  {unreadCount > 0 ? (
                    <BellRing
                      size={25}
                      className="text-blue-400"
                    />
                  ) : (
                    <Bell
                      size={25}
                      className="text-blue-400"
                    />
                  )}
                </div>

                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-rose-500 text-white text-[10px] font-black flex items-center justify-center border-2 border-[#0B1120]">
                    {unreadCount >
                    99
                      ? "99+"
                      : unreadCount}
                  </span>
                )}
              </div>

              <div>
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                  {t.title}
                </h1>

                <p
                  className={`text-xs sm:text-sm mt-1 ${
                    darkMode
                      ? "text-slate-400"
                      : "text-slate-500"
                  }`}
                >
                  {t.subtitle}
                </p>
              </div>
            </div>

           
          </div>

          {/* HEADER ACTIONS */}

          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition ${
                darkMode
                  ? "bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800"
                  : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
              } disabled:opacity-50`}
            >
              <RefreshCw
                size={15}
                className={
                  refreshing
                    ? "animate-spin"
                    : ""
                }
              />

              {t.refresh}
            </button>

            <button
              onClick={
                markAllAsRead
              }
              disabled={
                unreadCount ===
                  0 ||
                actionLoading ===
                  "all"
              }
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white transition disabled:opacity-40"
            >
              {actionLoading ===
              "all" ? (
                <Loader2
                  size={15}
                  className="animate-spin"
                />
              ) : (
                <CheckCheck
                  size={15}
                />
              )}

              {t.markAllRead}
            </button>
          </div>
        </div>

        {/* ====================================================
            ERROR
        ==================================================== */}

        {loadError && (
          <div
            className={`rounded-2xl border p-4 ${
              darkMode
                ? "bg-rose-500/10 border-rose-500/20"
                : "bg-rose-50 border-rose-200"
            }`}
          >
            <div className="flex items-start gap-3">
              <AlertCircle
                size={19}
                className="text-rose-400 mt-0.5"
              />

              <div className="flex-1">
                <p className="text-sm font-bold text-rose-400">
                  {t.errorTitle}
                </p>

                <p className="text-xs text-slate-400 mt-1">
                  {loadError}
                </p>
              </div>

              <button
                onClick={
                  handleRefresh
                }
                className="text-xs font-bold text-blue-400 hover:text-blue-300"
              >
                {t.retry}
              </button>
            </div>
          </div>
        )}

        {/* ====================================================
            PLATFORM + SUBSCRIPTION
        ==================================================== */}

        {canSeePlatform && (
          <div
            className={`${cardClassName} p-5 ${
              platformUnreadCount >
              0
                ? "ring-1 ring-cyan-500/20"
                : ""
            }`}
          >
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
                  <Megaphone
                    size={21}
                    className="text-cyan-400"
                  />
                </div>

                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="font-black">
                      {t.platform}
                    </h2>

                    {platformUnreadCount >
                      0 && (
                      <span className="px-2 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-[9px] font-black">
                        {
                          platformUnreadCount
                        }{" "}
                        {t.unread}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-400 mt-1">
                    {
                      t.platformDescription
                    }
                  </p>
                </div>
              </div>

              {/* SUBSCRIPTION */}

              {subscriptionExpiry ? (
                <div
                  className={`rounded-xl border px-4 py-3 min-w-[260px] ${
                    subscriptionExpiry.days <=
                    0
                      ? "bg-rose-500/10 border-rose-500/20"
                      : subscriptionExpiry.days <=
                        5
                      ? "bg-amber-500/10 border-amber-500/20"
                      : "bg-emerald-500/10 border-emerald-500/20"
                  }`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-[10px] uppercase tracking-wider font-black text-slate-400">
                      {t.subscription}
                    </span>

                    <CreditCard
                      size={16}
                      className={
                        subscriptionExpiry.days <=
                        5
                          ? "text-amber-400"
                          : "text-emerald-400"
                      }
                    />
                  </div>

                  <p className="text-sm font-black mt-1">
                    {subscriptionExpiry.days <=
                    0
                      ? t.expired
                      : subscriptionExpiry.days ===
                        1
                      ? `${t.expiresIn} 1 ${t.days}`
                      : `${t.expiresIn} ${subscriptionExpiry.days} ${t.days}`}
                  </p>

                  <p className="text-[10px] text-slate-400 mt-1">
                    {subscriptionExpiry.date.toLocaleDateString()}
                  </p>
                </div>
              ) : (
                <div className="text-xs text-slate-500">
                  {
                    t.noSubscriptionDate
                  }
                </div>
              )}
            </div>
          </div>
        )}

        {/* ====================================================
            STAT CARDS
        ==================================================== */}

        {loading && notifications.length === 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 animate-pulse">
            {Array.from({ length: canSeePlatform ? 5 : 4 }).map((_, index, items) => (
              <div key={index} className={`${cardClassName} p-4 space-y-3 ${index === items.length - 1 && items.length % 2 === 1 ? "col-span-2 lg:col-span-1" : ""}`}>

                <div className={`h-2.5 w-2/3 rounded ${darkMode ? "bg-slate-700" : "bg-slate-200"}`} />
                <div className={`h-7 w-1/3 rounded ${darkMode ? "bg-slate-700" : "bg-slate-200"}`} />
              </div>
            ))}
          </div>
        ) : (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          {[
            [
              t.all,
              notifications.length,
              Inbox,
              "text-blue-400",
            ],

            [
              t.school,
              schoolCount,
              Bell,
              "text-violet-400",
            ],

            ...(canSeePlatform
              ? [
                  [
                    t.platform,
                    platformCount,
                    Megaphone,
                    "text-cyan-400",
                  ],
                ]
              : []),

            [
              t.unread,
              unreadCount,
              BellRing,
              "text-rose-400",
            ],

            [
              t.important,
              importantCount,
              AlertTriangle,
              "text-amber-400",
            ],
          ].map(
            ([
              label,
              count,
              Icon,
              iconClass,
            ], index, items) => (
              <div
                key={String(label)}
                className={`${cardClassName} p-4 ${index === items.length - 1 && items.length % 2 === 1 ? "col-span-2 lg:col-span-1" : ""}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider font-bold text-slate-400">
                      {String(label)}
                    </p>

                    <p className="text-2xl font-black mt-1">
                      {String(count)}
                    </p>
                  </div>

                  <div className="w-9 h-9 rounded-xl bg-slate-500/10 border border-slate-500/10 flex items-center justify-center">
                    {React.createElement(
                      Icon as React.ElementType,
                      {
                        size: 18,
                        className:
                          iconClass,
                      }
                    )}
                  </div>
                </div>
              </div>
            )
          )}
        </div>
        )}

        {/* ====================================================
            SEARCH + FILTER
        ==================================================== */}

        <div
          className={`${cardClassName} p-3 sm:p-4`}
        >
          <div className="flex flex-col xl:flex-row gap-3">
            <div
              className={`flex items-center gap-3 flex-1 px-4 py-3 rounded-xl border ${
                darkMode
                  ? "bg-slate-900/80 border-slate-700"
                  : "bg-slate-50 border-slate-200"
              }`}
            >
              <Search
                size={17}
                className="text-blue-400 shrink-0"
              />

              <input
                type="text"
                value={searchTerm}
                onChange={(event) =>
                  setSearchTerm(
                    event.target.value
                  )
                }
                placeholder={
                  t.searchPlaceholder
                }
                className={`w-full bg-transparent outline-none text-sm ${
                  darkMode
                    ? "text-white placeholder:text-slate-500"
                    : "text-slate-800 placeholder:text-slate-400"
                }`}
              />

              {searchTerm && (
                <button
                  onClick={() =>
                    setSearchTerm("")
                  }
                  className="text-slate-400 hover:text-slate-900"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <div
              className={`flex flex-wrap items-center gap-1 p-1 rounded-xl border ${
                darkMode
                  ? "bg-slate-900 border-slate-700"
                  : "bg-slate-50 border-slate-200"
              }`}
            >
              {[
                {
                  id: "all" as const,
                  label: t.all,
                },

                {
                  id: "school" as const,
                  label: t.school,
                },

                ...(canSeePlatform
                  ? [
                      {
                        id: "platform" as const,
                        label: t.platform,
                      },
                    ]
                  : []),

                {
                  id: "unread" as const,
                  label: t.unread,
                },

                {
                  id: "important" as const,
                  label: t.important,
                },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() =>
                    setFilter(
                      item.id
                    )
                  }
                  className={`px-3 py-2 rounded-lg text-xs font-bold transition ${
                    filter ===
                    item.id
                      ? "bg-blue-600 text-white"
                      : darkMode
                      ? "text-slate-400 hover:text-white hover:bg-slate-800"
                      : "text-slate-500 hover:text-slate-900 hover:bg-white"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ====================================================
            NOTIFICATION LIST
        ==================================================== */}

        <div
          className={`${cardClassName}`}
        >
          <div
            className={`px-5 py-4 border-b flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 ${
              darkMode
                ? "border-slate-800"
                : "border-slate-200"
            }`}
          >
            <div>
              <h2 className="font-black text-sm">
                {filter ===
                "platform"
                  ? t.platform
                  : filter ===
                    "school"
                  ? t.school
                  : filter ===
                    "unread"
                  ? t.unread
                  : filter ===
                    "important"
                  ? t.important
                  : t.title}
              </h2>

              <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-2">
                {filteredNotifications.length} {t.notificationsCount}
                {loading && notifications.length > 0 && (
                  <span className="inline-flex items-center gap-1 text-blue-400">
                    <Loader2 size={11} className="animate-spin" />
                    {t.loading}
                  </span>
                )}
              </p>
            </div>

            <button
              onClick={
                deleteAllRead
              }
              disabled={
                readCount === 0 ||
                actionLoading ===
                  "delete-read"
              }
              className="self-start sm:self-auto flex items-center gap-2 px-3 py-2 rounded-lg text-[11px] font-bold text-rose-400 bg-rose-500/10 border border-rose-500/15 hover:bg-rose-500/15 transition disabled:opacity-40"
            >
              {actionLoading ===
              "delete-read" ? (
                <Loader2
                  size={14}
                  className="animate-spin"
                />
              ) : (
                <Trash2 size={14} />
              )}

              {t.deleteAllRead}
            </button>
          </div>

          {/* LIST */}

          <div
            className={`divide-y ${
              darkMode
                ? "divide-slate-800/50"
                : "divide-slate-200"
            }`}
          >
            {loading && notifications.length === 0 ? (
              <NotificationSkeleton darkMode={darkMode} />
            ) : filteredNotifications.length ===
              0 ? (
              <div className="py-20 px-6 text-center">
                <div className="mx-auto w-16 h-16 rounded-2xl bg-slate-500/10 border border-slate-500/10 flex items-center justify-center">
                  <Inbox
                    size={28}
                    className="text-slate-400"
                  />
                </div>

                <h3
                  className={`mt-4 font-black ${
                    darkMode
                      ? "text-white"
                      : "text-slate-900"
                  }`}
                >
                  {filter ===
                  "unread"
                    ? t.noUnread
                    : filter ===
                      "important"
                    ? t.noImportant
                    : filter ===
                      "platform"
                    ? t.noPlatform
                    : t.noNotifications}
                </h3>

                {searchTerm && (
                  <p className="mt-2 text-xs text-slate-400">
                    {t.searchPlaceholder}
                  </p>
                )}
              </div>
            ) : (
              filteredNotifications.map(
                (
                  notification
                ) => {
                  const x =
                    asExtended(
                      notification
                    );

                  const unread =
                    !notification.is_read;

                  const platform =
                    isPlatformNotification(
                      notification
                    );

                  const priority =
                    getPriority(
                      notification
                    );

                  const category =
                    getCategory(
                      notification
                    );

                  const isActionLoading =
                    actionLoading ===
                    notification.id;

                  return (
                    <div
                      key={
                        notification.id
                      }
                      className={`group relative p-4 sm:p-5 transition-all duration-200 ${
                        unread
                          ? darkMode
                            ? "bg-blue-500/[0.035]"
                            : "bg-blue-50/50"
                          : ""
                      } hover:bg-blue-500/[0.04]`}
                    >
                      {/* UNREAD LINE */}

                      {unread && (
                        <div
                          className={`absolute left-0 top-0 bottom-0 w-1 ${
                            platform
                              ? "bg-cyan-500"
                              : priority ===
                                "critical"
                              ? "bg-rose-500"
                              : "bg-blue-500"
                          }`}
                        />
                      )}

                      <div className="flex items-start gap-4">
                        {/* ICON */}

                        <div
                          className={`shrink-0 w-11 h-11 rounded-xl flex items-center justify-center border ${
                            priority ===
                            "critical"
                              ? "bg-rose-500/10 border-rose-500/20"
                              : platform
                              ? "bg-cyan-500/10 border-cyan-500/20"
                              : unread
                              ? darkMode
                                ? "bg-blue-500/10 border-blue-500/20"
                                : "bg-blue-50 border-blue-100"
                              : darkMode
                              ? "bg-slate-800 border-slate-700"
                              : "bg-slate-100 border-slate-200"
                          }`}
                        >
                          {getNotificationIcon(
                            notification
                          )}
                        </div>

                        {/* CONTENT */}

                        <div className="flex-1 min-w-0">
                          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h3
                                  className={`text-sm font-black ${
                                    unread
                                      ? darkMode
                                        ? "text-white"
                                        : "text-slate-900"
                                      : darkMode
                                      ? "text-slate-400"
                                      : "text-slate-500"
                                  }`}
                                >
                                  {notification.title ||
                                    "Notification"}
                                </h3>

                                {/* PLATFORM */}

                                {platform && (
                                  <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-cyan-500/10 text-cyan-400 border border-cyan-500/15">
                                    {
                                      t.platform
                                    }
                                  </span>
                                )}

                                {/* SCHOOL */}

                                {!platform && (
                                  <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-violet-500/10 text-violet-400 border border-violet-500/15">
                                    {
                                      t.schoolActivity
                                    }
                                  </span>
                                )}

                                {/* PRIORITY */}

                                {priority !==
                                  "normal" && (
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${
                                      priority ===
                                      "critical"
                                        ? "bg-rose-500/10 text-rose-400 border border-rose-500/15"
                                        : "bg-amber-500/10 text-amber-400 border border-amber-500/15"
                                    }`}
                                  >
                                    {priority ===
                                    "critical"
                                      ? "Critical"
                                      : t.important}
                                  </span>
                                )}
                              </div>

                              {/* MESSAGE */}

                              <p
                                className={`mt-1.5 text-xs sm:text-sm leading-6 whitespace-pre-wrap ${
                                  darkMode
                                    ? unread
                                      ? "text-slate-300"
                                      : "text-slate-500"
                                    : unread
                                    ? "text-slate-600"
                                    : "text-slate-400"
                                }`}
                              >
                                {notification.message ||
                                  ""}
                              </p>
                            </div>

                            {/* DATE */}

                            <div className="flex items-center gap-1.5 shrink-0 text-[10px] text-slate-400">
                              <Clock3
                                size={12}
                              />

                              {formatRelativeDate(
                                notification.created_at
                              )}
                            </div>
                          </div>

                          {/* ACTIONS */}

                          <div className="flex flex-wrap items-center gap-2 mt-4">
                            {x.action_url && (
                              <button
                                onClick={() => {
                                  window.location.href =
                                    x.action_url as string;
                                }}
                                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold border ${
                                  platform
                                    ? "bg-cyan-500/10 border-cyan-500/20 text-cyan-400 hover:bg-cyan-500/15"
                                    : "bg-blue-500/10 border-blue-500/20 text-blue-400 hover:bg-blue-500/15"
                                }`}
                              >
                                {x.action_label ||
                                  t.action}
                              </button>
                            )}

                            {/* READ */}

                            <button
                              onClick={() =>
                                toggleRead(
                                  notification
                                )
                              }
                              disabled={
                                isActionLoading
                              }
                              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold border transition ${
                                darkMode
                                  ? "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700"
                                  : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                              } disabled:opacity-40`}
                            >
                              {isActionLoading ? (
                                <Loader2
                                  size={
                                    13
                                  }
                                  className="animate-spin"
                                />
                              ) : notification.is_read ? (
                                <BellRing
                                  size={
                                    13
                                  }
                                />
                              ) : (
                                <Check
                                  size={
                                    13
                                  }
                                />
                              )}

                              {notification.is_read
                                ? t.markUnread
                                : t.markRead}
                            </button>

                            {/* DELETE */}

                            <button
                              onClick={() =>
                                deleteNotification(
                                  notification
                                )
                              }
                              disabled={
                                isActionLoading
                              }
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold border border-rose-500/15 bg-rose-500/5 text-rose-400 hover:bg-rose-500/10 transition disabled:opacity-40"
                            >
                              <Trash2
                                size={13}
                              />

                              {t.delete}
                            </button>
                          </div>

                  {/* SUBSCRIPTION META */}

{platform &&
  category === "subscription" && (
    <div className="mt-3 flex items-center gap-2 text-[10px] text-slate-500">
      <CreditCard size={12} />

      <span>
        {t.subscription}
      </span>

      {Boolean((x.metadata as Record<string, unknown> | null)?.expires_at) && (
        <>
          <span>•</span>

          <span>
            {new Date(
              String((x.metadata as Record<string, unknown>).expires_at)
            ).toLocaleDateString()}
          </span>
        </>
      )}
    </div>
  )}
                        </div>
                      </div>
                    </div>
                  );
                }
              )
            )}
          </div>
        </div>
      </div>

      {/* ======================================================
          TOAST
      ====================================================== */}

      {toast && (
        <div className="fixed z-[100] bottom-5 right-5 left-5 sm:left-auto sm:w-auto">
          <div
            className={`flex items-center gap-3 px-4 py-3 rounded-xl border shadow-2xl backdrop-blur-xl ${
              toast.type ===
              "success"
                ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-300"
                : "bg-rose-500/10 border-rose-500/20 text-rose-300"
            }`}
          >
            {toast.type ===
            "success" ? (
              <Check size={17} />
            ) : (
              <ShieldAlert
                size={17}
              />
            )}

            <span className="text-xs font-bold">
              {toast.message}
            </span>

            <button
              onClick={() =>
                setToast(null)
              }
              className="ml-2 opacity-60 hover:opacity-100"
            >
              <X size={15} />
            </button>
          </div>
        </div>
      )}
    </div>
    </div>
  );
}

export default Notifications;
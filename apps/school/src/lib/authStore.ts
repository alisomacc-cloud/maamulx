
import { create } from "zustand";
import { supabase } from "./supabase";
import type { Session, User } from "@supabase/supabase-js";
import { db } from "../offline/db";

/* =========================================================
   TYPES
========================================================= */

export type AppRole =
  | "super_admin"
  | "owner"
  | "manager"
  | "teacher"
  | "cashier"
  | "registrar"
  | string;

export type SubscriptionStatus =
  | "active"
  | "grace_period"
  | "restricted"
  | "lifetime"
  | "inactive";

export interface ManagerCapabilities {
  registrar: boolean;
  cashier: boolean;
}

export interface UserRole {
  id?: string;
  name?: AppRole;
  description?: string;
  permissions?: string[];
}

export interface UserProfile {
  id: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  status?: string;
  is_active?: boolean;
  platform_role?: string | null;
  role?: string | null;
  user_role?: string | null;
  business_id?: string | null;
  branch_id?: number | null;
  school_id?: string | null;
  school_branch_id?: string | null;
  role_id?: string | null;
  is_super_admin?: boolean;
  must_change_password?: boolean;

  roles?: UserRole | null;
  manager_capabilities?: ManagerCapabilities;

  [key: string]: any;
}

export interface SubscriptionDetails {
  subscription_id?: number;
  plan_name?: string | null;
  billing_cycle?: string | null;
  expires_at?: string | null;
  grace_ends_at?: string | null;
  days_remaining?: number;
}

interface SignInResult {
  success: boolean;
  profile?: UserProfile;
  error?: string;
}

interface AuthState {
  user: User | null;
  session: Session | null;
  profile: UserProfile | null;
  loading: boolean;

  /* Access denial */
  authError: string | null;
  clearAuthError: () => void;

  /* Session security */
  isSessionWarning: boolean;
  isFinalWarning: boolean;
  secondsRemaining: number;
  lastActivity: number | null;
  sessionExpiresAt: number | null;

  /* Lock Screen */
  isLocked: boolean;
  lockApp: () => void;
  unlockApp: (pin: string) => boolean;

  /* Network */
  isOnline: boolean;

  /* Subscription Access */
  subscriptionStatus: SubscriptionStatus | null;
  subscriptionLoading: boolean;
  subscriptionError: string | null;
  subscriptionDetails: SubscriptionDetails | null;

  refreshSubscriptionStatus: () => Promise<void>;

  /* Authentication */
  signIn: (
    email: string,
    password: string
  ) => Promise<SignInResult>;

  /* Actions */
  initialize: () => Promise<void>;
  signOut: () => Promise<void>;
  updateActivity: () => void;
  extendSession: () => void;
  dismissSessionWarning: () => void;
}

/* =========================================================
   SESSION SECURITY SETTINGS
========================================================= */

const INACTIVITY_TIMEOUT = 15 * 60 * 1000;
const WARNING_TIME = 3 * 60 * 1000;
const FINAL_COUNTDOWN_TIME = 60 * 1000;
const ACTIVITY_CHECK_INTERVAL = 1000;

/* =========================================================
   STORAGE KEYS
========================================================= */

const LAST_ACTIVITY_KEY = "maamulx_last_activity";
const LOCKED_STATE_KEY = "maamulx_is_locked";

/* =========================================================
   GLOBAL VARIABLES
========================================================= */

let authSubscription: { unsubscribe: () => void } | null = null;
let activityInterval: ReturnType<typeof setInterval> | null = null;
let activityListenersAttached = false;
let networkListenersAttached = false;

/* =========================================================
   SCHOOL APP ROLE ACCESS
========================================================= */

const ALLOWED_SCHOOL_ROLES = [
  "school owner",
  "owner",
  "teacher",
  "manager",
  "registrar",
  "cashier",
];

const normalizeRole = (value: unknown): string => {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ");
};

/**
 * Returns null when the account is allowed.
 * Returns a clear explanation when access is denied.
 */
const getSchoolAccessDenialReason = (
  profile: UserProfile | null
): string | null => {
  if (!profile) {
    return "Profile-ka user-ka lagama helin database-ka. Fadlan la xiriir maamulka School-ka.";
  }

  /* SUPER ADMIN CHECK */

  if (profile.is_super_admin === true) {
    return "Gelitaanka waa la diiday: Akoonka Super Admin-ka waxaa loogu talagalay Platform Admin Portal, mana geli karo School App-ka.";
  }

  /* PLATFORM ROLE CHECK */

  const platformRole = normalizeRole(profile.platform_role);

  if (platformRole === "agent") {
    return "Gelitaanka waa la diiday: Akoonka Agent-ka waxaa loogu talagalay Agent Portal, mana geli karo School App-ka.";
  }

  if (
    platformRole === "super admin" ||
    platformRole === "admin"
  ) {
    return "Gelitaanka waa la diiday: Akoonka Platform Admin-ka waxaa loogu talagalay Platform Admin Portal, mana geli karo School App-ka.";
  }

  /* ACCOUNT STATUS CHECK */

  const status = normalizeRole(profile.status);

  if (profile.is_active === false || status === "suspended") {
    return "Gelitaanka waa la diiday: Akoonkaaga waa la hakiyey (Suspended). Fadlan la xiriir maamulka si dib loogu hawlgeliyo.";
  }

  if (
    ["inactive", "disabled", "blocked"].includes(status)
  ) {
    return "Gelitaanka waa la diiday: Akoonkaagu ma aha mid firfircoon (Inactive). Fadlan la xiriir maamulka.";
  }

  /* SCHOOL ROLE CHECK */

  const role = normalizeRole(
    profile.roles?.name ??
      profile.role ??
      profile.user_role
  );

  if (!role) {
    return "Gelitaanka waa la diiday: Role-ka user-ka laguma qeexin database-ka. Fadlan maamulka ha kuu saxo role-ka.";
  }

  if (!ALLOWED_SCHOOL_ROLES.includes(role)) {
    return `Gelitaanka waa la diiday: Role-ka "${role}" looma oggola School App-ka. Waxaa loo oggol yahay School Owner, Teacher, Manager, Registrar iyo Cashier oo keliya.`;
  }

  return null;
};

/* =========================================================
   HELPERS
========================================================= */

const isBrowser = typeof window !== "undefined";

const isDeviceOnline = (): boolean => {
  return typeof navigator === "undefined" || navigator.onLine;
};

const isSuperAdmin = (profile: UserProfile | null): boolean => {
  if (!profile) return false;

  return (
    profile.is_super_admin === true ||
    normalizeRole(profile.roles?.name) === "super admin"
  );
};

const getStoredLastActivity = (): number => {
  if (!isBrowser) return Date.now();

  const stored = localStorage.getItem(LAST_ACTIVITY_KEY);

  if (!stored) return Date.now();

  const parsed = Number(stored);

  return Number.isNaN(parsed) ? Date.now() : parsed;
};

const saveLastActivity = (timestamp: number) => {
  if (!isBrowser) return;

  localStorage.setItem(LAST_ACTIVITY_KEY, String(timestamp));
};

const clearSubscriptionState = () => ({
  subscriptionStatus: null,
  subscriptionLoading: false,
  subscriptionError: null,
  subscriptionDetails: null,
});

/* =========================================================
   FETCH & CACHE USER PROFILE
========================================================= */

const fetchUserProfile = async (
  userId: string,
  strict = false
): Promise<UserProfile | null> => {
  /* OFFLINE PROFILE */

  if (!isDeviceOnline()) {
    try {
      const cached = await db.authCache.get("current_user");

      if (cached?.user) {
        const cachedProfile = (
          cached.user.profile || cached.user
        ) as UserProfile;

        if (
          cachedProfile.id === userId &&
          !getSchoolAccessDenialReason(cachedProfile)
        ) {
          return cachedProfile;
        }
      }
    } catch (error) {
      console.error("Failed to read cached profile:", error);
    }

    return null;
  }

  /* ONLINE PROFILE */

  try {
    const { data, error } = await supabase
      .from("users")
      .select(`
        *,
        roles (
          id,
          name,
          description,
          permissions
        )
      `)
      .eq("id", userId)
      .single();

    if (error) {
      // PGRST116 means the authenticated user has no matching profile row.
      if (error.code === "PGRST116") return null;
      throw error;
    }

    return data as UserProfile;
  } catch (error) {
    // During login, do not hide database/RLS/schema failures as "profile missing".
    // The caller will show a localized, user-safe message.
    if (strict) throw error;

    console.error("Failed to load user profile:", error);

    /* OFFLINE CACHE FALLBACK */

    try {
      const cached = await db.authCache.get("current_user");

      if (cached?.user) {
        const cachedProfile = (
          cached.user.profile || cached.user
        ) as UserProfile;

        if (
          cachedProfile.id === userId &&
          !getSchoolAccessDenialReason(cachedProfile)
        ) {
          return cachedProfile;
        }
      }
    } catch (cacheError) {
      console.error("Profile cache fallback failed:", cacheError);
    }

    return null;
  }
};

/* =========================================================
   CACHE USER SESSION
========================================================= */

const cacheUserSession = async (
  session: Session,
  profile: UserProfile
) => {
  try {
    await db.authCache.put({
      key: "current_user",
      user: {
        id: session.user.id,
        session,
        profile,
      },
      role: profile.roles?.name || null,
      permissions: profile.roles?.permissions || [],
      updated_at: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Failed to cache user session:", error);
  }
};

/* =========================================================
   CLEAR AUTH DATA
========================================================= */

const clearAuthData = async () => {
  if (isBrowser) {
    localStorage.removeItem(LAST_ACTIVITY_KEY);
    localStorage.removeItem(LOCKED_STATE_KEY);
  }

  try {
    await db.authCache.delete("current_user");
  } catch (error) {
    console.error("Failed to clear auth cache:", error);
  }

  useAuthStore.setState({
    user: null,
    session: null,
    profile: null,
    loading: false,

    authError: null,

    lastActivity: null,
    sessionExpiresAt: null,

    isSessionWarning: false,
    isFinalWarning: false,
    secondsRemaining: 60,
    isLocked: false,

    ...clearSubscriptionState(),
  });
};

/* =========================================================
   REJECT UNAUTHORIZED SCHOOL ACCOUNT
========================================================= */

const rejectSchoolAccount = async (
  reason: string
): Promise<void> => {
  console.warn("School access denied:", reason);

  if (isDeviceOnline()) {
    try {
      await supabase.auth.signOut();
    } catch (error) {
      console.error("Unauthorized logout failed:", error);
    }
  }

  await clearAuthData();

  useAuthStore.setState({
    authError: reason,
    loading: false,
  });
};

/* =========================================================
   STORE IMPLEMENTATION
========================================================= */

export const useAuthStore = create<AuthState>((set, get) => ({
  /* INITIAL STATE */

  user: null,
  session: null,
  profile: null,
  loading: true,

  authError: null,

  isSessionWarning: false,
  isFinalWarning: false,
  secondsRemaining: 60,
  lastActivity: null,
  sessionExpiresAt: null,

  isLocked:
    isBrowser &&
    localStorage.getItem(LOCKED_STATE_KEY) === "true",

  isOnline: isDeviceOnline(),

  subscriptionStatus: null,
  subscriptionLoading: false,
  subscriptionError: null,
  subscriptionDetails: null,

  /* =======================================================
     CLEAR AUTH ERROR
  ======================================================= */

  clearAuthError: () => {
    set({ authError: null });
  },

  /* =======================================================
     SIGN IN
  ======================================================= */

  signIn: async (email: string, password: string) => {
    try {
      // IMPORTANT: Do not toggle the app-wide `loading` flag during login.
      // App.tsx uses that flag for its full-screen bootstrap loader; setting it
      // to true here unmounts LoginPage, which destroys its toast state. The
      // login form already has its own local `loading` state.
      set({ authError: null });

      const cleanEmail = email.trim();

      if (!cleanEmail || !password) {
        set({ loading: false });

        return {
          success: false,
          error: "Email iyo password waa waajib.",
        };
      }

      if (!isDeviceOnline()) {
        set({
          loading: false,
          authError: "Internet-ka ma jiro. Fadlan internet-kaaga hubi.",
        });

        return {
          success: false,
          error: "Network unavailable",
        };
      }

      /* SUPABASE LOGIN */

      const { data, error } =
        await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });

      if (error) {
        console.error("Supabase sign-in error:", error);

        set({ loading: false });

        return {
          success: false,
          error: error.message,
        };
      }

      const session = data.session;

      if (!session?.user) {
        set({ loading: false });

        return {
          success: false,
          error: "Login session lama helin.",
        };
      }

      /* FETCH USER PROFILE */

      const profile = await fetchUserProfile(
        session.user.id,
        true
      );

      if (!profile) {
        await supabase.auth.signOut();

        set({
          user: null,
          session: null,
          profile: null,
          loading: false,
          authError:
            "Profile-ka user-ka lagama helin database-ka. Fadlan la xiriir maamulka School-ka.",
          ...clearSubscriptionState(),
        });

        return {
          success: false,
          error: "User profile not found",
        };
      }

      /* VALIDATE SCHOOL ACCESS */

      const denialReason =
        getSchoolAccessDenialReason(profile);

      if (denialReason) {
        await rejectSchoolAccount(denialReason);

        return {
          success: false,
          error: denialReason,
        };
      }

      /* SAVE SESSION ACTIVITY */

      const now = Date.now();

      saveLastActivity(now);

      /* CACHE SESSION */

      await cacheUserSession(session, profile);

      /* UPDATE AUTH STORE */

      set({
        user: session.user,
        session,
        profile,
        loading: false,
        authError: null,

        lastActivity: now,
        sessionExpiresAt: now + INACTIVITY_TIMEOUT,

        isSessionWarning: false,
        isFinalWarning: false,
        secondsRemaining: 60,
        isLocked: false,

        ...clearSubscriptionState(),
      });

      /* SUBSCRIPTION CHECK */

      await get().refreshSubscriptionStatus();

      return {
        success: true,
        profile,
      };
    } catch (error: any) {
      // Keep technical details in the developer console only. Never expose
      // SQL, RLS, schema, tokens, or internal server details to end users.
      console.error("School sign-in failed:", {
        message: error?.message,
        code: error?.code,
        status: error?.status,
      });

      const rawMessage = String(error?.message || "").toLowerCase();
      const isNetworkError =
        rawMessage.includes("fetch") ||
        rawMessage.includes("network") ||
        rawMessage.includes("timeout");
      const safeMessage = isNetworkError
        ? "NETWORK_ERROR"
        : "PROFILE_LOOKUP_ERROR";

      set({
        loading: false,
        authError: safeMessage,
      });

      return {
        success: false,
        error: safeMessage,
      };
    }
  },

  /* =======================================================
     LOCK APP
  ======================================================= */

  lockApp: () => {
    if (isBrowser) {
      localStorage.setItem(LOCKED_STATE_KEY, "true");
    }

    set({
      isLocked: true,
      isSessionWarning: false,
      isFinalWarning: false,
    });
  },

  /* =======================================================
     UNLOCK APP
  ======================================================= */

  unlockApp: (inputPin: string) => {
    const savedPin =
      isBrowser
        ? localStorage.getItem("maamulx_user_pin") || "1234"
        : "1234";

    if (inputPin !== savedPin) {
      return false;
    }

    const now = Date.now();

    saveLastActivity(now);

    if (isBrowser) {
      localStorage.removeItem(LOCKED_STATE_KEY);
    }

    set({
      isLocked: false,
      lastActivity: now,
      sessionExpiresAt: now + INACTIVITY_TIMEOUT,
      isSessionWarning: false,
      isFinalWarning: false,
      secondsRemaining: 60,
    });

    return true;
  },

  /* =======================================================
     UPDATE ACTIVITY
  ======================================================= */

  updateActivity: () => {
    const { session, isLocked, isSessionWarning } = get();

    if (!session || isLocked || isSessionWarning) return;

    const now = Date.now();

    saveLastActivity(now);

    set({
      lastActivity: now,
      isSessionWarning: false,
      isFinalWarning: false,
      secondsRemaining: 60,
      sessionExpiresAt: now + INACTIVITY_TIMEOUT,
    });
  },

  /* =======================================================
     EXTEND SESSION
  ======================================================= */

  extendSession: () => {
    const { session, isLocked } = get();

    if (!session || isLocked) return;

    const now = Date.now();

    saveLastActivity(now);

    set({
      lastActivity: now,
      isSessionWarning: false,
      isFinalWarning: false,
      secondsRemaining: 60,
      sessionExpiresAt: now + INACTIVITY_TIMEOUT,
    });
  },

  /* =======================================================
     DISMISS SESSION WARNING
  ======================================================= */

  dismissSessionWarning: () => {
    set({
      isSessionWarning: false,
      isFinalWarning: false,
    });
  },

  /* =======================================================
     REFRESH SUBSCRIPTION ACCESS
  ======================================================= */

  refreshSubscriptionStatus: async () => {
    const { profile } = get();

    if (!profile) {
      set({
        ...clearSubscriptionState(),
      });
      return;
    }

    /* SUPER ADMIN BYPASS */

    if (isSuperAdmin(profile)) {
      set({
        subscriptionStatus: "active",
        subscriptionLoading: false,
        subscriptionError: null,
        subscriptionDetails: null,
      });

      return;
    }

    const businessId = profile.business_id;

    if (!businessId) {
      set({
        subscriptionStatus: "inactive",
        subscriptionLoading: false,
        subscriptionError: "Business ID not found",
        subscriptionDetails: null,
      });

      return;
    }

    /* OFFLINE */

    if (!isDeviceOnline()) {
      set({
        subscriptionLoading: false,
        subscriptionError:
          "Subscription status requires internet verification",
      });

      return;
    }

    set({
      subscriptionLoading: true,
      subscriptionError: null,
    });

    try {
      const { data, error } = await supabase.rpc(
        "get_subscription_access_status",
        {
          p_business_id: businessId,
        }
      );

      if (error) throw error;

      const validStatuses: SubscriptionStatus[] = [
        "active",
        "grace_period",
        "restricted",
        "lifetime",
        "inactive",
      ];

      if (!data || !validStatuses.includes(data.status)) {
        throw new Error("Invalid subscription status response");
      }

      /* PREVENT STALE REQUEST */

      const currentProfile = get().profile;

      if (
        !currentProfile ||
        currentProfile.business_id !== businessId
      ) {
        return;
      }

      set({
        subscriptionStatus: data.status as SubscriptionStatus,
        subscriptionDetails: {
          subscription_id: data.subscription_id,
          plan_name: data.plan_name,
          billing_cycle: data.billing_cycle,
          expires_at: data.expires_at,
          grace_ends_at: data.grace_ends_at,
          days_remaining: data.days_remaining,
        },
        subscriptionLoading: false,
        subscriptionError: null,
      });
    } catch (error: any) {
      console.error("Subscription status error:", error);

      set({
        subscriptionLoading: false,
        subscriptionError:
          error?.message || "Unable to verify subscription",
      });
    }
  },

  /* =======================================================
     INITIALIZE AUTH
  ======================================================= */

  initialize: async () => {
    if (!get().loading) return;

    try {
      let session: Session | null = null;
      let profile: UserProfile | null = null;

      /* GET SUPABASE SESSION */

      try {
        const { data, error } = await supabase.auth.getSession();

        if (error) throw error;

        session = data.session;
      } catch (error) {
        console.warn(
          "Supabase session unavailable; checking offline cache:",
          error
        );
      }

      /* OFFLINE SESSION FALLBACK */

      if (!session) {
        try {
          const cached = await db.authCache.get("current_user");

          if (cached?.user) {
            session = cached.user.session ?? null;
            profile = cached.user.profile ?? null;
          }
        } catch (error) {
          console.error("Offline auth cache error:", error);
        }
      } else if (session.user) {
        profile = await fetchUserProfile(session.user.id);

        if (profile) {
          await cacheUserSession(session, profile);
        }
      }

      /* SCHOOL ROLE ACCESS VALIDATION */

      if (session) {
        const denialReason =
          getSchoolAccessDenialReason(profile);

        if (denialReason) {
          await rejectSchoolAccount(denialReason);
          return;
        }
      }

      /* CHECK SESSION TIMEOUT */

      let lastActivity: number | null = null;
      let sessionExpiresAt: number | null = null;

      if (session) {
        const storedActivity = getStoredLastActivity();
        const now = Date.now();

        if (now - storedActivity >= INACTIVITY_TIMEOUT) {
          if (isDeviceOnline()) {
            try {
              await supabase.auth.signOut();
            } catch (error) {
              console.error("Session timeout logout error:", error);
            }

            await clearAuthData();
            return;
          } else {
            if (isBrowser) {
              localStorage.setItem(LOCKED_STATE_KEY, "true");
            }

            set({ isLocked: true });
          }
        }

        lastActivity = storedActivity;
        sessionExpiresAt = storedActivity + INACTIVITY_TIMEOUT;
      }

      /* SET INITIAL AUTH STATE */

      set({
        session,
        user: session?.user ?? null,
        profile,
        loading: false,
        authError: null,
        lastActivity,
        sessionExpiresAt,
        isSessionWarning: false,
        isFinalWarning: false,
        isOnline: isDeviceOnline(),
      });

      /* INITIAL SUBSCRIPTION CHECK */

      if (profile) {
        await get().refreshSubscriptionStatus();
      } else {
        set({
          ...clearSubscriptionState(),
        });
      }

      /* AUTH STATE LISTENER */

      if (!authSubscription) {
        const { data } = supabase.auth.onAuthStateChange(
          (event, newSession) => {
            if (event === "SIGNED_OUT") {
              void clearAuthData();
              return;
            }

            if (!newSession?.user) {
              return;
            }

            /*
             * Defer profile fetching to avoid doing
             * Supabase queries inside the auth callback.
             */

            const delay = event === "SIGNED_IN" ? 500 : 0;

            window.setTimeout(() => {
              void (async () => {
                try {
                  const newProfile = await fetchUserProfile(
                    newSession.user.id
                  );

                  // A SIGNED_IN callback may finish after the user has already
                  // been signed out (for example, when an Agent/Suspended
                  // account is rejected during the login flow). Ignore stale
                  // callbacks so they cannot clear or overwrite the login error.
                  const { data: activeSessionData } =
                    await supabase.auth.getSession();
                  const activeUserId = activeSessionData.session?.user?.id;

                  if (activeUserId !== newSession.user.id) {
                    return;
                  }

                  const denialReason =
                    getSchoolAccessDenialReason(newProfile);

                  if (denialReason) {
                    await rejectSchoolAccount(denialReason);
                    return;
                  }

                  if (newProfile) {
                    await cacheUserSession(
                      newSession,
                      newProfile
                    );
                  }

                  /* CHECK CURRENT SESSION */

                  const currentSession = get().session;

                  if (
                    currentSession?.user?.id &&
                    currentSession.user.id !== newSession.user.id
                  ) {
                    return;
                  }

                  const now = Date.now();

                  const activity =
                    event === "SIGNED_IN"
                      ? now
                      : getStoredLastActivity();

                  saveLastActivity(activity);

                  set({
                    session: newSession,
                    user: newSession.user,
                    profile: newProfile,
                    loading: false,
                    authError: null,
                    lastActivity: activity,
                    sessionExpiresAt:
                      activity + INACTIVITY_TIMEOUT,
                    isSessionWarning: false,
                    isFinalWarning: false,

                    ...clearSubscriptionState(),
                  });

                  if (newProfile) {
                    await get().refreshSubscriptionStatus();
                  }
                } catch (error) {
                  console.error(
                    "Auth state profile update failed:",
                    error
                  );
                }
              })();
            }, delay);
          }
        );

        authSubscription = data.subscription;
      }

      /* NETWORK LISTENERS */

      if (!networkListenersAttached && isBrowser) {
        const handleOnline = () => {
          set({ isOnline: true });

          void get().refreshSubscriptionStatus();
        };

        const handleOffline = () => {
          set({ isOnline: false });
        };

        window.addEventListener("online", handleOnline);
        window.addEventListener("offline", handleOffline);

        networkListenersAttached = true;
      }

      /* USER ACTIVITY LISTENERS */

      if (!activityListenersAttached && isBrowser) {
        const activityEvents = [
          "mousedown",
          "mousemove",
          "keydown",
          "scroll",
          "touchstart",
          "click",
        ];

        let lastRecordedActivity = 0;

        const handleActivity = () => {
          const { isLocked, isSessionWarning } = get();

          if (isLocked || isSessionWarning) return;

          const now = Date.now();

          if (now - lastRecordedActivity < 2000) return;

          lastRecordedActivity = now;

          get().updateActivity();
        };

        activityEvents.forEach((event) => {
          window.addEventListener(event, handleActivity, {
            passive: true,
          });
        });

        activityListenersAttached = true;
      }

      /* ACTIVITY CHECKER INTERVAL */

      if (!activityInterval) {
        activityInterval = setInterval(async () => {
          const { session, isLocked } = get();

          if (!session || isLocked) return;

          const lastActivity = getStoredLastActivity();
          const now = Date.now();

          const inactiveFor = Math.max(
            0,
            now - lastActivity
          );

          const remainingMs =
            INACTIVITY_TIMEOUT - inactiveFor;

          /* SESSION EXPIRED */

          if (remainingMs <= 0) {
            set({
              isSessionWarning: false,
              isFinalWarning: false,
              secondsRemaining: 0,
              sessionExpiresAt:
                lastActivity + INACTIVITY_TIMEOUT,
            });

            if (isDeviceOnline()) {
              try {
                await supabase.auth.signOut();
              } catch (error) {
                console.error(
                  "Automatic logout failed:",
                  error
                );
              }

              await clearAuthData();
            } else {
              get().lockApp();
            }

            return;
          }

          const secondsLeft = Math.max(
            1,
            Math.ceil(remainingMs / 1000)
          );

          /* FINAL 60 SECOND WARNING */

          if (remainingMs <= FINAL_COUNTDOWN_TIME) {
            set({
              isSessionWarning: true,
              isFinalWarning: true,
              secondsRemaining: Math.min(60, secondsLeft),
              lastActivity,
              sessionExpiresAt:
                lastActivity + INACTIVITY_TIMEOUT,
            });

            return;
          }

          /* 3 MINUTE WARNING */

          if (remainingMs <= WARNING_TIME) {
            set({
              isSessionWarning: true,
              isFinalWarning: false,
              secondsRemaining: secondsLeft,
              lastActivity,
              sessionExpiresAt:
                lastActivity + INACTIVITY_TIMEOUT,
            });

            return;
          }

          /* NORMAL SESSION */

          set({
            isSessionWarning: false,
            isFinalWarning: false,
            secondsRemaining: secondsLeft,
            lastActivity,
            sessionExpiresAt:
              lastActivity + INACTIVITY_TIMEOUT,
          });
        }, ACTIVITY_CHECK_INTERVAL);
      }
    } catch (error) {
      console.error("Auth initialization failed:", error);

      set({
        session: null,
        user: null,
        profile: null,
        loading: false,
        authError:
          "Waxaa dhacay cilad markii la hubinayay akoonkaaga. Fadlan mar kale isku day.",
        ...clearSubscriptionState(),
      });
    }
  },

  /* =======================================================
     SIGN OUT
  ======================================================= */

  signOut: async () => {
    try {
      if (isDeviceOnline()) {
        const { error } = await supabase.auth.signOut();

        if (error) throw error;
      }
    } catch (error) {
      console.error("Sign out error:", error);
    } finally {
      await clearAuthData();
    }
  },
}));

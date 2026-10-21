import { create } from "zustand";
import { supabase } from "./supabase";
import type { Session, User } from "@supabase/supabase-js";
import { db } from "../offline/db"; // Dexie DB Instance

/* =========================================================
   TYPES (Matches Database Schema)
========================================================= */

export type AppRole =
  | "super_admin"
  | "owner"
  | "manager"
  | "teacher"
  | "cashier"
  | "registrar"
  | string;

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
  business_id?: string | null;
  branch_id?: number | null;
  school_id?: string | null;
  school_branch_id?: string | null;
  role_id?: string | null;
  is_super_admin?: boolean;
  must_change_password?: boolean;
  
  // Relations
  roles?: UserRole | null;
  manager_capabilities?: ManagerCapabilities;

  [key: string]: any;
}

interface AuthState {
  user: User | null;
  session: Session | null;
  profile: UserProfile | null;
  loading: boolean;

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

const INACTIVITY_TIMEOUT = 15 * 60 * 1000; // 15 Minutes
const WARNING_TIME = 3 * 60 * 1000;       // 3 Minutes remaining
const FINAL_COUNTDOWN_TIME = 60 * 1000;   // 60 Seconds remaining
const ACTIVITY_CHECK_INTERVAL = 1000;     // 1 Sec Check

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

/* =========================================================
   HELPERS
========================================================= */

const getStoredLastActivity = (): number => {
  const stored = localStorage.getItem(LAST_ACTIVITY_KEY);
  if (!stored) return Date.now();
  const parsed = Number(stored);
  return Number.isNaN(parsed) ? Date.now() : parsed;
};

const saveLastActivity = (timestamp: number) => {
  localStorage.setItem(LAST_ACTIVITY_KEY, String(timestamp));
};

/* =========================================================
   FETCH & CACHE USER PROFILE (ONLINE + OFFLINE)
========================================================= */

const fetchUserProfile = async (
  userId: string
): Promise<UserProfile | null> => {
  // If Offline: Fetch directly from Dexie DB authCache table
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    try {
      const cached = await db.authCache.get("current_user");
      if (cached && cached.user) {
        return (cached.user.profile || cached.user) as UserProfile;
      }
    } catch (err) {
      console.error("Failed to read cached profile offline:", err);
    }
  }

  // If Online: Fetch from Supabase with relational join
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
      console.error("Failed to load user profile online:", error);
      const cached = await db.authCache.get("current_user");
      return (cached?.user?.profile || cached?.user) as UserProfile || null;
    }

    return data as UserProfile;
  } catch (error) {
    console.error("Unexpected profile error:", error);
    const cached = await db.authCache.get("current_user");
    return (cached?.user?.profile || cached?.user) as UserProfile || null;
  }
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

  isSessionWarning: false,
  isFinalWarning: false,
  secondsRemaining: 60,
  lastActivity: null,
  sessionExpiresAt: null,

  isLocked: localStorage.getItem(LOCKED_STATE_KEY) === "true",
  isOnline: typeof navigator !== "undefined" ? navigator.onLine : true,

  /* LOCK & UNLOCK ACTIONS */
  lockApp: () => {
    localStorage.setItem(LOCKED_STATE_KEY, "true");
    set({
      isLocked: true,
      isSessionWarning: false,
      isFinalWarning: false,
    });
  },

  unlockApp: (inputPin: string) => {
    const savedPin = localStorage.getItem("maamulx_user_pin") || "1234";
    if (inputPin === savedPin) {
      const now = Date.now();
      saveLastActivity(now);

      set({
        isLocked: false,
        lastActivity: now,
        sessionExpiresAt: now + INACTIVITY_TIMEOUT,
        isSessionWarning: false,
        isFinalWarning: false,
        secondsRemaining: 60,
      });
      return true;
    }
    return false;
  },

  /* UPDATE ACTIVITY */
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

  /* EXTEND SESSION */
  extendSession: () => {
    const { session } = get();
    if (!session) return;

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

  /* DISMISS WARNING */
  dismissSessionWarning: () => {
    set({
      isSessionWarning: false,
      isFinalWarning: false,
    });
  },

  /* INITIALIZE AUTH */
  initialize: async () => {
    if (!get().loading) return;

    try {
      let session: Session | null = null;
      let profile: UserProfile | null = null;

      try {
        const { data } = await supabase.auth.getSession();
        session = data.session;
      } catch (err) {
        console.warn("Supabase session fetch issue, switching to offline check");
      }

      if (!session) {
        const cached = await db.authCache.get("current_user");
        if (cached && cached.user) {
          session = cached.user.session ?? null;
          profile = cached.user.profile ?? null;
        }
      } else if (session.user) {
        profile = await fetchUserProfile(session.user.id);

        if (profile) {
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
        }
      }

      let lastActivity: number | null = null;
      let sessionExpiresAt: number | null = null;

      if (session) {
        const storedActivity = getStoredLastActivity();
        const now = Date.now();

        if (now - storedActivity >= INACTIVITY_TIMEOUT) {
          if (navigator.onLine) {
            await supabase.auth.signOut();
            await db.authCache.delete("current_user");
            localStorage.removeItem(LAST_ACTIVITY_KEY);
            localStorage.removeItem(LOCKED_STATE_KEY);

            set({
              session: null,
              user: null,
              profile: null,
              loading: false,
              lastActivity: null,
              sessionExpiresAt: null,
              isSessionWarning: false,
              isFinalWarning: false,
              isLocked: false,
            });
            return;
          } else {
            localStorage.setItem(LOCKED_STATE_KEY, "true");
            set({ isLocked: true });
          }
        }

        lastActivity = storedActivity;
        sessionExpiresAt = storedActivity + INACTIVITY_TIMEOUT;
      }

      set({
        session,
        user: session?.user ?? null,
        profile,
        loading: false,
        lastActivity,
        sessionExpiresAt,
        isSessionWarning: false,
        isFinalWarning: false,
      });

      /* AUTH STATE LISTENER */
      if (!authSubscription) {
        const { data } = supabase.auth.onAuthStateChange(
          async (event, newSession) => {
            if (event === "SIGNED_OUT") {
              localStorage.removeItem(LAST_ACTIVITY_KEY);
              localStorage.removeItem(LOCKED_STATE_KEY);
              await db.authCache.delete("current_user");

              set({
                session: null,
                user: null,
                profile: null,
                lastActivity: null,
                sessionExpiresAt: null,
                isSessionWarning: false,
                isFinalWarning: false,
                isLocked: false,
              });
              return;
            }

            let newProfile: UserProfile | null = null;

            if (newSession?.user) {
              newProfile = await fetchUserProfile(newSession.user.id);

              if (newProfile) {
                await db.authCache.put({
                  key: "current_user",
                  user: {
                    id: newSession.user.id,
                    session: newSession,
                    profile: newProfile,
                  },
                  role: newProfile.roles?.name || null,
                  permissions: newProfile.roles?.permissions || [],
                  updated_at: new Date().toISOString(),
                });
              }
            }

            const now = Date.now();
            const currentActivity = getStoredLastActivity();
            const activity = event === "SIGNED_IN" ? now : currentActivity;

            saveLastActivity(activity);

            set({
              session: newSession,
              user: newSession?.user ?? null,
              profile: newProfile,
              loading: false,
              lastActivity: activity,
              sessionExpiresAt: newSession
                ? activity + INACTIVITY_TIMEOUT
                : null,
              isSessionWarning: false,
              isFinalWarning: false,
            });
          }
        );

        authSubscription = data.subscription;
      }

      /* NETWORK LISTENERS */
      const handleOnline = () => set({ isOnline: true });
      const handleOffline = () => set({ isOnline: false });

      window.addEventListener("online", handleOnline);
      window.addEventListener("offline", handleOffline);

      /* USER ACTIVITY LISTENERS */
      if (!activityListenersAttached) {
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
          window.addEventListener(event, handleActivity, { passive: true });
        });

        activityListenersAttached = true;
      }

      /* ACTIVITY CHECKER INTERVAL (1 SEC REFRESH) */
      if (!activityInterval) {
        activityInterval = setInterval(async () => {
          const { session, isLocked } = get();
          if (!session || isLocked) return;

          const lastActivity = getStoredLastActivity();
          const now = Date.now();
          const inactiveFor = Math.max(0, now - lastActivity);
          const remainingMs = INACTIVITY_TIMEOUT - inactiveFor;

          if (remainingMs <= 0) {
            set({
              isSessionWarning: false,
              isFinalWarning: false,
              secondsRemaining: 0,
              sessionExpiresAt: lastActivity + INACTIVITY_TIMEOUT,
            });

            if (navigator.onLine) {
              localStorage.removeItem(LAST_ACTIVITY_KEY);
              localStorage.removeItem(LOCKED_STATE_KEY);
              await db.authCache.delete("current_user");

              try {
                await supabase.auth.signOut();
              } catch (error) {
                console.error("Automatic logout failed:", error);
              }

              set({
                session: null,
                user: null,
                profile: null,
                lastActivity: null,
                sessionExpiresAt: null,
                isSessionWarning: false,
                isFinalWarning: false,
                secondsRemaining: 0,
                isLocked: false,
              });
            } else {
              get().lockApp();
            }
            return;
          }

          const secondsLeft = Math.max(1, Math.ceil(remainingMs / 1000));

          if (remainingMs <= FINAL_COUNTDOWN_TIME) {
            set({
              isSessionWarning: true,
              isFinalWarning: true,
              secondsRemaining: Math.min(60, secondsLeft),
              lastActivity,
              sessionExpiresAt: lastActivity + INACTIVITY_TIMEOUT,
            });
            return;
          }

          if (remainingMs <= WARNING_TIME) {
            set({
              isSessionWarning: true,
              isFinalWarning: false,
              secondsRemaining: secondsLeft,
              lastActivity,
              sessionExpiresAt: lastActivity + INACTIVITY_TIMEOUT,
            });
            return;
          }

          set({
            isSessionWarning: false,
            isFinalWarning: false,
            secondsRemaining: secondsLeft,
            lastActivity,
            sessionExpiresAt: lastActivity + INACTIVITY_TIMEOUT,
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
      });
    }
  },

  /* SIGN OUT */
  signOut: async () => {
    try {
      if (navigator.onLine) {
        await supabase.auth.signOut();
      }
    } catch (error) {
      console.error("Sign out error:", error);
    } finally {
      localStorage.removeItem(LAST_ACTIVITY_KEY);
      localStorage.removeItem(LOCKED_STATE_KEY);
      await db.authCache.delete("current_user");

      set({
        user: null,
        session: null,
        profile: null,
        loading: false,
        lastActivity: null,
        sessionExpiresAt: null,
        isSessionWarning: false,
        isFinalWarning: false,
        isLocked: false,
      });
    }
  },
}));
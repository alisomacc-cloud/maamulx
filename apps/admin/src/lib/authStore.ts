
import { create } from "zustand";
import { supabase } from "./supabase";

interface AuthState {
  user: any;
  session: any;
  profile: any;
  loading: boolean;
  initialize: () => Promise<void>;
  signOut: () => Promise<void>;
}

let authListener: any = null;
let initializationPromise: Promise<void> | null = null;
let profileRequestId = 0;

async function loadProfile(user: any) {
  if (!user?.id) return null;

  // 1. Check Super Admin / Platform User
  const { data: platformUser, error: userError } = await supabase
    .from("users")
    .select("*, roles(id,name)")
    .eq("id", user.id)
    .maybeSingle();

  if (userError) throw userError;

  if (platformUser?.is_super_admin === true) {
    return {
      ...platformUser,
      platform_role: "super_admin",
      account_type: "super_admin",
      is_super_admin: true,
      is_agent: false,
    };
  }

  // 2. Check Agent
  const { data: agent, error: agentError } = await supabase
    .from("platform_agents")
    .select(
      "id, full_name, referral_code, email, phone, is_active, user_id"
    )
    .eq("user_id", user.id)
    .maybeSingle();

  if (agentError) {
    console.error("Agent profile lookup failed:", agentError);
    throw agentError;
  }

  if (agent) {
    if (agent.is_active !== true) {
      return {
        id: user.id,
        name: agent.full_name,
        email: agent.email || user.email,
        agent_id: agent.id,
        platform_role: "inactive_agent",
        is_agent: true,
        is_active: false,
      };
    }

    return {
      id: user.id,
      name: agent.full_name,
      full_name: agent.full_name,
      email: agent.email || user.email,
      phone: agent.phone,
      agent_id: agent.id,
      referral_code: agent.referral_code,
      user_id: user.id,
      is_active: true,
      platform_role: "agent",
      account_type: "agent",
      is_agent: true,
      is_super_admin: false,
      roles: { name: "agent" },
    };
  }

  // 3. Normal Platform User
  if (platformUser) {
    return {
      ...platformUser,
      platform_role: "user",
      is_agent: false,
      is_super_admin: false,
    };
  }

  return null;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  session: null,
  profile: null,
  loading: true,

  initialize: async () => {
    // Prevent duplicate initialization.
    if (initializationPromise) {
      return initializationPromise;
    }

    initializationPromise = (async () => {
      try {
        // Register listener only once.
        if (!authListener) {
          const { data } = supabase.auth.onAuthStateChange(
            (event, nextSession) => {
              // Initial session is handled by getSession below.
              if (event === "INITIAL_SESSION") return;

              const nextUser = nextSession?.user ?? null;
              const currentUser = get().user;

              // SIGNED OUT
              if (event === "SIGNED_OUT" || !nextUser) {
                profileRequestId++;

                set({
                  session: null,
                  user: null,
                  profile: null,
                  loading: false,
                });

                return;
              }

              // TOKEN REFRESHED
              // Update the session without hiding the application.
              if (event === "TOKEN_REFRESHED") {
                set({
                  session: nextSession,
                  user: nextUser,
                });

                return;
              }

              const isDifferentUser =
                currentUser?.id !== nextUser.id;

              // Update session immediately.
              // Keep the existing profile visible during background refresh.
              set({
                session: nextSession,
                user: nextUser,
                ...(isDifferentUser ? { loading: true } : {}),
              });

              // Only fetch profile for relevant auth changes.
              if (
                event !== "SIGNED_IN" &&
                event !== "USER_UPDATED" &&
                event !== "PASSWORD_RECOVERY"
              ) {
                return;
              }

              // No need to reload the same profile on duplicate SIGNED_IN.
              if (event === "SIGNED_IN" && !isDifferentUser) {
                return;
              }

              const requestId = ++profileRequestId;

              // Run outside the auth callback.
              setTimeout(async () => {
                try {
                  const nextProfile = await loadProfile(nextUser);

                  if (requestId !== profileRequestId) return;

                  set({
                    session: nextSession,
                    user: nextUser,
                    profile: nextProfile,
                    loading: false,
                  });
                } catch (error) {
                  console.error("Profile refresh failed:", error);

                  if (requestId !== profileRequestId) return;

                  // Preserve the existing profile during a background
                  // refresh failure. Only clear it for a different user.
                  set({
                    session: nextSession,
                    user: nextUser,
                    ...(isDifferentUser ? { profile: null } : {}),
                    loading: false,
                  });
                }
              }, 0);
            }
          );

          authListener = data.subscription;
        }

        // Get the initial session.
        const {
          data: { session },
          error,
        } = await supabase.auth.getSession();

        if (error) throw error;

        const requestId = ++profileRequestId;

        if (session?.user) {
          const profile = await loadProfile(session.user);

          if (requestId === profileRequestId) {
            set({
              session,
              user: session.user,
              profile,
              loading: false,
            });
          }
        } else {
          set({
            session: null,
            user: null,
            profile: null,
            loading: false,
          });
        }
      } catch (error) {
        console.error("Auth initialization error:", error);

        set({
          session: null,
          user: null,
          profile: null,
          loading: false,
        });
      } finally {
        initializationPromise = null;
      }
    })();

    return initializationPromise;
  },

  signOut: async () => {
    profileRequestId++;

    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Sign out error:", error);
      throw error;
    }

    set({
      user: null,
      session: null,
      profile: null,
      loading: false,
    });
  },
}));

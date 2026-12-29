
import { useEffect, useState, type ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";

import { supabase } from "../lib/supabase";
import { CustomLoader } from "./CustomLoader";

interface AgentGuardProps {
  children: ReactNode;
}

export default function AgentGuard({ children }: AgentGuardProps) {
  const [loading, setLoading] = useState(true);
  const [allowed, setAllowed] = useState(false);
  const [redirect, setRedirect] = useState("/agent/login");

  const location = useLocation();

  useEffect(() => {
    let mounted = true;

    async function verifyAccess() {
      try {
        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();

        if (sessionError) throw sessionError;

        if (!session?.user) {
          throw new Error("Agent session lama helin.");
        }

        const { data: agent, error: agentError } = await supabase
          .from("platform_agents")
          .select("id, user_id, is_active, must_change_password")
          .eq("user_id", session.user.id)
          .maybeSingle();

        if (agentError) throw agentError;

        if (!agent) {
          throw new Error("Account-kan Agent ma aha.");
        }

        if (!agent.is_active) {
          throw new Error("Agent account-kan waa inactive.");
        }

        if (agent.must_change_password) {
          if (mounted) {
            setRedirect("/agent/change-password");
            setAllowed(false);
            setLoading(false);
          }
          return;
        }

        if (mounted) {
          setAllowed(true);
          setLoading(false);
        }
      } catch (error) {
        console.error("Agent authorization error:", error);

        if (mounted) {
          setRedirect("/agent/login");
          setAllowed(false);
          setLoading(false);
        }
      }
    }

    void verifyAccess();

    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-[#07110F]">
        <CustomLoader message="Verifying Agent Account..." />
      </div>
    );
  }

  if (!allowed) {
    // Haddii Agent-ku ku qasban yahay inuu password beddelo,
    // ha u dirin bogga login-ka mar kasta.
    if (redirect === "/agent/change-password") {
      if (location.pathname !== "/agent/change-password") {
        return <Navigate to="/agent/change-password" replace />;
      }

      return <>{children}</>;
    }

    return <Navigate to={redirect} replace />;
  }

  return <>{children}</>;
}

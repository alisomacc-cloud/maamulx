
import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { CustomLoader } from "./CustomLoader";

interface Props {
  children: React.ReactNode;
}

export default function PlatformAdminGuard({ children }: Props) {
  const [loading, setLoading] = useState(true);
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function verifyAdmin() {
      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError) throw authError;

        if (!user) {
          if (mounted) setLoading(false);
          return;
        }

        const { data: admin, error } = await supabase
          .from("users")
          .select("id, is_super_admin, status")
          .eq("id", user.id)
          .maybeSingle();

        if (error) throw error;

        const isActive =
          !admin?.status ||
          admin.status.toLowerCase() === "active";

        if (mounted) {
          setAllowed(
            admin?.is_super_admin === true && isActive
          );
          setLoading(false);
        }
      } catch (error) {
        console.error("Platform Admin verification:", error);

        if (mounted) {
          setAllowed(false);
          setLoading(false);
        }
      }
    }

    verifyAdmin();

    return () => {
      mounted = false;
    };
  }, []);

 if (loading) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-[#07110F]">
      <CustomLoader message="Verifying Platform Admin..." />
    </div>
  );
}

  if (!allowed) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

import { useMemo } from "react";

import { useApp } from "../contexts/appContext";
import { useAuthStore } from "../lib/authStore";

import OwnerManagerStudents from "../components/students/OwnerManagerStudents";
import RegistrarStudents from "../components/students/RegistrarStudents";
import CashierStudents from "../components/students/CashierStudents";
import TeacherStudents from "../components/students/TeacherStudents";

export default function StudentsPage() {
  const { darkMode } = useApp();
  const { profile } = useAuthStore();

  /*
   * ============================================================
   * ROLE
   * ============================================================
   *
   * DB structure:
   *
   * users.role_id -> roles.id
   *
   * roles:
   * - name
   * - role
   *
   * Depending on authStore/profile query, role may arrive as:
   *
   * profile.role
   * profile.role_name
   * profile.roleName
   * profile.roles.name
   * profile.roles.role
   *
   */

  const profileData = profile as unknown as Record<string, any> | null;
  const rawRole =
    profileData?.role ??
    profileData?.role_name ??
    profileData?.roleName ??
    profileData?.roles?.name ??
    profileData?.roles?.role ??
    "";

  /*
   * ============================================================
   * NORMALIZE ROLE
   * ============================================================
   *
   * Examples:
   *
   * Owner          -> owner
   * OWNER          -> owner
   * School Owner   -> school_owner
   * school-owner   -> school_owner
   * Manager        -> manager
   * School Manager -> school_manager
   * Registrar      -> registrar
   * Cashier        -> cashier
   * Teacher        -> teacher
   */

  const role = useMemo(() => {
    let normalized = String(rawRole)
      .trim()
      .toLowerCase()
      .replace(/[_-]+/g, " ")
      .replace(/\s+/g, " ");

    /*
     * Existing typo support:
     *
     * school owwner -> school owner
     */
    normalized = normalized.replace(
      /\bschool\s+owwner\b/g,
      "school owner"
    );

    /*
     * Convert spaces to underscore.
     */
    normalized = normalized.replace(/\s+/g, "_");

    return normalized;
  }, [rawRole]);

  /*
   * ============================================================
   * ROLE CONFIGURATION
   * ============================================================
   *
   * Student page has 5 main roles:
   *
   * 1. Owner
   * 2. Manager
   * 3. Registrar
   * 4. Cashier
   * 5. Teacher
   *
   */

  const roleConfig = useMemo(() => {
    switch (role) {
      /*
       * ========================================================
       * OWNER
       * ========================================================
       */

      case "owner":
      case "school_owner":
        return {
          allowed: true,
          roleLabel: "School Owner",
          component: <OwnerManagerStudents />,
        };

      /*
       * ========================================================
       * MANAGER
       * ========================================================
       */

      case "manager":
      case "school_manager":
      case "branch_manager":
        return {
          allowed: true,
          roleLabel: "Manager",
          component: <OwnerManagerStudents />,
        };

      /*
       * ========================================================
       * REGISTRAR
       * ========================================================
       */

      case "registrar":
        return {
          allowed: true,
          roleLabel: "Registrar",
          component: <RegistrarStudents />,
        };

      /*
       * ========================================================
       * CASHIER
       * ========================================================
       */

      case "cashier":
        return {
          allowed: true,
          roleLabel: "Cashier",
          component: <CashierStudents />,
        };

      /*
       * ========================================================
       * TEACHER
       * ========================================================
       */

      case "teacher":
        return {
          allowed: true,
          roleLabel: "Teacher",
          component: <TeacherStudents />,
        };

      /*
       * ========================================================
       * UNKNOWN ROLE
       * ========================================================
       */

      default:
        return {
          allowed: false,
          roleLabel: "",
          component: null,
        };
    }
  }, [role]);

  /*
   * ============================================================
   * ACCESS DENIED
   * ============================================================
   */

  const renderAccessDenied = () => {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4 sm:px-6">
        <div
          className={`
            w-full
            max-w-lg
            rounded-3xl
            border
            p-6
            sm:p-8
            text-center
            shadow-2xl
            backdrop-blur-xl
            transition-colors
            duration-300

            ${
              darkMode
                ? "border-slate-700 bg-[#111827]/90 text-white"
                : "border-slate-200 bg-white/95 text-slate-900"
            }
          `}
        >
          {/* ==================================================
              ICON
          ================================================== */}

          <div
            className={`
              mx-auto
              mb-5
              flex
              h-16
              w-16
              items-center
              justify-center
              rounded-2xl

              ${
                darkMode
                  ? "bg-rose-500/10"
                  : "bg-rose-50"
              }
            `}
          >
            <span className="text-3xl font-black text-rose-500">
              !
            </span>
          </div>

          {/* ==================================================
              TITLE
          ================================================== */}

          <h2 className="text-2xl font-black tracking-tight">
            Access Denied
          </h2>

          {/* ==================================================
              DESCRIPTION
          ================================================== */}

          <p
            className={`
              mx-auto
              mt-3
              max-w-md
              text-sm
              leading-6

              ${
                darkMode
                  ? "text-slate-400"
                  : "text-slate-500"
              }
            `}
          >
            Your account does not have permission to
            access student management.
          </p>

          {/* ==================================================
              ROLE INFORMATION
          ================================================== */}

          <div
            className={`
              mt-6
              rounded-2xl
              border
              p-5
              text-left

              ${
                darkMode
                  ? "border-slate-700 bg-slate-900/80"
                  : "border-slate-200 bg-slate-50"
              }
            `}
          >
            <div className="space-y-3 text-sm">
              {/* ROLE */}

              <div className="flex items-start justify-between gap-4">
                <span
                  className={
                    darkMode
                      ? "text-slate-400"
                      : "text-slate-500"
                  }
                >
                  Detected Role
                </span>

                <span className="max-w-[220px] break-words text-right font-bold">
                  {role || "Undefined"}
                </span>
              </div>

              {/* SCHOOL */}

              <div className="flex items-start justify-between gap-4">
                <span
                  className={
                    darkMode
                      ? "text-slate-400"
                      : "text-slate-500"
                  }
                >
                  School
                </span>

                <span className="max-w-[220px] break-all text-right font-medium">
                  {profile?.school_id || "Undefined"}
                </span>
              </div>

              {/* BRANCH */}

              <div className="flex items-start justify-between gap-4">
                <span
                  className={
                    darkMode
                      ? "text-slate-400"
                      : "text-slate-500"
                  }
                >
                  Branch
                </span>

                <span className="max-w-[220px] break-all text-right font-medium">
                  {profile?.school_branch_id ||
                    "All branches"}
                </span>
              </div>
            </div>
          </div>

          {/* ==================================================
              HELP MESSAGE
          ================================================== */}

          <div
            className={`
              mt-5
              rounded-xl
              border
              px-4
              py-3
              text-xs
              leading-5

              ${
                darkMode
                  ? "border-blue-500/20 bg-blue-500/10 text-blue-300"
                  : "border-blue-100 bg-blue-50 text-blue-700"
              }
            `}
          >
            Please contact your school administrator if
            you believe this access is incorrect.
          </div>
        </div>
      </div>
    );
  };

  /*
   * ============================================================
   * DEBUG
   * ============================================================
   *
   * Remove these logs later in production.
   */

  console.log(
    "========== STUDENTS ACCESS DEBUG =========="
  );

  console.log("PROFILE:", profile);
  console.log("RAW ROLE:", rawRole);
  console.log("NORMALIZED ROLE:", role);
  console.log(
    "ROLE ALLOWED:",
    roleConfig.allowed
  );
  console.log(
    "ROLE LABEL:",
    roleConfig.roleLabel
  );

  console.log(
    "SCHOOL ID:",
    profile?.school_id
  );

  console.log(
    "SCHOOL BRANCH ID:",
    profile?.school_branch_id
  );

  console.log(
    "============================================"
  );

  /*
   * ============================================================
   * PAGE
   * ============================================================
   */

  return (
    <div
      className={`
        relative
        min-h-screen
        overflow-x-hidden
        transition-colors
        duration-300

        ${
          darkMode
            ? "bg-[#0B1120] text-[#F8FAFC]"
            : "bg-[#F8FAFC] text-[#0F172A]"
        }
      `}
    >
      {/* ======================================================
          GLOBAL BACKGROUND
      ====================================================== */}

      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        {/* ====================================================
            DARK MODE GLOWS
        ==================================================== */}

        {darkMode && (
          <>
            {/* Bottom Blue Glow */}

            <div
              className="
                absolute
                rounded-full
                blur-[24px]
                animate-pulse
              "
              style={{
                bottom: "-720px",
                left: "-150px",
                width: "750px",
                height: "750px",

                background:
                  "radial-gradient(circle at 50% 50%, rgba(191,219,254,1) 0%, rgba(59,130,246,.95) 25%, rgba(29,78,216,.5) 50%, rgba(11,17,32,0) 75%)",

                boxShadow:
                  "inset -15px 15px 50px rgba(255,255,255,.8), 0 0 80px rgba(59,130,246,.6)",
              }}
            />

            {/* Right Blue / Purple Glow */}

            <div
              className="
                absolute
                top-[20%]
                right-[-100px]
                h-[400px]
                w-[400px]
                rounded-full
                blur-[40px]
                opacity-40
              "
              style={{
                background:
                  "radial-gradient(circle, rgba(59,130,246,.8) 0%, rgba(139,92,246,.2) 60%, transparent 100%)",

                boxShadow:
                  "0 0 100px rgba(59,130,246,.4)",
              }}
            />
          </>
        )}

        {/* ====================================================
            LIGHT MODE GLOWS
        ==================================================== */}

        {!darkMode && (
          <>
            <div
              className="
                absolute
                top-[15%]
                -left-[100px]
                h-[260px]
                w-[260px]
                rounded-full
                bg-[#DBEAFE]
                opacity-80
                blur-[4px]
                shadow-[0_0_30px_rgba(59,130,246,0.2)]
              "
            />

            <div
              className="
                absolute
                top-[18%]
                -right-[80px]
                h-[220px]
                w-[220px]
                rounded-full
                bg-[#DBEAFE]
                opacity-80
                blur-[4px]
                shadow-[0_0_30px_rgba(59,130,246,0.2)]
              "
            />
          </>
        )}

        {/* ====================================================
            RADIAL BLUE GLOW
        ==================================================== */}

        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(
              ellipse 900px 300px at 10% 85%,
              rgba(59,130,246,${
                darkMode ? "0.22" : "0.08"
              }),
              transparent
            )`,
          }}
        />

        {/* ====================================================
            DOT PATTERN
        ==================================================== */}

        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(
              ${
                darkMode
                  ? "rgba(255,255,255,.07)"
                  : "rgba(15,23,42,.035)"
              } 1.4px,
              transparent 1.4px
            )`,

            backgroundSize: "28px 28px",
          }}
        />

        {/* ====================================================
            BLUE WAVES
        ==================================================== */}

        <svg
          className="h-full w-full"
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          fill="none"
        >
          <defs>
            <linearGradient
              id="studentsWaveGradient"
              x1="0%"
              y1="100%"
              x2="100%"
              y2="0%"
            >
              <stop
                offset="0%"
                stopColor="#3B82F6"
                stopOpacity="0.2"
              />

              <stop
                offset="35%"
                stopColor="#60A5FA"
                stopOpacity="1"
              />

              <stop
                offset="70%"
                stopColor="#3B82F6"
                stopOpacity="0.8"
              />

              <stop
                offset="100%"
                stopColor="#1D4ED8"
                stopOpacity="0.2"
              />
            </linearGradient>

            <filter
              id="studentsGlow"
              x="-20%"
              y="-20%"
              width="140%"
              height="140%"
            >
              <feGaussianBlur
                stdDeviation={
                  darkMode ? "6" : "2"
                }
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
            filter="url(#studentsGlow)"
            style={{
              stroke:
                "url(#studentsWaveGradient)",

              strokeWidth: darkMode
                ? "2px"
                : "1.2px",

              fill: "none",

              opacity: darkMode
                ? 0.95
                : 0.65,
            }}
          >
            <path d="M-50 820 C300 820,550 880,850 840 C1150 800,1350 550,1500 380" />

            <path
              d="M-50 805 C300 805,550 870,850 825 C1150 780,1350 535,1500 365"
              opacity="0.7"
            />

            <path
              d="M-50 790 C300 790,550 860,850 810 C1150 760,1350 520,1500 350"
              opacity="0.4"
            />
          </g>
        </svg>
      </div>

      {/* ======================================================
          CONTENT
      ====================================================== */}

      <div className="relative z-10">
        {roleConfig.allowed
          ? roleConfig.component
          : renderAccessDenied()}
      </div>
    </div>
  );
}
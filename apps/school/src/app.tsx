
import React, { useEffect, useState } from "react";
import {
  Routes,
  Navigate,
  Route,
  useNavigate,
} from "react-router-dom";

import { useAuthStore } from "./lib/authStore";
import ProtectedRoute from "./permissions/ProtectedRoute";
import { PERMISSIONS } from "./permissions/permissions";
import Support from "./pages/Support";
import LiveChat from "./pages/LiveChatPage";

import RootLayout from "./layouts/RootLayout";
import Login from "./pages/login";
import SchoolDashboard from "./pages/dashboard";

import Students from "./pages/students";
import Admissions from "./pages/Admissions";
import { Teachers } from "./pages/Teachers";
import { Classes } from "./pages/Classes";
import { Courses } from "./pages/Courses";
import { Attendance } from "./pages/Attendance";
import { Exams } from "./pages/Exams";
import ExamResults from "./pages/ExamResults";
import { ExpensePage } from "./pages/ExpensePage";
import { FeesPayments } from "./pages/FeesPayments";
import { Calendar } from "./pages/Calendar";
import { Schedule } from "./pages/Schedule";
import Branches from "./pages/Branches";
import Parents from "./pages/Parents";
import Subscription from "./pages/SubscriptionPage";
import Settings from "./pages/Settings";
import RolesPermissions from "./pages/Roles";
import AiInsight from "./pages/AIInsights";
import AuditLogs from "./pages/AuditLogs";

import Staffs from "./pages/Staffs";
import Notifications from "./pages/Notifications";
import Unauthorized from "./pages/Unauthorized";

import { initializeOfflineSync } from "./offline";
import { FinancialReports } from "./pages/FinancialReports";
import { ChangePassword } from "./pages/ChangePassword";
import Reports from "./pages/reports";

import { CustomLoader } from "./components/common/CustomLoader";
import { useApp } from "./contexts/appContext";

export default function App() {
  const {
    session,
    loading,
    initialize,
    signOut,
  } = useAuthStore();

  const { darkMode, language } = useApp();
  const navigate = useNavigate();

  const [logoutTransition, setLogoutTransition] = useState(false);
  const [minLoadingPassed, setMinLoadingPassed] = useState(false);

  /* =====================================================
     MINIMUM LOADER TIMER
  ===================================================== */
  useEffect(() => {
    const timer = setTimeout(() => {
      setMinLoadingPassed(true);
    }, 4000);

    return () => clearTimeout(timer);
  }, []);

  /* =====================================================
     OFFLINE SYNC & AUTH INITIALIZATION
  ===================================================== */
  useEffect(() => {
    initializeOfflineSync();
    initialize();
  }, [initialize]);

  /* =====================================================
     LOGOUT WITH ORIGINAL LOGIN PAGE ANIMATION
  ===================================================== */
  const handleAppLogout = async () => {
    if (logoutTransition) return;

    setLogoutTransition(true);

    await new Promise((resolve) => setTimeout(resolve, 2400));

    try {
      await signOut();
      navigate("/login", { replace: true });
    } finally {
      setLogoutTransition(false);
    }
  };

  /* =====================================================
     LOADING TRANSLATIONS
  ===================================================== */
  const getLoadingMessage = () => {
    switch (language) {
      case "so":
        return "Fadlan sug, nidaamka MaamulX ayaa soo raraya xogta...";
      case "am":
        return "እባክዎን ይጠብቁ፣ የMaamulX ስርዓት መረጃዎችን በማምጣት ላይ ነው...";
      case "en":
      default:
        return "Loading MaamulX Systems...";
    }
  };

  /* =====================================================
     AUTH LOADING WITH CUSTOM LOADER
  ===================================================== */
  if (loading || !minLoadingPassed) {
    return (
      <div className="fixed inset-0 z-[9999] flex items-center justify-center font-sans overflow-hidden">
        <div
          className={`absolute inset-0 backdrop-blur-md transition-opacity duration-500 ${
            darkMode
              ? "bg-[#0B1120]/80"
              : "bg-white/70"
          }`}
        />

        <div className="relative z-10 flex flex-col items-center justify-center p-6 text-center animate-fadeIn">
          <CustomLoader message={getLoadingMessage()} />
        </div>
      </div>
    );
  }

  return (
    <>
      <Routes>
        {/* =================================================
            PUBLIC ROUTES
        ================================================= */}

        <Route
          path="/login"
          element={
            session ? (
              <Navigate to="/" replace />
            ) : (
              <Login />
            )
          }
        />

        {/* =================================================
            AUTHENTICATED ROUTES
        ================================================= */}

        {session ? (
          <React.Fragment>

            {/* PASSWORD CHANGE - STANDALONE */}
            <Route
              path="/change-password"
              element={<ChangePassword />}
            />

            {/* =================================================
                MAIN APPLICATION LAYOUT
            ================================================= */}

            <Route
              element={
                <RootLayout onLogout={handleAppLogout} />
              }
            >

              {/* SUBSCRIPTION - ALWAYS ACCESSIBLE */}
              <Route
                path="/subscription"
                element={<Subscription />}
              />

             {/* SUPPORT CENTER */}
<Route
  path="/support"
  element={<Support />}
/>
              {/* LIVE CHAT */}
<Route
  path="/live-chat"
  element={<LiveChat />}
/>
              {/* DASHBOARD */}
              <Route
                path="/"
                element={
                  <ProtectedRoute
                    permission={PERMISSIONS.DASHBOARD_VIEW}
                  >
                    <SchoolDashboard />
                  </ProtectedRoute>
                }
              />

              {/* =================================================
                  ACADEMIC
              ================================================= */}

              <Route
                path="/students"
                element={
                  <ProtectedRoute
                    permission={PERMISSIONS.STUDENTS_VIEW}
                  >
                    <Students />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/admissions"
                element={
                  <ProtectedRoute
                    permission={PERMISSIONS.STUDENTS_VIEW}
                  >
                    <Admissions />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/teachers"
                element={
                  <ProtectedRoute
                    permission={PERMISSIONS.TEACHERS_VIEW}
                  >
                    <Teachers />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/classes"
                element={
                  <ProtectedRoute
                    permission={PERMISSIONS.CLASSES_VIEW}
                  >
                    <Classes />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/courses"
                element={
                  <ProtectedRoute
                    permission={PERMISSIONS.SUBJECTS_VIEW}
                  >
                    <Courses />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/attendance"
                element={
                  <ProtectedRoute
                    permission={PERMISSIONS.ATTENDANCE_VIEW}
                  >
                    <Attendance />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/exams"
                element={
                  <ProtectedRoute
                    permission={PERMISSIONS.EXAMS_VIEW}
                  >
                    <Exams />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/exam-results"
                element={
                  <ProtectedRoute
                    permission={PERMISSIONS.EXAMS_VIEW}
                  >
                    <ExamResults />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/calendar"
                element={
                  <ProtectedRoute
                    permission={PERMISSIONS.CALENDAR_VIEW}
                  >
                    <Calendar />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/schedule"
                element={
                  <ProtectedRoute
                    permission={PERMISSIONS.TIMETABLE_VIEW}
                  >
                    <Schedule />
                  </ProtectedRoute>
                }
              />

              {/* =================================================
                  PEOPLE
              ================================================= */}

              <Route
                path="/parents"
                element={
                  <ProtectedRoute
                    permission={PERMISSIONS.PARENTS_VIEW}
                  >
                    <Parents />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/staffs"
                element={
                  <ProtectedRoute
                    permission={PERMISSIONS.STAFF_VIEW}
                  >
                    <Staffs />
                  </ProtectedRoute>
                }
              />

              {/* =================================================
                  REPORTS
              ================================================= */}

              <Route
                path="/reports"
                element={
                  <ProtectedRoute
                    permission={PERMISSIONS.DASHBOARD_VIEW}
                  >
                    <Reports />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/Audit-Logs"
                element={
                  <ProtectedRoute
                    permission={PERMISSIONS.DASHBOARD_VIEW}
                  >
                    <AuditLogs />
                  </ProtectedRoute>
                }
              />

              {/* =================================================
                  FINANCE
              ================================================= */}

              <Route
                path="/fees"
                element={
                  <ProtectedRoute
                    permission={PERMISSIONS.FEES_VIEW}
                  >
                    <FeesPayments />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/expenses"
                element={
                  <ProtectedRoute
                    permission={PERMISSIONS.FEES_VIEW}
                  >
                    <ExpensePage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/Financial"
                element={
                  <ProtectedRoute
                    permission={PERMISSIONS.FEES_VIEW}
                  >
                    <FinancialReports />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/ai-insights"
                element={
                  <ProtectedRoute
                    permission={PERMISSIONS.DASHBOARD_VIEW}
                  >
                    <AiInsight />
                  </ProtectedRoute>
                }
              />

              {/* =================================================
                  SCHOOL
              ================================================= */}

              <Route
                path="/branches"
                element={
                  <ProtectedRoute
                    permission={PERMISSIONS.BRANCHES_VIEW}
                  >
                    <Branches />
                  </ProtectedRoute>
                }
              />

              {/* =================================================
                  COMMUNICATION
              ================================================= */}

              <Route
                path="/notifications"
                element={
                  <ProtectedRoute
                    permission={PERMISSIONS.NOTIFICATIONS_VIEW}
                  >
                    <Notifications />
                  </ProtectedRoute>
                }
              />

              {/* =================================================
                  SETTINGS
              ================================================= */}

              <Route
                path="/settings"
                element={
                  <ProtectedRoute
                    permission={PERMISSIONS.SETTINGS_VIEW}
                  >
                    <Settings />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/roles"
                element={
                  <ProtectedRoute
                    permission={PERMISSIONS.SETTINGS_VIEW}
                  >
                    <RolesPermissions />
                  </ProtectedRoute>
                }
              />

              {/* UNAUTHORIZED */}
              <Route
                path="/unauthorized"
                element={<Unauthorized />}
              />

              {/* FALLBACK */}
              <Route
                path="*"
                element={<Navigate to="/" replace />}
              />

            </Route>
          </React.Fragment>
        ) : (
          <Route
            path="*"
            element={<Navigate to="/login" replace />}
          />
        )}
      </Routes>

      {/* ORIGINAL LOGIN PAGE DURING LOGOUT */}
      {logoutTransition && (
        <div className="fixed inset-0 z-[999999]">
          <Login logoutTransition={true} />
        </div>
      )}
    </>
  );
}

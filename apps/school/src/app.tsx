
import React, { lazy, Suspense, useEffect, useState } from "react";
import {
  Routes,
  Navigate,
  Route,
  useNavigate,
} from "react-router-dom";

import { useAuthStore } from "./lib/authStore";
import ProtectedRoute from "./permissions/ProtectedRoute";
import { PERMISSIONS } from "./permissions/permissions";
import RootLayout from "./layouts/RootLayout";
import Login from "./pages/login";
const StudentVerification = lazy(() => import("./pages/StudentVerification"));

// Load feature pages only when their route is opened. This keeps the login
// and initial application bundle significantly smaller on slower networks.
const Support = lazy(() => import("./pages/Support"));
const LiveChat = lazy(() => import("./pages/LiveChatPage"));
const ChangePassword = lazy(() => import("./pages/ChangePassword").then((m) => ({ default: m.ChangePassword })));
const SchoolDashboard = lazy(() => import("./pages/dashboard"));
const Students = lazy(() => import("./pages/students"));
const Admissions = lazy(() => import("./pages/Admissions"));
const Teachers = lazy(() => import("./pages/Teachers").then((m) => ({ default: m.Teachers })));
const Classes = lazy(() => import("./pages/Classes").then((m) => ({ default: m.Classes })));
const Courses = lazy(() => import("./pages/Courses").then((m) => ({ default: m.Courses })));
const Attendance = lazy(() => import("./pages/Attendance").then((m) => ({ default: m.Attendance })));
const Exams = lazy(() => import("./pages/Exams").then((m) => ({ default: m.Exams })));
const ExamResults = lazy(() => import("./pages/ExamResults"));
const ExpensePage = lazy(() => import("./pages/ExpensePage").then((m) => ({ default: m.ExpensePage })));
const FeesPayments = lazy(() => import("./pages/FeesPayments").then((m) => ({ default: m.FeesPayments })));
const Calendar = lazy(() => import("./pages/Calendar").then((m) => ({ default: m.Calendar })));
const Schedule = lazy(() => import("./pages/Schedule").then((m) => ({ default: m.Schedule })));
const Branches = lazy(() => import("./pages/Branches"));
const Parents = lazy(() => import("./pages/Parents"));
const Subscription = lazy(() => import("./pages/SubscriptionPage"));
const Settings = lazy(() => import("./pages/Settings"));
const RolesPermissions = lazy(() => import("./pages/Roles"));
const AiInsight = lazy(() => import("./pages/AIInsights"));
const AuditLogs = lazy(() => import("./pages/AuditLogs"));
const Staffs = lazy(() => import("./pages/Staffs"));
const Notifications = lazy(() => import("./pages/Notifications"));
const Unauthorized = lazy(() => import("./pages/Unauthorized"));
const FinancialReports = lazy(() => import("./pages/FinancialReports").then((m) => ({ default: m.FinancialReports })));
const Reports = lazy(() => import("./pages/Reports"));

import { initializeOfflineSync } from "./offline";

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
      <Suspense
        fallback={
          <div className="fixed inset-0 z-[9999] flex items-center justify-center">
            <CustomLoader message={getLoadingMessage()} />
          </div>
        }
      >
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

        {/* PUBLIC STUDENT ID VERIFICATION — no login required */}
        <Route
          path="/verify/student/:token"
          element={<StudentVerification />}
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
      </Suspense>

      {/* ORIGINAL LOGIN PAGE DURING LOGOUT */}
      {logoutTransition && (
        <div className="fixed inset-0 z-[999999]">
          <Login logoutTransition={true} />
        </div>
      )}
    </>
  );
}

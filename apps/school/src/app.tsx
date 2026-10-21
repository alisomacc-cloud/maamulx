import React, { useEffect, useState } from "react";
import {
  Routes,
  Navigate,
  Route,
} from "react-router-dom";

import { useAuthStore } from "./lib/authStore";
import ProtectedRoute from "./permissions/ProtectedRoute";
import { PERMISSIONS } from "./permissions/permissions";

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
import { FeesPayments } from "./pages/FeesPayments";
import { Calendar } from "./pages/Calendar";
import { Schedule } from "./pages/Schedule";
import Branches from "./pages/Branches";
import Parents  from "./pages/Parents";
import  Settings  from "./pages/Settings";
import RolesPermissions from "./pages/Roles";

import Staffs from "./pages/Staffs";
import Notifications from "./pages/Notifications";
import TeacherExams from "./pages/TeacherExams";
import Unauthorized from "./pages/Unauthorized";
import { initializeOfflineSync } from "./offline";
import { FinancialReports } from "./pages/FinancialReports";
import { ChangePassword } from "./pages/ChangePassword";

// LOCKSCREEN IMPORT
import { LockScreen } from "./components/LockScreen";

// CUSTOM LOADER IMPORT
import { CustomLoader } from "./components/common/customLoader";

// APP CONTEXT IMPORT
import { useApp } from "./contexts/appContext";

export default function App() {
  const {
    session,
    loading,
    initialize,
  } = useAuthStore();

  // Ka soo saar AppContext-ka Theme-ka iyo Luqadda (So, Eng, Am)
  const { darkMode, language } = useApp();

  // State si loader-ku u joogo 4 ilbiriqsi (3-5 sec)
  const [minLoadingPassed, setMinLoadingPassed] = useState(false);

  /* =====================================================
     MINIMUM LOADER TIMER (4 SECONDS)
  ===================================================== */
  useEffect(() => {
    const timer = setTimeout(() => {
      setMinLoadingPassed(true);
    }, 4000); // 4000ms = 4 Seconds

    return () => clearTimeout(timer);
  }, []);

  /* =====================================================
     OFFLINE SYNC & AUTH INITIALIZATION
  ===================================================== */
  useEffect(() => {
    initializeOfflineSync();
    initialize(); // AuthStore initialize (listeners-ku gudaha store-ka ayay ku jiraan)
  }, [initialize]);

  /* =====================================================
     TRANSLATIONS FOR LOADING (SOMALI, ENGLISH, AMHARIC)
  ===================================================== */
  const getLoadingMessage = () => {
    switch (language) {
      case "so":
        return "Fadlan sug, nidaamka MaamulX ayaa soo raranya data-da...";
      case "am":
        return "እባክዎን ይተግሱ፣ የMaamulX ስርዓት መረጃዎችን በማምጣት ላይ ነው...";
      case "en":
      default:
        return "Loading MaamulX Systems...";
    }
  };

  /* =====================================================
     AUTH LOADING WITH CUSTOM LOADER (FULLSCREEN GLASS)
  ===================================================== */
  if (loading || !minLoadingPassed) {
    return (
      <div className="fixed inset-0 z-[9999] flex items-center justify-center font-sans overflow-hidden">
        {/* Glass Overlay */}
        <div 
          className={`absolute inset-0 backdrop-blur-md transition-opacity duration-500 ${
            darkMode 
              ? "bg-[#0B1120]/80"
              : "bg-white/70"
          }`}
        />

        {/* Content Container */}
        <div className="relative z-10 flex flex-col items-center justify-center p-6 text-center animate-fadeIn">
          <CustomLoader message={getLoadingMessage()} />
        </div>
      </div>
    );
  }

  return (
    <Routes>
      {/* PUBLIC ROUTE */}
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

      {/* PROTECTED ROUTES */}
      {session ? (
        <React.Fragment>
          {/* STANDALONE ROUTE FOR PASSWORD CHANGE */}
          <Route
            path="/change-password"
            element={<ChangePassword />}
          />

          {/* MAIN DASHBOARD LAYOUT ROUTES */}
          <Route element={<RootLayout />}>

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

            {/* ACADEMIC */}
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

            {/* PEOPLE */}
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

            {/* FINANCE */}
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
              path="/Financial"
              element={
                <ProtectedRoute
                  permission={PERMISSIONS.FEES_VIEW}
                >
                  <FinancialReports />
                </ProtectedRoute>
              }
            />

            {/* SCHOOL */}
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

            {/* COMMUNICATION */}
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

            {/* SETTINGS */}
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

            {/* ROLES */}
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

            {/* TEACHER */}
            <Route
              path="/teacher-exams"
              element={
                <ProtectedRoute
                  permission={PERMISSIONS.EXAMS_VIEW}
                >
                  <TeacherExams />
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
  );
}
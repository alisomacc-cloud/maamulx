import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  GraduationCap,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";

const schoolFeatures = [
  "Student management",
  "Attendance tracking",
  "Academic management",
  "Fee management",
];

export default function Register() {
  return (
    <main className="min-h-screen overflow-hidden bg-slate-50">
  {/* =====================================================
      BACKGROUND
  ====================================================== */}

  <div className="pointer-events-none fixed inset-0 overflow-hidden">
    {/* Blue glow */}
    <div className="absolute -left-40 -top-40 h-96 w-96 rounded-full bg-blue-200/30 blur-3xl" />

    {/* Indigo glow */}
    <div className="absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-indigo-200/30 blur-3xl" />

    {/* Subtle grid */}
    <div
      className="absolute inset-0 opacity-[0.35]"
      style={{
        backgroundImage:
          "radial-gradient(rgba(59,130,246,0.18) 1px, transparent 1px)",
        backgroundSize: "28px 28px",
      }}
    />
  </div>

  {/* =====================================================
      BACK BUTTON
  ====================================================== */}

  <Link
    to="/"
    className="group fixed left-5 top-5 z-50 inline-flex items-center gap-2 rounded-2xl border border-white/70 bg-white/80 px-4 py-2.5 text-sm font-bold text-slate-700 shadow-lg shadow-slate-900/5 backdrop-blur-xl transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-100 hover:bg-white hover:text-maamulx-blue hover:shadow-xl hover:shadow-blue-900/10 sm:left-8 sm:top-8"
  >
    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 transition-all duration-200 group-hover:bg-blue-50">
      <ArrowLeft
        size={17}
        className="transition-transform duration-200 group-hover:-translate-x-0.5"
      />
    </span>
   <span>Back</span>
  </Link>

      {/* =====================================================
          PAGE
      ====================================================== */}

      <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl items-center justify-center px-6 py-16 lg:px-8">
        <div className="w-full max-w-5xl">

          {/* =================================================
              HEADER
          ================================================== */}

          <div className="mb-12 text-center">
            {/* Logo */}

            <Link
              to="/"
              className="inline-flex items-center gap-1 text-2xl font-black tracking-tight text-slate-950 transition-opacity hover:opacity-80"
            >
              Maamul
              <span className="text-maamulx-orange">X</span>
            </Link>

            {/* Badge */}

            <div className="mx-auto mt-8 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/70 px-4 py-2 text-xs font-bold text-maamulx-blue shadow-sm backdrop-blur-xl">
              <Sparkles size={14} />

              Start your journey with MaamulX
            </div>

            {/* Heading */}

            <h1 className="mt-6 text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">
              Start managing smarter.
            </h1>

            <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
              Choose the platform you want to get started with and
              set up your workspace in minutes.
            </p>
          </div>

          {/* =================================================
              PLATFORM
          ================================================== */}

          <div className="mx-auto max-w-3xl">
            <motion.div
              initial={{
                opacity: 0,
                y: 20,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: 0.45,
              }}
              whileHover={{
                y: -4,
              }}
              className="relative overflow-hidden rounded-[2rem] border border-blue-100 bg-white/85 p-7 shadow-xl shadow-blue-900/5 backdrop-blur-xl sm:p-9"
            >
              {/* Card glow */}

              <div className="pointer-events-none absolute -right-24 -top-24 h-56 w-56 rounded-full bg-blue-200/30 blur-3xl" />

              <div className="relative">

                {/* =================================================
                    TOP
                ================================================== */}

                <div className="flex items-start justify-between gap-4">
                  {/* Icon */}

                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 shadow-sm">
                    <GraduationCap
                      size={30}
                      className="text-maamulx-blue"
                    />
                  </div>

                  {/* Status */}

                  <div className="rounded-full border border-blue-100 bg-blue-50/80 px-3 py-1.5 text-xs font-bold text-maamulx-blue">
                    Available now
                  </div>
                </div>

                {/* =================================================
                    TITLE
                ================================================== */}

                <h2 className="mt-7 text-3xl font-black tracking-tight text-slate-950">
                  School Management
                </h2>

                <p className="mt-3 max-w-2xl leading-7 text-slate-600">
                  Set up your school workspace and manage your
                  entire school from one modern platform.
                </p>

                {/* =================================================
                    FEATURES
                ================================================== */}

                <div className="mt-7 grid gap-3 sm:grid-cols-2">
                  {schoolFeatures.map((feature) => (
                    <div
                      key={feature}
                      className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/80 px-4 py-3"
                    >
                      <CheckCircle2
                        size={18}
                        className="shrink-0 text-maamulx-emerald"
                      />

                      <span className="text-sm font-semibold text-slate-700">
                        {feature}
                      </span>
                    </div>
                  ))}
                </div>

                {/* =================================================
                    CTA
                ================================================== */}

                <Link
                  to="/register/school"
                  className="group mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-maamulx-blue px-5 py-4 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-xl hover:shadow-blue-600/25"
                >
                  Start School Setup

                  <ArrowRight
                    size={18}
                    className="transition-transform duration-200 group-hover:translate-x-1"
                  />
                </Link>

                {/* Small text */}

                <p className="mt-4 text-center text-xs text-slate-400">
                  Create your school workspace and get started in
                  minutes.
                </p>
              </div>
            </motion.div>
          </div>

          {/* =================================================
              FOOTER
          ================================================== */}

          <div className="mt-10 text-center">
            <p className="text-xs text-slate-400">
              Already have an account?{" "}

              <Link
                to="/login"
                className="font-bold text-maamulx-blue transition-colors hover:text-blue-700"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
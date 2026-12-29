
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  GraduationCap,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  Zap,
  Users,
  ClipboardCheck,
  BookOpen,
  FileBarChart,
  CalendarDays,
  Wallet,
  Building2,
  ChartNoAxesCombined,
} from "lucide-react";
import { Link } from "react-router-dom";
import landingPageLogo from "../assets/landingpagelogo.png";

const SCHOOL_APP_URL =
  import.meta.env.VITE_SCHOOL_APP_URL || "http://localhost:5171";

const schoolFeatures = [
  {
    title: "Student Management",
    description: "Student registration, profiles and admissions.",
    icon: Users,
  },
  {
    title: "Attendance Tracking",
    description: "Monitor daily student attendance and records.",
    icon: ClipboardCheck,
  },
  {
    title: "Academic Management",
    description: "Organize classes, grades and subjects.",
    icon: BookOpen,
  },
  {
    title: "Exams & Results",
    description: "Manage examinations, marks and academic results.",
    icon: FileBarChart,
  },
  {
    title: "Smart Timetable",
    description: "Create and manage class schedules.",
    icon: CalendarDays,
  },
  {
    title: "Teachers & Staff",
    description: "Manage teachers, staff and responsibilities.",
    icon: Users,
  },
  {
    title: "Fees & Payments",
    description: "Track school fees, payments and balances.",
    icon: Wallet,
  },
  {
    title: "Branch Management",
    description: "Manage multiple school branches centrally.",
    icon: Building2,
  },
];

const benefits = [
  "Real-time school overview",
  "Organized academic records",
  "Centralized school management",
  "Detailed reports and insights",
];

export default function Register() {
  return (
    <main className="relative isolate min-h-screen overflow-x-hidden bg-[#F8FAFC]">

      {/* BACKGROUND */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-32 -top-32 h-80 w-80 rounded-full bg-sky-200/40 blur-[100px] sm:h-[450px] sm:w-[450px]" />
        <div className="absolute -bottom-40 -right-32 h-96 w-96 rounded-full bg-indigo-200/30 blur-[110px] sm:h-[550px] sm:w-[550px]" />

        <div
          className="absolute inset-0 opacity-[0.22]"
          style={{
            backgroundImage:
              "radial-gradient(rgba(14,165,233,0.2) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
      </div>

      {/* BACK BUTTON */}
      <Link
        to="/"
        className="group fixed left-3 top-3 z-50 inline-flex items-center gap-2 rounded-xl border border-white/80 bg-white/90 px-3 py-2 shadow-lg shadow-slate-900/5 backdrop-blur-xl transition-all hover:border-sky-200 hover:text-sky-600 sm:left-6 sm:top-6 sm:rounded-2xl sm:px-4 sm:py-2.5 lg:left-8 lg:top-8"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 transition-colors group-hover:bg-sky-50 sm:rounded-xl">
          <ArrowLeft size={17} />
        </span>
        <span className="text-xs font-bold sm:text-sm">Back</span>
      </Link>

      {/* MAIN CONTENT */}
      <div className="relative mx-auto min-h-screen w-full max-w-7xl px-4 pb-10 pt-24 sm:px-6 sm:pb-14 sm:pt-28 lg:flex lg:items-center lg:px-8 lg:py-16">

        <div className="mx-auto w-full max-w-5xl">

          {/* BRAND LOGO */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mb-8 flex justify-center sm:mb-10"
          >
            <Link
              to="/"
              className="group inline-flex items-center gap-2.5 rounded-2xl transition-opacity hover:opacity-80"
            >
              <img
                src={landingPageLogo}
                alt="MaamulX Logo"
                className="h-11 w-auto max-w-[125px] object-contain mix-blend-multiply sm:h-12 sm:max-w-[145px]"
              />

              <span className="text-[23px] font-extrabold tracking-[-0.04em] text-slate-950 sm:text-[25px]">
                Maamul
                <span className="font-black text-[#0EA5E9]">X</span>
              </span>
            </Link>
          </motion.div>

          {/* HERO HEADER */}
          <div className="mb-9 text-center sm:mb-12">

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-2 rounded-full border border-sky-100 bg-white/85 px-3.5 py-2 text-[10px] font-extrabold text-sky-700 shadow-sm backdrop-blur-xl sm:px-4 sm:text-xs"
            >
              <Sparkles size={14} className="text-sky-500" />
              School Management Software
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Now Available
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.05 }}
              className="mt-5 text-[30px] font-black leading-[1.15] tracking-[-0.045em] text-slate-950 sm:mt-6 sm:text-4xl md:text-5xl lg:text-[54px]"
            >
              Everything your school needs.
              <span className="mt-1 block bg-gradient-to-r from-sky-500 via-blue-600 to-indigo-600 bg-clip-text text-transparent">
                All in one platform.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.1 }}
              className="mx-auto mt-4 max-w-2xl px-2 text-sm leading-7 text-slate-500 sm:mt-5 sm:px-0 sm:text-base"
            >
              Simplify your school's daily operations with MaamulX.
              Manage students, teachers, academics, attendance,
              fees and multiple branches from one connected system.
            </motion.p>
          </div>

          {/* PRODUCT CARD */}
          <motion.section
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.12 }}
            className="relative overflow-hidden rounded-[26px] border border-sky-100/90 bg-white/95 p-5 shadow-[0_25px_80px_-30px_rgba(2,132,199,0.22)] backdrop-blur-2xl sm:rounded-[32px] sm:p-8 md:p-10"
          >

            {/* CARD GLOW */}
            <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-sky-100/80 blur-[80px]" />
            <div className="pointer-events-none absolute -bottom-28 -left-24 h-72 w-72 rounded-full bg-indigo-100/60 blur-[80px]" />

            <div className="relative">

              {/* PRODUCT TOP */}
              <div className="flex flex-wrap items-center justify-between gap-4">

                <div className="flex items-center gap-3">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-sky-100 bg-gradient-to-br from-sky-50 to-blue-100 shadow-sm sm:h-16 sm:w-16">
                    <GraduationCap
                      size={31}
                      strokeWidth={2}
                      className="text-sky-600"
                    />
                  </div>

                  <div>
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.13em] text-sky-600 sm:text-xs">
                      MaamulX Product
                    </p>
                    <h2 className="mt-1 text-lg font-black tracking-tight text-slate-950 sm:text-2xl">
                      School ERP
                    </h2>
                  </div>
                </div>

                <span className="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-[10px] font-extrabold text-emerald-700 sm:text-xs">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Available now
                </span>
              </div>

              <div className="mt-7">
                <h3 className="text-xl font-black tracking-tight text-slate-950 sm:text-2xl">
                  Powerful tools for modern schools
                </h3>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base sm:leading-7">
                  One centralized workspace to organize your school,
                  improve productivity and make better decisions.
                </p>
              </div>

              {/* FEATURES GRID */}
              <div className="mt-6 grid grid-cols-1 gap-3 sm:mt-8 sm:grid-cols-2 lg:grid-cols-4">
                {schoolFeatures.map((feature, index) => {
                  const Icon = feature.icon;

                  return (
                    <motion.div
                      key={feature.title}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.3,
                        delay: 0.18 + index * 0.05,
                      }}
                      className="group rounded-2xl border border-slate-100 bg-slate-50/80 p-4 transition-all duration-200 hover:-translate-y-1 hover:border-sky-100 hover:bg-sky-50/60 hover:shadow-md hover:shadow-sky-900/5"
                    >
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-100 bg-white text-sky-600 shadow-sm transition-colors group-hover:bg-sky-600 group-hover:text-white">
                        <Icon size={19} />
                      </div>

                      <h4 className="mt-3 text-sm font-extrabold text-slate-800">
                        {feature.title}
                      </h4>

                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        {feature.description}
                      </p>
                    </motion.div>
                  );
                })}
              </div>

              {/* BENEFITS */}
              <div className="mt-7 rounded-2xl border border-sky-100/80 bg-sky-50/50 p-4 sm:p-5">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 sm:text-sm">
                  Built for better school management
                </h4>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {benefits.map((benefit) => (
                    <div
                      key={benefit}
                      className="flex items-center gap-2.5"
                    >
                      <CheckCircle2
                        size={17}
                        className="shrink-0 text-emerald-600"
                      />
                      <span className="text-xs font-semibold text-slate-600 sm:text-sm">
                        {benefit}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* CTA */}
              <Link
                to="/register/school"
                className="group mt-7 flex min-h-[54px] w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-sky-500 via-blue-600 to-blue-700 px-4 py-4 text-center text-sm font-extrabold text-white shadow-lg shadow-blue-600/20 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-600/30 sm:mt-8 sm:min-h-[60px] sm:rounded-2xl sm:text-base"
              >
                Create Your School Workspace

                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/15 transition-transform group-hover:translate-x-1">
                  <ArrowRight size={17} />
                </span>
              </Link>

              {/* TRUST */}
              <div className="mt-5 flex flex-col items-center justify-center gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:gap-7">
                <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-500 sm:text-xs">
                  <ShieldCheck size={16} className="text-emerald-500" />
                  Secure school workspace
                </div>

                <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-500 sm:text-xs">
                  <Zap size={16} className="text-sky-500" />
                  Easy to get started
                </div>

                <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-500 sm:text-xs">
                  <ChartNoAxesCombined size={16} className="text-indigo-500" />
                  Better school insights
                </div>
              </div>
            </div>
          </motion.section>

          {/* FOOTER */}
          <footer className="mt-8 text-center sm:mt-10">
            <p className="text-xs font-medium text-slate-400 sm:text-sm">
              Already have an account?{" "}
              <a
                href={`${SCHOOL_APP_URL}/login`}
                className="font-extrabold text-sky-600 transition-colors hover:text-blue-700"
              >
                Sign in
              </a>
            </p>

            <p className="mt-4 text-[10px] font-medium tracking-wide text-slate-300 sm:text-xs">
              Smarter Management. Greater Growth.
            </p>

            <p className="mt-2 text-[10px] font-medium text-slate-300">
              © {new Date().getFullYear()} MaamulX. All rights reserved.
            </p>
          </footer>

        </div>
      </div>
    </main>
  );
}

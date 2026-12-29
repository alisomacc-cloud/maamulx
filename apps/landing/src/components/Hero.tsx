import { motion } from "framer-motion";
import {
  ArrowRight,
  Play,
  Users,
  GraduationCap,
  WalletCards,
  CheckCircle2,
  ShieldCheck,
  Globe2,
  Zap,
  TrendingUp,
} from "lucide-react";

import schoolDashboard from "../assets/school-dashboard.jpg";
import nowDashboard from "../assets/now.webp";

export default function Hero() {
  return (
    <section className="relative min-h-[calc(100vh-100px)] overflow-hidden bg-white">
      {/* =========================================================
          BACKGROUND
      ========================================================== */}

      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        {/* Main blue glow */}
        <div className="absolute right-[-10%] top-[5%] h-[650px] w-[650px] rounded-full bg-blue-100/60 blur-[120px]" />

        {/* Orange glow */}
        <div className="absolute bottom-[5%] left-[-10%] h-[350px] w-[350px] rounded-full bg-orange-100/40 blur-[100px]" />

        {/* Grid */}
        <div
          className="absolute inset-0 opacity-50"
          style={{
            backgroundImage: `
              linear-gradient(
                rgba(37,99,235,0.035) 1px,
                transparent 1px
              ),
              linear-gradient(
                90deg,
                rgba(37,99,235,0.035) 1px,
                transparent 1px
              )
            `,
            backgroundSize: "48px 48px",
          }}
        />

        {/* Bottom curved decoration */}
        <svg
          className="absolute bottom-0 left-0 w-[650px] opacity-50"
          viewBox="0 0 650 250"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M-50 210C110 80 250 80 410 170C500 220 570 225 700 120"
            stroke="#2563EB"
            strokeOpacity="0.12"
            strokeWidth="1.5"
          />

          <path
            d="M-50 230C110 100 250 100 410 190C500 240 570 245 700 140"
            stroke="#2563EB"
            strokeOpacity="0.08"
            strokeWidth="1.5"
          />

          <path
            d="M-50 250C110 120 250 120 410 210C500 260 570 265 700 160"
            stroke="#2563EB"
            strokeOpacity="0.06"
            strokeWidth="1.5"
          />
        </svg>
      </div>

      {/* =========================================================
          HERO CONTAINER
      ========================================================== */}

      <div className="mx-auto max-w-[1500px] px-6 pb-20 pt-16 sm:px-8 lg:px-12 lg:pb-28 lg:pt-20">
        <div className="grid items-center gap-14 lg:grid-cols-[0.82fr_1.18fr] lg:gap-8">
          {/* =====================================================
              LEFT CONTENT
          ====================================================== */}

          <div className="relative z-10 max-w-[600px]">
            {/* Badge */}

            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="mb-7 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/80 px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm backdrop-blur"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-50">
                <Zap
                  size={13}
                  className="fill-maamulx-blue text-maamulx-blue"
                />
              </span>

              All-in-One Management Platform
            </motion.div>

            {/* Heading */}

            <motion.h1
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="text-[52px] font-black leading-[0.98] tracking-[-0.045em] text-slate-950 sm:text-6xl lg:text-[70px] xl:text-[76px]"
            >
              Manage Smarter.
              <br />

              <span className="bg-gradient-to-r from-maamulx-blue via-blue-600 to-maamulx-blue bg-clip-text text-transparent">
                Grow Faster.
              </span>
            </motion.h1>

            {/* Description */}

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="mt-7 max-w-[520px] text-lg leading-8 text-slate-600 sm:text-xl"
            >
              MaamulX helps schools, restaurants and growing businesses
              streamline operations, save time, and make smarter decisions
              from one powerful platform.
            </motion.p>

            {/* Buttons */}

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="mt-9 flex flex-col gap-4 sm:flex-row"
            >
              <a
  href="/register"
  className="group inline-flex items-center justify-center gap-4 rounded-xl bg-maamulx-orange px-7 py-4 text-base font-bold text-white shadow-lg shadow-orange-500/20 transition-all duration-300 hover:-translate-y-1 hover:bg-orange-600 hover:shadow-xl hover:shadow-orange-500/25"
>
  Get Started Free

  <ArrowRight
    size={20}
    className="transition-transform duration-300 group-hover:translate-x-1"
  />
</a>

              <button className="group inline-flex items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white px-7 py-4 text-base font-bold text-slate-800 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-slate-400 hover:shadow-md">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 transition-colors group-hover:bg-blue-50">
                  <Play
                    size={13}
                    fill="currentColor"
                    className="text-slate-700 group-hover:text-maamulx-blue"
                  />
                </span>

                Watch Demo
              </button>
            </motion.div>

            {/* Trust features */}

            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.45 }}
              className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4"
            >
              <div className="flex items-center gap-2.5 text-sm font-medium text-slate-600">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50">
                  <Zap size={16} className="text-maamulx-blue" />
                </span>
                Easy to Use
              </div>

              <div className="flex items-center gap-2.5 text-sm font-medium text-slate-600">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50">
                  <ShieldCheck
                    size={16}
                    className="text-maamulx-orange"
                  />
                </span>
                Secure & Reliable
              </div>

              <div className="flex items-center gap-2.5 text-sm font-medium text-slate-600">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50">
                  <Globe2
                    size={16}
                    className="text-maamulx-emerald"
                  />
                </span>
                Works Everywhere
              </div>
            </motion.div>
          </div>

          {/* =====================================================
              RIGHT DASHBOARD
          ====================================================== */}

          <div className="relative z-10 min-w-0">
            {/* Dashboard glow */}

            <div className="pointer-events-none absolute left-1/2 top-1/2 h-[450px] w-[90%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-500/20 blur-[100px]" />

            {/* Dashboard + floating cards wrapper */}

            <div className="relative overflow-visible">
              {/* Dashboard */}

              <motion.div
                initial={{
                  opacity: 0,
                  x: 60,
                  y: 30,
                  rotate: 4,
                  scale: 0.94,
                }}
                animate={{
                  opacity: 1,
                  x: 0,
                  y: 0,
                  rotate: 2,
                  scale: 1,
                }}
                transition={{
                  duration: 1,
                  delay: 0.25,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={{
                  rotate: 1,
                  y: -5,
                }}
                className="relative z-10"
              >
                <div className="relative overflow-hidden rounded-[22px] border border-slate-200 bg-slate-950 p-2 shadow-[0_35px_90px_rgba(15,23,42,0.25)]">
                  {/* Browser top */}

                  <div className="flex h-9 items-center gap-2 px-3">
                    <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-green-400" />

                    <div className="mx-auto hidden h-5 w-56 rounded-md bg-white/5 sm:block" />
                  </div>

                  {/* Dashboard image */}

                  <div className="overflow-hidden rounded-[15px]">
                    <img
                      src={schoolDashboard}
                      alt="MaamulX School Management Dashboard"
                      className="block h-auto w-full"
                    />
                  </div>
                </div>
              </motion.div>

              {/* =================================================
                  FLOATING CARD 1 — STUDENTS
              ================================================== */}

              <motion.div
                initial={{ opacity: 0, x: -25, y: 20 }}
                animate={{ opacity: 1, x: 0, y: 0 }}
                transition={{ duration: 0.7, delay: 0.9 }}
                className="pointer-events-none absolute bottom-3 left-2 z-30 hidden w-[210px] rounded-2xl border border-white bg-white/95 p-4 shadow-2xl backdrop-blur-xl lg:block"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50">
                    <GraduationCap
                      size={21}
                      className="text-maamulx-blue"
                    />
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-500">
                      Students Enrolled
                    </p>

                    <div className="mt-0.5 flex items-center gap-2">
                      <p className="text-xl font-black text-slate-900">
                        2,540
                      </p>

                      <span className="text-xs font-bold text-maamulx-emerald">
                        +12%
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* =================================================
                  FLOATING CARD 2 — ATTENDANCE
              ================================================== */}

              <motion.div
                initial={{ opacity: 0, x: 25, y: 20 }}
                animate={{ opacity: 1, x: 0, y: 0 }}
                transition={{ duration: 0.7, delay: 1 }}
                className="pointer-events-none absolute right-2 top-10 z-30 hidden w-[210px] rounded-2xl border border-white bg-white/95 p-4 shadow-2xl backdrop-blur-xl lg:block"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
                    <CheckCircle2
                      size={21}
                      className="text-maamulx-emerald"
                    />
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-500">
                      Students Present
                    </p>

                    <div className="mt-0.5 flex items-center gap-2">
                      <p className="text-xl font-black text-slate-900">
                        2,408
                      </p>

                      <span className="text-xs font-bold text-maamulx-emerald">
                        94.8%
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* =================================================
                  FLOATING CARD 3 — FEES
              ================================================== */}

              <motion.div
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 1.1 }}
                className="pointer-events-none absolute bottom-[-38px] left-1/2 z-30 hidden w-[235px] -translate-x-1/2 rounded-2xl border border-white bg-white/95 p-4 shadow-2xl backdrop-blur-xl md:block"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50">
                    <WalletCards
                      size={21}
                      className="text-maamulx-orange"
                    />
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-500">
                      Fees Collected
                    </p>

                    <div className="mt-0.5 flex items-center gap-2">
                      <p className="text-lg font-black text-slate-900">
                        ETB 128,750
                      </p>

                      <span className="flex items-center gap-0.5 text-xs font-bold text-maamulx-emerald">
                        <TrendingUp size={12} />
                        20%
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>

        {/* =======================================================
            MOBILE TRUST
        ======================================================== */}

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.7, delay: 0.8 }}
          className="mt-20 flex items-center justify-center gap-2 text-center text-sm text-slate-500 lg:hidden"
        >
          <CheckCircle2
            size={16}
            className="text-maamulx-emerald"
          />

          No credit card required

          <span>•</span>

          Free setup
        </motion.div>
      </div>
    </section>
  );
}
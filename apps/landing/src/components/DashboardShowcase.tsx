import { motion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
  Users,
  WifiOff,
} from "lucide-react";

import schoolDashboard from "../assets/school-dashboard.png";

const SCHOOL_APP_URL =
  import.meta.env.VITE_SCHOOL_APP_URL || "http://localhost:5171";

const benefits = [
  {
    icon: Users,
    title: "Manage your students",
    text: "Keep student profiles, classes, guardians, and roles organized in one place.",
  },
  {
    icon: ClipboardCheck,
    title: "Track attendance & fees",
    text: "Monitor daily attendance, fee payments, and offline sync with clarity.",
  },
  {
    icon: BarChart3,
    title: "Understand performance",
    text: "Turn academic, financial, and AI insights into faster decisions.",
  },
];

export default function DashboardShowcase() {
  return (
    <section
      id="dashboard"
      style={{
        fontFamily: "'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif",
      }}
      className="relative overflow-x-clip bg-slate-950 py-24 sm:py-32 lg:py-36"
    >
      {/* Background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-0 h-[520px] w-[920px] -translate-x-1/2 rounded-full bg-blue-600/15 blur-[130px]" />

        <div className="absolute bottom-0 right-0 h-[360px] w-[360px] rounded-full bg-orange-500/10 blur-[115px]" />

        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
      </div>

      <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
        {/* Top heading */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="mx-auto max-w-3xl text-center"
        >
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-500/10 px-4 py-2 text-sm font-semibold text-blue-300">
            <GraduationCap size={16} />
            <span>One powerful school dashboard</span>
          </div>

          <h2 className="text-4xl font-black tracking-tight text-white sm:text-5xl">
            See your entire school
            <span className="block bg-gradient-to-r from-blue-400 via-sky-300 to-orange-400 bg-clip-text text-transparent">
              at a glance.
            </span>
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-slate-400">
            Everything school owners, managers, and staff need to understand
            academics, fees, expenses, and AI insights — without jumping between
            different systems.
          </p>
        </motion.div>

        {/* Dashboard Mockup */}
        <motion.div
          initial={{
            opacity: 0,
            y: 50,
            scale: 0.96,
          }}
          whileInView={{
            opacity: 1,
            y: 0,
            scale: 1,
          }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{
            duration: 0.9,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="relative mx-auto mt-16 max-w-6xl"
        >
          {/* Glow */}
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-[450px] w-[85%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-600/20 blur-[110px]" />

          {/* Browser Frame */}
          <div className="relative rounded-[24px] border border-white/10 bg-slate-900/95 p-2 shadow-[0_40px_120px_rgba(0,0,0,0.55)]">
            {/* Browser bar */}
            <div className="flex h-10 items-center justify-between gap-2 px-4">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
              </div>

              <div className="flex h-6 w-[52%] max-w-sm items-center justify-center rounded-md border border-white/[0.06] bg-white/[0.04] px-3">
                <span className="truncate text-[10px] font-medium text-slate-400">
                  app.maamulx.com/school
                </span>
              </div>

              <div className="hidden items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300 sm:inline-flex">
                <WifiOff size={11} />
                <span>Sync Ready</span>
              </div>
            </div>

            {/* Screenshot */}
            <div className="overflow-hidden rounded-[17px] border border-white/10 bg-white">
              <img
                src={schoolDashboard}
                alt="MaamulX School Management Dashboard"
                className="block h-auto w-full object-cover"
              />
            </div>
          </div>

          {/* Floating analytics card */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="absolute -bottom-8 -left-4 hidden w-60 rounded-2xl border border-white/10 bg-slate-900/95 p-4 shadow-2xl backdrop-blur-xl lg:block xl:-left-12"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400">
                Attendance Rate
              </span>

              <div className="rounded-lg bg-emerald-500/10 p-2">
                <CheckCircle2 size={16} className="text-emerald-400" />
              </div>
            </div>

            <div className="mt-3 flex items-end gap-2">
              <span className="text-2xl font-black text-white">94.8%</span>

              <span className="mb-1 text-xs font-bold text-emerald-400">
                +4.2%
              </span>
            </div>

            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-[94.8%] rounded-full bg-emerald-400" />
            </div>
          </motion.div>

          {/* Floating students card */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.65 }}
            className="absolute -right-4 top-16 hidden w-60 rounded-2xl border border-white/10 bg-slate-900/95 p-4 shadow-2xl backdrop-blur-xl lg:block xl:-right-12"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10">
                <Users size={18} className="text-blue-400" />
              </div>

              <div>
                <p className="text-xs text-slate-400">Total Students</p>
                <p className="text-xl font-black text-white">2,540</p>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between text-xs font-semibold text-blue-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                Active this term
              </span>
              <span className="text-[11px] text-slate-400">Multi-Branch</span>
            </div>
          </motion.div>
        </motion.div>

        {/* Benefits */}
        <div className="mt-24 grid gap-6 md:grid-cols-3">
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon;

            return (
              <motion.div
                key={benefit.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.5,
                  delay: index * 0.1,
                }}
                className="group rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition-colors hover:border-blue-400/25 hover:bg-white/[0.05]"
              >
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] transition-colors group-hover:border-blue-400/30 group-hover:bg-blue-500/10">
                  <Icon size={21} className="text-blue-400" />
                </div>

                <h3 className="text-lg font-bold text-white">
                  {benefit.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-400">
                  {benefit.text}
                </p>
              </motion.div>
            );
          })}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-14 flex flex-wrap items-center justify-center gap-3.5"
        >
          <a
            href="#features"
            className="group inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-slate-950 shadow-lg transition-all hover:-translate-y-0.5 hover:bg-blue-50"
          >
            <span>Explore MaamulX School</span>
            <ArrowRight
              size={17}
              className="transition-transform group-hover:translate-x-1"
            />
          </a>

          <a
            href={`${SCHOOL_APP_URL}/register`}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-6 py-3.5 text-sm font-bold text-white transition-colors hover:bg-white/[0.08]"
          >
            <span>Start Free</span>
          </a>
        </motion.div>
      </div>
    </section>
  );
}
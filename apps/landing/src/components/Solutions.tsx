import { motion } from "framer-motion";
import {
  GraduationCap,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Rocket,
  Users,
} from "lucide-react";

const SCHOOL_APP_URL =
  import.meta.env.VITE_SCHOOL_APP_URL || "http://localhost:5171";

export const SCHOOL_ROLES = [
  "School Owners",
  "Managers",
  "Teachers",
  "Cashier",
  "Student",
  "Parent",
] as const;

export const CORE_CAPABILITIES = [
  "AI Insights & Analytics",
  "Fee Payments & Billing",
  "Expenses & Financial Reports",
  "Academic & Exam Reports",
  "Offline Usage & Auto-Sync",
  "Multi-Language & Branches",
] as const;

const solution = {
  name: "MaamulX School",
  description:
    "A complete school management platform for students, teachers, attendance, exams, fee payments, expenses, financial reports, AI insights, offline usage, and multi-language support.",
};

export default function Solutions() {
  return (
    <section
      id="solutions"
      style={{
        fontFamily: "'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif",
      }}
      className="relative w-full overflow-hidden bg-white py-24 sm:py-32"
    >
      {/* Background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-0 h-[520px] w-full max-w-[1100px] -translate-x-1/2 rounded-full bg-blue-50/60 blur-3xl" />

        <div
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              "linear-gradient(rgba(37,99,235,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(37,99,235,0.035) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
      </div>

      <div className="relative mx-auto w-full max-w-7xl px-6 sm:px-8 lg:px-12">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="mx-auto max-w-3xl text-center"
        >
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-600">
            <Sparkles size={15} />
            Powerful Solutions. One Platform.
          </div>

          <h2 className="text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">
            Simplify the way you
            <span className="block bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-500 bg-clip-text text-transparent">
              manage your school.
            </span>
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-slate-600">
            MaamulX brings fee payments, expenses, financial reports, AI
            insights, offline access, and multi-language support into one
            modern platform.
          </p>
        </motion.div>

        {/* Main Solution Card - Full Container Width */}
        <div className="mt-16 w-full">
          <motion.div
            initial={{ opacity: 0, y: 35 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            whileHover={{ y: -5 }}
            className="
              group relative w-full overflow-hidden
              rounded-[2rem]
              border border-blue-200/90
              bg-white
              p-7
              shadow-xl shadow-blue-500/10
              transition-all duration-300
              sm:p-10 lg:p-12
            "
          >
            {/* Background glow */}
            <div className="pointer-events-none absolute -right-32 -top-32 h-80 w-80 rounded-full bg-blue-500/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-32 -left-32 h-80 w-80 rounded-full bg-indigo-500/5 blur-3xl" />

            <div className="relative grid gap-10 lg:grid-cols-[1fr_1.35fr] lg:items-center lg:gap-12">
              {/* Left */}
              <div>
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-500/20">
                  <GraduationCap size={31} strokeWidth={1.8} />
                </div>

                <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-emerald-600">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Available Now
                </div>

                <h3 className="mt-4 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
                  Maamul<span className="text-blue-600">X</span> School
                </h3>

                <p className="mt-4 max-w-xl text-base leading-7 text-slate-600">
                  {solution.description}
                </p>

                {/* Roles */}
                <div className="mt-6">
                  <div className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">
                    <Users size={13} className="text-blue-600" />
                    <span>Built For Every Role</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {SCHOOL_ROLES.map((role) => (
                      <span
                        key={role}
                        className="rounded-full border border-slate-200/80 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700"
                      >
                        {role}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Buttons */}
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <a
                    href="#features"
                    className="
                      group/btn
                      inline-flex
                      items-center
                      justify-center
                      gap-2
                      rounded-xl
                      bg-blue-600
                      px-6
                      py-3.5
                      text-sm
                      font-bold
                      text-white
                      shadow-lg
                      shadow-blue-500/20
                      transition-all
                      hover:bg-blue-700
                      hover:shadow-blue-500/30
                    "
                  >
                    Explore Features
                    <ArrowRight
                      size={17}
                      className="transition-transform group-hover/btn:translate-x-1"
                    />
                  </a>

                  <a
                    href={`${SCHOOL_APP_URL}/register`}
                    className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-bold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-950"
                  >
                    Start Free
                  </a>
                </div>
              </div>

              {/* Right - Core Capabilities */}
              <div className="rounded-2xl border border-slate-100 bg-slate-50/75 p-6 sm:p-8">
                <div className="mb-5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                      <CheckCircle2 size={17} />
                    </div>

                    <span className="text-sm font-bold text-slate-800">
                      Everything in one place
                    </span>
                  </div>

                  <span className="rounded-full bg-white px-3 py-1 text-[11px] font-bold text-blue-600 ring-1 ring-blue-100">
                    Cloud + Offline
                  </span>
                </div>

                <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
                  {CORE_CAPABILITIES.map((capability, index) => (
                    <motion.div
                      key={capability}
                      initial={{ opacity: 0, x: 10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{
                        duration: 0.4,
                        delay: 0.1 + index * 0.06,
                      }}
                      className="
                        flex
                        items-center
                        gap-3
                        rounded-xl
                        border
                        border-white
                        bg-white
                        px-4
                        py-3.5
                        shadow-sm
                        transition-colors
                        hover:border-blue-100
                      "
                    >
                      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-50">
                        <CheckCircle2 size={14} className="text-blue-600" />
                      </div>

                      <span className="text-sm font-semibold text-slate-700">
                        {capability}
                      </span>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Future / Innovation Message - Full Container Width */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.25 }}
          className="mt-10 w-full"
        >
          <div
            className="
              relative w-full overflow-hidden
              rounded-2xl
              border border-slate-200
              bg-gradient-to-r from-slate-50 via-white to-blue-50/50
              px-6 py-6
              sm:px-8
            "
          >
            <div className="pointer-events-none absolute -right-16 top-1/2 h-32 w-32 -translate-y-1/2 rounded-full bg-blue-500/10 blur-3xl" />

            <div className="relative flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md shadow-blue-500/20">
                <Rocket size={20} />
              </div>

              <div className="flex-1">
                <h4 className="text-sm font-extrabold text-slate-900">
                  We are building what comes next.
                </h4>

                <p className="mt-1 text-sm leading-6 text-slate-500">
                  MaamulX is continuously evolving with new solutions,
                  powerful features and smarter ways to simplify everyday
                  operations.
                </p>
              </div>

              <div className="shrink-0 rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-[11px] font-bold text-blue-600">
                More to come
              </div>
            </div>
          </div>
        </motion.div>

        {/* Bottom Trust Message */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.35 }}
          className="mt-8 text-center"
        >
          <p className="text-sm text-slate-400">
            One platform.
            <span className="mx-1 font-semibold text-slate-600">
              More possibilities.
            </span>
            One growing ecosystem.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
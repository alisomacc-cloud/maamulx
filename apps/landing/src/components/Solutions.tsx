import { motion } from "framer-motion";
import {
  GraduationCap,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Rocket,
} from "lucide-react";

const solution = {
  name: "MaamulX School",
  description:
    "A complete school management platform for students, teachers, attendance, exams, fees, branches and academic performance.",
  icon: GraduationCap,
  features: [
    "Students & Teachers",
    "Attendance & Exams",
    "Fees & Payments",
    "Reports & Analytics",
    "Multi-Branch Management",
    "Cloud Access",
  ],
};

export default function Solutions() {
  return (
    <section
      id="solutions"
      className="relative overflow-hidden bg-white py-24 sm:py-32"
    >
      {/* Background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-0 h-[520px] w-[850px] -translate-x-1/2 rounded-full bg-blue-50/60 blur-3xl" />

        <div
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              "linear-gradient(rgba(37,99,235,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(37,99,235,0.035) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
      </div>

      <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="mx-auto max-w-3xl text-center"
        >
          {/* Badge */}
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-600">
            <Sparkles size={15} />
            Powerful Solutions. One Platform.
          </div>

          {/* Title */}
          <h2 className="text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">
            Simplify the way you
            <span className="block bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-500 bg-clip-text text-transparent">
              manage your school.
            </span>
          </h2>

          {/* Description */}
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-slate-600">
            MaamulX brings the essential tools your school needs into one
            secure, modern and connected platform.
          </p>
        </motion.div>

        {/* Main Solution */}
        <div className="mx-auto mt-16 max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 35 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            whileHover={{ y: -6 }}
            className="
              group relative overflow-hidden
              rounded-[2rem]
              border border-blue-200
              bg-white
              p-7
              shadow-xl shadow-blue-500/10
              transition-all duration-300
              sm:p-10
            "
          >
            {/* Background glow */}
            <div className="pointer-events-none absolute -right-32 -top-32 h-72 w-72 rounded-full bg-blue-500/10 blur-3xl" />

            <div className="pointer-events-none absolute -bottom-32 -left-32 h-72 w-72 rounded-full bg-indigo-500/5 blur-3xl" />

            <div className="relative grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-center">
              {/* Left */}
              <div>
                {/* Icon */}
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-500/20">
                  <GraduationCap size={31} strokeWidth={1.8} />
                </div>

                {/* Live badge */}
                <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-emerald-600">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Available Now
                </div>

                {/* Title */}
                <h3 className="mt-4 text-3xl font-black tracking-tight text-slate-950">
                  {solution.name}
                </h3>

                {/* Description */}
                <p className="mt-4 max-w-lg text-base leading-7 text-slate-600">
                  {solution.description}
                </p>

                {/* Button */}
                <div className="mt-7">
                  <button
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
                    Explore School
                    <ArrowRight
                      size={17}
                      className="transition-transform group-hover/btn:translate-x-1"
                    />
                  </button>
                </div>
              </div>

              {/* Right - Features */}
              <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-6 sm:p-7">
                <div className="mb-5 flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                    <CheckCircle2 size={17} />
                  </div>

                  <span className="text-sm font-bold text-slate-800">
                    Everything in one place
                  </span>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {solution.features.map((feature, index) => (
                    <motion.div
                      key={feature}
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
                        py-3
                        shadow-sm
                      "
                    >
                      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-50">
                        <CheckCircle2
                          size={14}
                          className="text-blue-600"
                        />
                      </div>

                      <span className="text-sm font-semibold text-slate-600">
                        {feature}
                      </span>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Future / Innovation Message */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.25 }}
          className="mx-auto mt-10 max-w-4xl"
        >
          <div
            className="
              relative overflow-hidden
              rounded-2xl
              border border-slate-200
              bg-gradient-to-r from-slate-50 via-white to-blue-50/50
              px-6 py-6
              sm:px-8
            "
          >
            {/* Decorative glow */}
            <div className="pointer-events-none absolute -right-16 top-1/2 h-32 w-32 -translate-y-1/2 rounded-full bg-blue-500/10 blur-3xl" />

            <div className="relative flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
              {/* Icon */}
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md shadow-blue-500/20">
                <Rocket size={20} />
              </div>

              {/* Text */}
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

              {/* Status */}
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
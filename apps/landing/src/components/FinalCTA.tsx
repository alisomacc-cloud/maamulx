import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
} from "lucide-react";

export default function FinalCTA() {
  return (
    <section className="relative overflow-hidden bg-white py-28 sm:py-32">
      {/* Background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-1/2 h-[500px] w-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-100/60 blur-[120px]" />

        <div className="absolute -left-20 bottom-0 h-72 w-72 rounded-full bg-emerald-100/40 blur-3xl" />

        <div className="absolute -right-20 top-0 h-72 w-72 rounded-full bg-orange-100/40 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-5xl px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="relative overflow-hidden rounded-[32px] border border-blue-100 bg-slate-950 px-7 py-14 text-center shadow-2xl shadow-blue-900/10 sm:px-12 sm:py-16"
        >
          {/* Card decoration */}
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute left-1/2 top-0 h-72 w-[600px] -translate-x-1/2 rounded-full bg-blue-600/20 blur-[100px]" />

            <div className="absolute -bottom-20 -left-20 h-56 w-56 rounded-full bg-emerald-500/10 blur-3xl" />

            <div className="absolute -right-20 top-10 h-56 w-56 rounded-full bg-orange-500/10 blur-3xl" />

            <div
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg,rgba(255,255,255,0.05) 1px, transparent 1px)",
                backgroundSize: "48px 48px",
              }}
            />
          </div>

          <div className="relative">
            {/* Badge */}
            <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-sm font-bold text-emerald-300">
              <Sparkles size={15} />
              2 Months Free
            </div>

            {/* Heading */}
            <h2 className="mx-auto mt-7 max-w-3xl text-4xl font-black leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              Ready to manage your school
              <span className="block bg-gradient-to-r from-blue-400 via-indigo-400 to-orange-400 bg-clip-text text-transparent">
                smarter?
              </span>
            </h2>

            {/* Description */}
            <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-slate-400 sm:text-lg sm:leading-8">
              Join MaamulX and bring your school's daily operations,
              students and data together in one powerful platform.
            </p>

            {/* Buttons */}
            <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <button className="group flex w-full items-center justify-center gap-3 rounded-xl bg-white px-7 py-4 font-bold text-slate-950 shadow-xl transition-all hover:-translate-y-1 hover:bg-blue-50 sm:w-auto">
                Start for Free

                <ArrowRight
                  size={19}
                  className="transition-transform group-hover:translate-x-1"
                />
              </button>

              <button className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-7 py-4 font-bold text-white backdrop-blur-sm transition-all hover:bg-white/10 sm:w-auto">
                Talk to us
              </button>
            </div>

            {/* Trust */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs font-medium text-slate-500">
              <span className="flex items-center gap-2">
                <CheckCircle2
                  size={15}
                  className="text-emerald-400"
                />
                2 months free
              </span>

              <span className="flex items-center gap-2">
                <CheckCircle2
                  size={15}
                  className="text-emerald-400"
                />
                No credit card required
              </span>

              <span className="flex items-center gap-2">
                <ShieldCheck
                  size={15}
                  className="text-blue-400"
                />
                Secure platform
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
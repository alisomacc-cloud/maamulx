import { motion } from "framer-motion";
import {
  ArrowRight,
  Building2,
  Hotel,
  ShoppingBag,
  Sparkles,
} from "lucide-react";

const products = [
  {
    icon: Building2,
    title: "MaamulX Business",
    label: "Coming Soon",
    description:
      "A smarter MaamulX experience is coming for growing businesses.",
    accent: "blue",
    badge: "In development",
  },
  {
    icon: Hotel,
    title: "MaamulX Hospitality",
    label: "Coming Soon",
    description:
      "MaamulX is expanding into the hospitality industry.",
    accent: "orange",
    badge: "Coming soon",
  },
  {
    icon: ShoppingBag,
    title: "MaamulX Commerce",
    label: "Coming Soon",
    description:
      "A new way to manage and grow your commerce business is on the way.",
    accent: "emerald",
    badge: "Coming soon",
  },
];

const styles = {
  blue: {
    icon: "bg-blue-50 text-blue-600",
    glow: "bg-blue-500/10",
    badge: "border-blue-100 bg-blue-50 text-blue-600",
    gradient: "from-blue-500/10",
  },
  orange: {
    icon: "bg-orange-50 text-orange-500",
    glow: "bg-orange-500/10",
    badge: "border-orange-100 bg-orange-50 text-orange-600",
    gradient: "from-orange-500/10",
  },
  emerald: {
    icon: "bg-emerald-50 text-emerald-600",
    glow: "bg-emerald-500/10",
    badge: "border-emerald-100 bg-emerald-50 text-emerald-600",
    gradient: "from-emerald-500/10",
  },
};

export default function ComingSoon() {
  return (
    <section
      id="coming-soon"
      className="relative overflow-hidden bg-white py-28 sm:py-32"
    >
      {/* Background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-0 h-[450px] w-[800px] -translate-x-1/2 rounded-full bg-slate-100/80 blur-3xl" />

        <div
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              "linear-gradient(rgba(37,99,235,0.03) 1px, transparent 1px), linear-gradient(90deg,rgba(37,99,235,0.03) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
      </div>

      <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="mx-auto max-w-3xl text-center"
        >
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-600">
            <Sparkles size={15} />
            More coming to MaamulX
          </div>

          <h2 className="text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">
            We are just
            <span className="block bg-gradient-to-r from-blue-600 via-indigo-600 to-orange-500 bg-clip-text text-transparent">
              getting started.
            </span>
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-slate-600">
            MaamulX is growing beyond schools. New experiences are being
            built for businesses and organizations across different
            industries.
          </p>
        </motion.div>

        {/* Cards */}
        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {products.map((product, index) => {
            const Icon = product.icon;
            const color =
              styles[product.accent as keyof typeof styles];

            return (
              <motion.div
                key={product.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.6,
                  delay: index * 0.12,
                }}
                whileHover={{ y: -5 }}
                className="group relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-7 shadow-sm transition-shadow duration-300 hover:shadow-xl hover:shadow-slate-900/5"
              >
                {/* Soft glow */}
                <div
                  className={`pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full ${color.glow} blur-3xl opacity-0 transition-opacity duration-500 group-hover:opacity-100`}
                />

                <div className="relative">
                  {/* Top */}
                  <div className="flex items-start justify-between">
                    <div
                      className={`flex h-14 w-14 items-center justify-center rounded-2xl ${color.icon}`}
                    >
                      <Icon size={25} strokeWidth={2} />
                    </div>

                    <span
                      className={`rounded-full border px-3 py-1.5 text-[11px] font-bold ${color.badge}`}
                    >
                      {product.label}
                    </span>
                  </div>

                  {/* Content */}
                  <div className="mt-8">
                    <h3 className="text-xl font-extrabold text-slate-950">
                      {product.title}
                    </h3>

                    <p className="mt-3 min-h-[72px] text-sm leading-7 text-slate-600">
                      {product.description}
                    </p>
                  </div>

                  {/* Passive bottom */}
                  <div className="mt-7 flex items-center justify-between border-t border-slate-100 pt-5">
                    <span className="text-xs font-semibold text-slate-400">
                      {product.badge}
                    </span>

                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400">
                      Stay tuned
                      <ArrowRight size={14} />
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Bottom message */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="mt-14 text-center"
        >
          <p className="text-sm text-slate-500">
            More industries. One growing platform.
          </p>

          <div className="mt-4 flex items-center justify-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
            <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          </div>
        </motion.div>
      </div>
    </section>
  );
}

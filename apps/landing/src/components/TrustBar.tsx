import { motion } from "framer-motion";
import {
  GraduationCap,
  Cloud,
  Database,
  Building2,
  ShieldCheck,
  BarChart3,
} from "lucide-react";

const solutions = [
  {
    icon: GraduationCap,
    title: "School ERP",
    description: "Manage your entire school from one powerful platform.",
  },
  {
    icon: Cloud,
    title: "Cloud Access",
    description: "Access your school system anytime, anywhere.",
  },
  {
    icon: Database,
    title: "Centralized Data",
    description: "Keep students, teachers, fees and records in one place.",
  },
  {
    icon: Building2,
    title: "Multi-Branch",
    description: "Manage multiple branches from a single dashboard.",
  },
  {
    icon: ShieldCheck,
    title: "Secure & Reliable",
    description: "Protect your school's important data and operations.",
  },
  {
    icon: BarChart3,
    title: "Reports & Analytics",
    description: "Turn school data into clear and useful insights.",
  },
];

export default function TrustBar() {
  return (
    <section className="relative bg-white px-6 py-10 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="
            relative overflow-hidden
            rounded-2xl
            border border-slate-200
            bg-white
            px-6 py-8
            shadow-sm
            sm:px-8
          "
        >
          {/* Subtle background decoration */}
          <div className="pointer-events-none absolute -right-20 -top-20 h-40 w-40 rounded-full bg-blue-50 blur-3xl" />

          <div className="pointer-events-none absolute -bottom-20 -left-20 h-40 w-40 rounded-full bg-sky-50 blur-3xl" />

          {/* Heading */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="relative mb-8 text-center"
          >
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />

              <span className="text-[11px] font-bold tracking-wider text-blue-600">
                THE MAAMULX SOLUTION
              </span>
            </div>

            <h3 className="text-lg font-bold tracking-tight text-slate-800 sm:text-xl">
              Everything Your School Needs, In One Platform
            </h3>

            <p className="mx-auto mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Replace scattered data, manual processes and disconnected tools
              with one secure cloud platform built to simplify school
              management.
            </p>
          </motion.div>

          {/* Solutions */}
          <div className="relative grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {solutions.map((item, index) => {
              const Icon = item.icon;

              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.45,
                    delay: index * 0.07,
                  }}
                  whileHover={{ y: -3 }}
                  className="
                    group
                    flex
                    min-h-[150px]
                    flex-col
                    items-center
                    justify-center
                    rounded-xl
                    border border-transparent
                    px-3
                    py-5
                    text-center
                    transition-all
                    duration-300
                    hover:border-blue-100
                    hover:bg-slate-50
                  "
                >
                  {/* Icon */}
                  <div
                    className="
                      flex h-11 w-11
                      items-center justify-center
                      rounded-xl
                      bg-slate-50
                      ring-1 ring-slate-100
                      transition-all duration-300
                      group-hover:bg-blue-50
                      group-hover:ring-blue-100
                    "
                  >
                    <Icon
                      size={21}
                      strokeWidth={1.8}
                      className="
                        text-slate-500
                        transition-colors duration-300
                        group-hover:text-blue-600
                      "
                    />
                  </div>

                  {/* Title */}
                  <h4 className="mt-3 text-xs font-bold text-slate-700">
                    {item.title}
                  </h4>

                  {/* Description */}
                  <p className="mt-1.5 text-[11px] leading-4 text-slate-400">
                    {item.description}
                  </p>
                </motion.div>
              );
            })}
          </div>

          {/* Bottom message */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="
              relative mt-7
              flex flex-col
              items-center
              justify-center
              gap-2
              border-t border-slate-100
              pt-6
              text-center
              sm:flex-row
            "
          >
            <div className="flex items-center gap-2">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-50">
                <ShieldCheck
                  size={14}
                  className="text-emerald-600"
                />
              </div>

              <span className="text-xs font-semibold text-slate-600">
                One platform. One source of truth.
              </span>
            </div>

            <span className="hidden text-slate-300 sm:block">•</span>

            <span className="text-xs text-slate-400">
              Built to simplify modern school management.
            </span>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
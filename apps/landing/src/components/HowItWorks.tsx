import { motion } from "framer-motion";
import {
  UserPlus,
  Settings2,
  Rocket,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

const steps = [
  {
    number: "01",
    icon: UserPlus,
    title: "Create your account",
    description:
      "Sign up for MaamulX in minutes. No complicated setup and no technical experience required.",
    points: [
      "Quick registration",
      "Secure account",
      "No credit card required",
    ],
    color: "blue",
  },
  {
    number: "02",
    icon: Settings2,
    title: "Set up your school",
    description:
      "Add your school, classes, subjects, teachers and students and get your workspace ready.",
    points: [
      "Add school information",
      "Set up classes & subjects",
      "Invite your team",
    ],
    color: "orange",
  },
  {
    number: "03",
    icon: Rocket,
    title: "Start managing",
    description:
      "Everything is ready. Manage attendance, exams, fees, students and reports from one place.",
    points: [
      "Track daily operations",
      "Monitor performance",
      "Make smarter decisions",
    ],
    color: "emerald",
  },
];

const colorStyles = {
  blue: {
    icon: "bg-blue-600 text-white",
    number: "text-blue-600",
    line: "bg-blue-200",
    check: "text-blue-600",
    glow: "bg-blue-500/10",
  },
  orange: {
    icon: "bg-orange-500 text-white",
    number: "text-orange-500",
    line: "bg-orange-200",
    check: "text-orange-500",
    glow: "bg-orange-500/10",
  },
  emerald: {
    icon: "bg-emerald-500 text-white",
    number: "text-emerald-500",
    line: "bg-emerald-200",
    check: "text-emerald-500",
    glow: "bg-emerald-500/10",
  },
};

export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="relative overflow-hidden bg-slate-50 py-28 sm:py-32"
    >
      {/* Background decoration */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-0 h-[400px] w-[700px] -translate-x-1/2 rounded-full bg-blue-100/50 blur-3xl" />

        <div
          className="absolute inset-0 opacity-30"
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
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7 }}
          className="mx-auto max-w-3xl text-center"
        >
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2 text-sm font-semibold text-blue-600 shadow-sm">
            <Rocket size={15} />
            Simple from day one
          </div>

          <h2 className="text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">
            Get started with
            <span className="block bg-gradient-to-r from-blue-600 via-indigo-600 to-orange-500 bg-clip-text text-transparent">
              MaamulX in 3 simple steps.
            </span>
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-slate-600">
            You don't need technical knowledge to get started. Create your
            account, set up your school and start managing everything in one
            place.
          </p>
        </motion.div>

        {/* Steps */}
        <div className="relative mt-20">
          {/* Connecting line - desktop */}
          <div className="pointer-events-none absolute left-[16.66%] right-[16.66%] top-[38px] hidden h-px bg-slate-200 lg:block">
            <motion.div
              initial={{ width: 0 }}
              whileInView={{ width: "100%" }}
              viewport={{ once: true }}
              transition={{ duration: 1.3, delay: 0.4 }}
              className="h-full bg-gradient-to-r from-blue-300 via-orange-300 to-emerald-300"
            />
          </div>

          <div className="grid gap-10 lg:grid-cols-3 lg:gap-8">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const styles =
                colorStyles[step.color as keyof typeof colorStyles];

              return (
                <motion.div
                  key={step.number}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.6,
                    delay: index * 0.15,
                  }}
                  className="relative text-center"
                >
                  {/* Step icon */}
                  <div className="relative mx-auto w-fit">
                    <div
                      className={`absolute inset-[-12px] rounded-full ${styles.glow} blur-xl`}
                    />

                    <motion.div
                      whileHover={{ y: -4, scale: 1.05 }}
                      transition={{ duration: 0.2 }}
                      className={`relative flex h-[76px] w-[76px] items-center justify-center rounded-[24px] ${styles.icon} shadow-xl`}
                    >
                      <Icon size={29} strokeWidth={2} />
                    </motion.div>

                    {/* Number */}
                    <span
                      className={`absolute -right-4 -top-3 flex h-8 min-w-8 items-center justify-center rounded-full border-4 border-slate-50 bg-white px-1 text-[10px] font-black ${styles.number} shadow-sm`}
                    >
                      {step.number}
                    </span>
                  </div>

                  {/* Content */}
                  <div className="mx-auto mt-8 max-w-sm">
                    <h3 className="text-xl font-extrabold text-slate-950">
                      {step.title}
                    </h3>

                    <p className="mt-3 text-sm leading-7 text-slate-600">
                      {step.description}
                    </p>

                    {/* Points */}
                    <div className="mt-6 space-y-2.5">
                      {step.points.map((point) => (
                        <div
                          key={point}
                          className="flex items-center justify-center gap-2 text-sm font-medium text-slate-600"
                        >
                          <CheckCircle2
                            size={15}
                            className={styles.check}
                          />
                          {point}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Mobile connector */}
                  {index < steps.length - 1 && (
                    <div className="mx-auto mt-10 h-10 w-px bg-gradient-to-b from-slate-200 to-transparent lg:hidden" />
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mx-auto mt-20 flex max-w-3xl flex-col items-center justify-between gap-6 rounded-3xl border border-blue-100 bg-white p-7 shadow-sm sm:flex-row sm:p-8"
        >
          <div className="text-center sm:text-left">
            <p className="text-lg font-extrabold text-slate-950">
              Your school is ready for a smarter way to work.
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Start your MaamulX journey today.
            </p>
          </div>

          <button className="group flex shrink-0 items-center gap-2 rounded-xl bg-maamulx-blue px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-500/20 transition-all hover:-translate-y-0.5 hover:bg-blue-700">
            Get Started Free

            <ArrowRight
              size={17}
              className="transition-transform group-hover:translate-x-1"
            />
          </button>
        </motion.div>
      </div>
    </section>
  );
}
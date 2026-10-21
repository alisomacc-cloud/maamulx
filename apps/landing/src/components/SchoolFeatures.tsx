import { motion } from "framer-motion";
import {
  Users,
  ClipboardCheck,
  GraduationCap,
  WalletCards,
  BarChart3,
  MessageCircle,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

const features = [
  {
    icon: Users,
    title: "Student Management",
    description:
      "Manage students, guardians, classes and academic information from one organized platform.",
    color: "blue",
    items: [
      "Student profiles",
      "Parent information",
      "Class assignments",
    ],
  },
  {
    icon: ClipboardCheck,
    title: "Smart Attendance",
    description:
      "Track daily attendance and give parents real-time visibility into student attendance.",
    color: "orange",
    items: [
      "Daily attendance",
      "Subject attendance",
      "Parent notifications",
    ],
  },
  {
    icon: GraduationCap,
    title: "Academic Management",
    description:
      "Manage classes, subjects, exams and student performance with powerful academic tools.",
    color: "purple",
    items: [
      "Classes & subjects",
      "Exams & results",
      "Performance tracking",
    ],
  },
  {
    icon: WalletCards,
    title: "Fees & Payments",
    description:
      "Keep school finances organized with clear fee tracking and payment records.",
    color: "emerald",
    items: [
      "Fee management",
      "Payment tracking",
      "Outstanding balances",
    ],
  },
  {
    icon: BarChart3,
    title: "Reports & Analytics",
    description:
      "Turn school data into useful insights with reports designed for better decisions.",
    color: "blue",
    items: [
      "Performance reports",
      "Attendance analytics",
      "Financial reports",
    ],
  },
  {
    icon: MessageCircle,
    title: "Parent Communication",
    description:
      "Keep parents connected with important updates about attendance, results and school activities.",
    color: "orange",
    items: [
      "Parent notifications",
      "Student updates",
      "Important announcements",
    ],
  },
];

const colorStyles = {
  blue: {
    icon: "bg-blue-50 text-blue-600",
    glow: "group-hover:bg-blue-600",
    check: "text-blue-600",
  },
  orange: {
    icon: "bg-orange-50 text-orange-500",
    glow: "group-hover:bg-orange-500",
    check: "text-orange-500",
  },
  purple: {
    icon: "bg-purple-50 text-purple-600",
    glow: "group-hover:bg-purple-600",
    check: "text-purple-600",
  },
  emerald: {
    icon: "bg-emerald-50 text-emerald-600",
    glow: "group-hover:bg-emerald-600",
    check: "text-emerald-600",
  },
};

export default function SchoolFeatures() {
  return (
    <section className="relative overflow-hidden bg-white py-28">
      {/* Background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-20 h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-blue-50/70 blur-3xl" />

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
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl text-center"
        >
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-600">
            <GraduationCap size={16} />
            MaamulX School
          </div>

          <h2 className="text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">
            Everything your school
            <br />
            <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              needs in one platform.
            </span>
          </h2>

          <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-slate-600">
            From students and teachers to attendance, exams and fees —
            MaamulX School brings your entire school operation together.
          </p>
        </motion.div>

        {/* Features */}
        <div className="mt-16 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            const styles =
              colorStyles[feature.color as keyof typeof colorStyles];

            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.5,
                  delay: index * 0.08,
                }}
                className="group relative rounded-3xl border border-slate-200 bg-white p-7 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-100 hover:shadow-xl hover:shadow-blue-900/5"
              >
                {/* Icon */}
                <div
                  className={`mb-6 flex h-14 w-14 items-center justify-center rounded-2xl ${styles.icon} transition-all duration-300 ${styles.glow} group-hover:text-white`}
                >
                  <Icon size={25} strokeWidth={2} />
                </div>

                <h3 className="text-xl font-extrabold text-slate-950">
                  {feature.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-600">
                  {feature.description}
                </p>

                <div className="mt-6 space-y-3">
                  {feature.items.map((item) => (
                    <div
                      key={item}
                      className="flex items-center gap-2 text-sm font-medium text-slate-600"
                    >
                      <CheckCircle2
                        size={16}
                        className={styles.check}
                      />
                      {item}
                    </div>
                  ))}
                </div>

                <button className="mt-7 flex items-center gap-2 text-sm font-bold text-slate-900 transition-colors group-hover:text-blue-600">
                  Learn more
                  <ArrowRight
                    size={16}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </button>
              </motion.div>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mt-12 flex flex-col items-center justify-between gap-6 rounded-3xl border border-blue-100 bg-gradient-to-r from-blue-50 via-white to-orange-50 p-7 sm:flex-row"
        >
          <div>
            <p className="text-lg font-extrabold text-slate-950">
              Ready to modernize your school?
            </p>
            <p className="mt-1 text-sm text-slate-600">
              Start managing your school smarter with MaamulX.
            </p>
          </div>

          <button className="group flex shrink-0 items-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 font-bold text-white shadow-lg shadow-blue-600/20 transition-all hover:-translate-y-0.5 hover:bg-blue-700">
            Get Started Free
            <ArrowRight
              size={18}
              className="transition-transform group-hover:translate-x-1"
            />
          </button>
        </motion.div>
      </div>
    </section>
  );
}
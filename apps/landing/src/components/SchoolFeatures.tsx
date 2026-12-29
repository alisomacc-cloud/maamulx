import { useState } from "react";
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
  X,
} from "lucide-react";

const SCHOOL_APP_URL =
  import.meta.env.VITE_SCHOOL_APP_URL || "http://localhost:5171";

interface FeatureItem {
  icon: typeof Users;
  title: string;
  description: string;
  details: string;
  color: "blue" | "orange" | "purple" | "emerald";
  items: string[];
}

const features: FeatureItem[] = [
  {
    icon: Users,
    title: "Multi-Language & Branches",
    description:
      "Manage multiple school branches and serve diverse communities with multi-language support across roles.",
    details:
      "Built for school owners, managers, teachers, cashier staff, students, and parents with branch organization and multi-language readiness.",
    color: "blue",
    items: [
      "Multi-branch management",
      "Multi-language support",
      "Role-based access (Owners, Managers, Cashier)",
    ],
  },
  {
    icon: ClipboardCheck,
    title: "Offline Usage & Auto-Sync",
    description:
      "Keep recording daily attendance and classroom updates even with weak or interrupted internet connection.",
    details:
      "Work continuously during connectivity drops and sync records reliably once your connection is restored.",
    color: "orange",
    items: [
      "Offline usage capability",
      "Automatic sync when online",
      "Daily & class attendance tracking",
    ],
  },
  {
    icon: GraduationCap,
    title: "Academic & Exam Reports",
    description:
      "Organize classes, subjects, exams, and student performance with clear academic and exam reports.",
    details:
      "Track student progress, exam results, and class performance in one structured academic workflow.",
    color: "purple",
    items: [
      "Classes & subjects",
      "Exams & exam reports",
      "Student academic progress",
    ],
  },
  {
    icon: WalletCards,
    title: "Fee Payments & Billing",
    description:
      "Streamline school fee collection, student payment tracking, balances, and cashier workflows.",
    details:
      "Manage tuition and school fees, track paid and pending balances, and keep payment records accurate.",
    color: "emerald",
    items: [
      "Fee payments & billing",
      "Payment tracking & balances",
      "Cashier & receipt workflows",
    ],
  },
  {
    icon: BarChart3,
    title: "Expenses & Financial Reports",
    description:
      "Monitor school expenses alongside financial reports and AI insights for smarter decisions.",
    details:
      "Combine expense tracking, financial reports, and AI insights to spot trends and plan ahead.",
    color: "blue",
    items: [
      "Expenses & financial reports",
      "AI insights & analytics",
      "Decision-ready summaries",
    ],
  },
  {
    icon: MessageCircle,
    title: "Student & Parent Portals",
    description:
      "Keep students and parents informed with updates on attendance, academic results, and school notices.",
    details:
      "Give students and parents clear visibility into key school updates and academic milestones.",
    color: "orange",
    items: [
      "Student & parent updates",
      "Attendance & result visibility",
      "School announcements",
    ],
  },
];

const colorStyles: Record<
  FeatureItem["color"],
  { icon: string; glow: string; check: string }
> = {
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
  const [selectedFeature, setSelectedFeature] = useState<FeatureItem | null>(
    null
  );

  return (
    <section
      id="features"
      style={{
        fontFamily: "'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif",
      }}
      className="relative overflow-hidden bg-white py-28"
    >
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
            From fee payments, expenses, financial reports, and AI insights to
            offline usage and multi-language support — MaamulX School brings
            your entire school operation together.
          </p>
        </motion.div>

        {/* Features Grid */}
        <div className="mt-16 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            const styles = colorStyles[feature.color];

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
                className="group relative flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-7 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-100 hover:shadow-xl hover:shadow-blue-900/5"
              >
                <div>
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
                          className={`shrink-0 ${styles.check}`}
                        />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedFeature(feature)}
                  className="mt-7 flex items-center gap-2 text-left text-sm font-bold text-slate-900 transition-colors group-hover:text-blue-600"
                >
                  <span>Learn more</span>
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

          <a
            href={`${SCHOOL_APP_URL}/register`}
            className="group flex shrink-0 items-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 font-bold text-white shadow-lg shadow-blue-600/20 transition-all hover:-translate-y-0.5 hover:bg-blue-700"
          >
            <span>Get Started Free</span>
            <ArrowRight
              size={18}
              className="transition-transform group-hover:translate-x-1"
            />
          </a>
        </motion.div>
      </div>

      {/* Feature Detail Modal */}
      {selectedFeature && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedFeature(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
                    colorStyles[selectedFeature.color].icon
                  }`}
                >
                  <selectedFeature.icon size={22} />
                </div>
                <h4 className="text-lg font-extrabold text-slate-950">
                  {selectedFeature.title}
                </h4>
              </div>

              <button
                type="button"
                onClick={() => setSelectedFeature(null)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={18} />
              </button>
            </div>

            <p className="mt-4 text-sm leading-7 text-slate-600">
              {selectedFeature.details}
            </p>

            <div className="mt-4 space-y-2.5 border-t border-slate-100 pt-4">
              {selectedFeature.items.map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-2 text-sm font-semibold text-slate-700"
                >
                  <CheckCircle2
                    size={16}
                    className={colorStyles[selectedFeature.color].check}
                  />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setSelectedFeature(null)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Close
              </button>
              <a
                href={`${SCHOOL_APP_URL}/register`}
                className="rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700"
              >
                Try in MaamulX
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
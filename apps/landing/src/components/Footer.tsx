import {
  ArrowUpRight,
  Mail,
  MapPin,
  ShieldCheck,
} from "lucide-react";

const productLinks = [
  { label: "MaamulX School", href: "#school" },
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" },
  { label: "Coming Soon", href: "#coming-soon" },
];

const companyLinks = [
  { label: "About Softvance", href: "#about" },
  { label: "Contact", href: "#contact" },
  { label: "Careers", href: "#careers" },
];

const resourceLinks = [
  { label: "Help Center", href: "#help" },
  { label: "Documentation", href: "#documentation" },
  { label: "Privacy Policy", href: "#privacy" },
  { label: "Terms of Service", href: "#terms" },
];

export default function Footer() {
  return (
    <footer className="relative overflow-hidden bg-slate-950 text-white">
      {/* Background glow */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/4 top-0 h-[300px] w-[500px] rounded-full bg-blue-600/10 blur-[120px]" />

        <div className="absolute bottom-0 right-1/4 h-[250px] w-[400px] rounded-full bg-orange-500/5 blur-[100px]" />

        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg,rgba(255,255,255,0.04) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
      </div>

      <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
        {/* Main footer */}
        <div className="grid gap-12 py-16 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:py-20">
          {/* Brand */}
          <div className="max-w-sm">
            {/* Logo */}
            <a
              href="#"
              className="inline-flex items-center gap-2.5"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-lg font-black text-slate-950 shadow-lg">
                M<span className="text-orange-500">X</span>
              </div>

              <span className="text-xl font-black tracking-tight">
                Maamul<span className="text-orange-500">X</span>
              </span>
            </a>

            <p className="mt-6 text-sm leading-7 text-slate-400">
              A modern management platform designed to help organizations
              manage smarter, work better and grow with confidence.
            </p>

            {/* Security */}
            <div className="mt-6 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-xs font-medium text-slate-400">
              <ShieldCheck
                size={15}
                className="text-emerald-400"
              />
              Built with security in mind
            </div>
          </div>

          {/* Product */}
          <div>
            <h3 className="text-sm font-bold text-white">
              Product
            </h3>

            <ul className="mt-5 space-y-3.5">
              {productLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="group inline-flex items-center gap-1 text-sm text-slate-400 transition-colors hover:text-white"
                  >
                    {link.label}

                    {link.label === "Coming Soon" && (
                      <ArrowUpRight
                        size={12}
                        className="text-slate-600 transition-colors group-hover:text-orange-400"
                      />
                    )}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="text-sm font-bold text-white">
              Company
            </h3>

            <ul className="mt-5 space-y-3.5">
              {companyLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-sm text-slate-400 transition-colors hover:text-white"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="text-sm font-bold text-white">
              Resources
            </h3>

            <ul className="mt-5 space-y-3.5">
              {resourceLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-sm text-slate-400 transition-colors hover:text-white"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Contact strip */}
        <div className="flex flex-col gap-5 border-y border-white/10 py-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
            <a
              href="mailto:hello@maamulx.com"
              className="flex items-center gap-2 text-sm text-slate-400 transition-colors hover:text-white"
            >
              <Mail size={15} />
              hello@maamulx.com
            </a>

            <span className="hidden h-4 w-px bg-white/10 sm:block" />

            <span className="flex items-center gap-2 text-sm text-slate-400">
              <MapPin size={15} />
              Ethiopia
            </span>
          </div>

          <div className="text-sm text-slate-500">
            School management, made simpler.
          </div>
        </div>

        {/* Bottom */}
        <div className="flex flex-col gap-5 py-7 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} MaamulX. All rights reserved.
          </p>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>Powered by</span>

            <span className="font-bold text-white">
              Soft<span className="text-slate-400">vance</span>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
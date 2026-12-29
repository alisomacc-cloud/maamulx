
import {
  ArrowUpRight,
  Mail,
  MapPin,
  ShieldCheck,
  Layers3,
} from "lucide-react";

import landingPageLogo from "../assets/landingpagelogo1.png";

const productLinks = [
  { label: "MaamulX", href: "#school" },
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
    <footer className="relative isolate overflow-hidden bg-slate-950 text-white">

      {/* Background effects */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-32 left-[10%] h-[350px] w-[450px] rounded-full bg-blue-600/10 blur-[120px]" />

        <div className="absolute bottom-0 right-[10%] h-[300px] w-[400px] rounded-full bg-orange-500/[0.06] blur-[110px]" />

        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg,rgba(255,255,255,0.04) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
      </div>

      <div className="relative mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8">

        {/* Main footer */}
        <div className="grid grid-cols-1 gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:gap-12 lg:py-20">

          {/* Brand */}
          <div className="min-w-0 max-w-sm">

            {/* MaamulX Logo */}
            <a
              href="#"
              aria-label="MaamulX home"
              className="group inline-flex items-center gap-3"
            >
              <img
                src={landingPageLogo}
                alt="MaamulX"
                className="h-14 w-auto max-w-[190px] object-contain transition-transform duration-300 group-hover:scale-105"
              />

              <span className="text-[23px] font-black tracking-tight text-white">
                MaamulX
              </span>
            </a>

            <p className="mt-6 max-w-sm text-sm leading-7 text-slate-400">
              A powerful all-in-one management platform designed to help
              businesses and organizations simplify operations, manage
              smarter, and grow with confidence.
            </p>

            {/* Security */}
            <div className="mt-6 inline-flex max-w-full items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.035] px-3.5 py-3">
              <ShieldCheck
                size={17}
                className="shrink-0 text-emerald-400"
              />

              <span className="text-xs font-medium text-slate-400">
                Built with security in mind
              </span>
            </div>
          </div>

          {/* Product */}
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-white">
              Products
            </h3>

            <div className="mt-3 h-0.5 w-8 rounded-full bg-blue-500" />

            <ul className="mt-5 space-y-4">
              {productLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="group inline-flex items-center gap-1.5 text-sm text-slate-400 transition-all duration-200 hover:translate-x-1 hover:text-white"
                  >
                    {link.label}

                    {link.label === "Coming Soon" && (
                      <ArrowUpRight
                        size={13}
                        className="text-slate-600 transition-colors group-hover:text-orange-400"
                      />
                    )}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-white">
              Company
            </h3>

            <div className="mt-3 h-0.5 w-8 rounded-full bg-orange-500" />

            <ul className="mt-5 space-y-4">
              {companyLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="inline-block text-sm text-slate-400 transition-all duration-200 hover:translate-x-1 hover:text-white"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-white">
              Resources
            </h3>

            <div className="mt-3 h-0.5 w-8 rounded-full bg-blue-500" />

            <ul className="mt-5 space-y-4">
              {resourceLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="inline-block text-sm text-slate-400 transition-all duration-200 hover:translate-x-1 hover:text-white"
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

          <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:gap-6">

            <a
              href="mailto:hello@maamulx.com"
              className="inline-flex items-center gap-2.5 text-sm text-slate-400 transition-colors hover:text-white"
            >
              <Mail size={16} className="shrink-0 text-blue-400" />
              hello@maamulx.com
            </a>

            <span className="hidden h-4 w-px bg-white/10 sm:block" />

            <span className="inline-flex items-center gap-2.5 text-sm text-slate-400">
              <MapPin size={16} className="shrink-0 text-orange-400" />
              Ethiopia
            </span>
          </div>

          <div className="inline-flex items-center gap-2 text-sm text-slate-500">
            <Layers3 size={17} className="text-blue-400" />
            <span>One platform. Smarter management.</span>
          </div>
        </div>

        {/* Bottom */}
        <div className="flex flex-col gap-5 py-7 sm:flex-row sm:items-center sm:justify-between">

          <p className="text-xs leading-6 text-slate-500">
            © {new Date().getFullYear()} MaamulX. All rights reserved.
          </p>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>Powered by</span>

            <a
              href="#about"
              className="font-bold tracking-wide text-white transition-colors hover:text-orange-400"
            >
              Soft<span className="text-orange-500">vance</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

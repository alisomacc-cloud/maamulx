import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Menu,
  X,
  ChevronDown,
  GraduationCap,
  UtensilsCrossed,
  Building2,
} from "lucide-react";
import landingPageLogo from "../assets/landingpagelogo.png";

const SCHOOL_APP_URL = (
  import.meta.env.VITE_SCHOOL_APP_URL ||
  "https://maamulx-school5.vercel.app"
).replace(/\/+$/, "");

const navLinks = [
  { label: "Solutions", href: "#solutions" },
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Pricing", href: "#pricing" },
];

const products = [
  {
    label: "School Management",
    description: "Manage your school smarter",
    icon: GraduationCap,
    iconBg: "bg-blue-50",
    iconColor: "text-maamulx-blue",
    href: "#features",
    available: true,
  },
  {
    label: "Restaurant Management",
    description: "Coming soon",
    icon: UtensilsCrossed,
    iconBg: "bg-orange-50",
    iconColor: "text-maamulx-orange",
    href: "#coming-soon",
    available: false,
  },
  {
    label: "Business Management",
    description: "Coming soon",
    icon: Building2,
    iconBg: "bg-emerald-50",
    iconColor: "text-maamulx-emerald",
    href: "#coming-soon",
    available: false,
  },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 16);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setProductsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setProductsOpen(false);
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const closeMenu = () => {
    setIsOpen(false);
    setProductsOpen(false);
  };

  return (
    <header
      style={{ fontFamily: "'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif" }}
      className={`fixed left-0 right-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-slate-200/90 bg-white/95 shadow-[0_4px_24px_-8px_rgba(15,23,42,0.08)] backdrop-blur-xl"
          : "border-b border-slate-100/80 bg-white/85 backdrop-blur-md"
      }`}
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <nav className="flex h-[76px] items-center justify-between gap-4">
          {/* LOGO */}
          <a
            href="/"
            onClick={closeMenu}
            className="group flex shrink-0 items-center gap-2.5 rounded-xl py-1 focus:outline-none"
          >
            <img
              src={landingPageLogo}
              alt="MaamulX Logo"
              className="h-10 w-auto max-w-[140px] object-contain mix-blend-multiply transition-transform duration-200 group-hover:scale-105"
            />

           <span className="text-[21px] font-extrabold tracking-[-0.03em] text-slate-950">
  Maamul
  <span className="font-black text-maamulx-blue">X</span>
</span>
          </a>

          {/* DESKTOP NAVIGATION */}
          <div className="hidden items-center gap-1 lg:flex xl:gap-1.5">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="rounded-lg px-3.5 py-2 text-[14px] font-semibold tracking-[-0.01em] text-slate-600 transition-colors hover:bg-slate-100/75 hover:text-slate-950"
              >
                {link.label}
              </a>
            ))}

            {/* PRODUCTS DROPDOWN */}
            <div ref={dropdownRef} className="relative">
              <button
                type="button"
                onClick={() => setProductsOpen((value) => !value)}
                className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-[14px] font-semibold tracking-[-0.01em] transition-colors ${
                  productsOpen
                    ? "bg-slate-100 text-slate-950"
                    : "text-slate-600 hover:bg-slate-100/75 hover:text-slate-950"
                }`}
                aria-expanded={productsOpen}
              >
                <span>Products</span>
                <ChevronDown
                  size={15}
                  className={`text-slate-400 transition-transform duration-200 ${
                    productsOpen ? "rotate-180 text-slate-700" : ""
                  }`}
                />
              </button>

              <AnimatePresence>
                {productsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.16, ease: "easeOut" }}
                    className="absolute left-0 top-12 w-[330px] overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-2 shadow-xl shadow-slate-900/10 ring-1 ring-slate-950/5"
                  >
                    <div className="px-3 pb-1.5 pt-2">
                      <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-slate-400">
                        MaamulX Products
                      </p>
                    </div>

                    <div className="space-y-0.5">
                      {products.map((product) => {
                        const Icon = product.icon;

                        return (
                          <a
                            key={product.label}
                            href={product.href}
                            onClick={() => setProductsOpen(false)}
                            className="group flex items-center gap-3 rounded-xl p-2.5 transition-colors hover:bg-slate-50"
                          >
                            <div
                              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${product.iconBg}`}
                            >
                              <Icon size={19} className={product.iconColor} />
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <p className="truncate text-[14px] font-bold tracking-[-0.015em] text-slate-900">
                                  {product.label}
                                </p>

                                {!product.available && (
                                  <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold tracking-wide text-slate-500">
                                    Soon
                                  </span>
                                )}
                              </div>

                              <p className="mt-0.5 truncate text-[12px] font-medium text-slate-500">
                                {product.description}
                              </p>
                            </div>

                            <ArrowRight
                              size={15}
                              className="shrink-0 text-slate-300 transition-all group-hover:translate-x-1 group-hover:text-maamulx-blue"
                            />
                          </a>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* DESKTOP ACTIONS */}
          <div className="hidden shrink-0 items-center gap-2.5 lg:flex">
            <a
  href={`${SCHOOL_APP_URL}/login`}
  onClick={closeMenu}
  className="flex items-center justify-center rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-[14px] font-bold text-blue-700 transition-colors hover:bg-blue-100"
>
  Login
</a>

            <a
              href="/register"
              className="group inline-flex items-center gap-2 rounded-xl bg-maamulx-blue px-5 py-2.5 text-[14px] font-bold tracking-[-0.01em] text-white shadow-md shadow-blue-600/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-600/25"
            >
              <span>Start Free</span>
              <ArrowRight
                size={15}
                className="transition-transform duration-200 group-hover:translate-x-1"
              />
            </a>
          </div>

          {/* MOBILE MENU BUTTON */}
          <button
            type="button"
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
            onClick={() => setIsOpen((value) => !value)}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-xs transition-colors hover:bg-slate-50 lg:hidden"
          >
            {isOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </nav>
      </div>

      {/* MOBILE MENU */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={closeMenu}
              className="fixed inset-0 top-[76px] bg-slate-950/25 backdrop-blur-xs lg:hidden"
            />

            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="absolute left-0 right-0 top-[76px] max-h-[calc(100vh-76px)] overflow-y-auto border-b border-slate-200 bg-white shadow-2xl lg:hidden"
            >
              <div className="mx-auto max-w-7xl px-6 py-5">
                <div className="space-y-1">
                  {navLinks.map((link) => (
                    <a
                      key={link.label}
                      href={link.href}
                      onClick={closeMenu}
                      className="block rounded-xl px-4 py-3 text-[14px] font-semibold tracking-[-0.01em] text-slate-700 transition-colors hover:bg-slate-50 hover:text-maamulx-blue"
                    >
                      {link.label}
                    </a>
                  ))}

                  {/* MOBILE PRODUCTS ACCORDION */}
                  <button
                    type="button"
                    onClick={() => setProductsOpen((value) => !value)}
                    aria-expanded={productsOpen}
                    className="flex w-full items-center justify-between rounded-xl px-4 py-3 text-left text-[14px] font-semibold tracking-[-0.01em] text-slate-700 transition-colors hover:bg-slate-50"
                  >
                    <span>Products</span>
                    <ChevronDown
                      size={16}
                      className={`text-slate-400 transition-transform duration-200 ${
                        productsOpen ? "rotate-180 text-slate-700" : ""
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {productsOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="my-1 ml-4 space-y-1 border-l-2 border-slate-100 pl-3">
                          {products.map((product) => {
                            const Icon = product.icon;

                            return (
                              <a
                                key={product.label}
                                href={product.href}
                                onClick={closeMenu}
                                className="flex items-center gap-3 rounded-xl p-2.5 transition-colors hover:bg-slate-50"
                              >
                                <div
                                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${product.iconBg}`}
                                >
                                  <Icon
                                    size={17}
                                    className={product.iconColor}
                                  />
                                </div>

                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-2">
                                    <p className="truncate text-[14px] font-bold tracking-[-0.015em] text-slate-800">
                                      {product.label}
                                    </p>
                                    {!product.available && (
                                      <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500">
                                        Soon
                                      </span>
                                    )}
                                  </div>
                                  <p className="truncate text-[12px] font-medium text-slate-500">
                                    {product.description}
                                  </p>
                                </div>
                              </a>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* MOBILE CTA BUTTONS */}
                <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-5">
                  <a
                    href={`${SCHOOL_APP_URL}/login`}
                    onClick={closeMenu}
                    className="flex items-center justify-center rounded-xl border border-slate-200 px-4 py-3 text-[14px] font-bold text-slate-700 transition-colors hover:bg-slate-50"
                  >
                    Login
                  </a>

                  <a
                    href="/register"
                    onClick={closeMenu}
                    className="group flex items-center justify-center gap-2 rounded-xl bg-maamulx-blue px-4 py-3 text-[14px] font-bold text-white shadow-md shadow-blue-600/20 transition-all hover:bg-blue-700"
                  >
                    <span>Start Free</span>
                    <ArrowRight
                      size={15}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </a>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
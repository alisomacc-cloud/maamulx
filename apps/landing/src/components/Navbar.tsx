import { useEffect, useState } from "react";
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
const SCHOOL_APP_URL =
  import.meta.env.VITE_SCHOOL_APP_URL || "http://localhost:5171";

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

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll);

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

  const closeMenu = () => {
    setIsOpen(false);
    setProductsOpen(false);
  };

  return (
    <header
      className={`fixed left-0 right-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-slate-200/80 bg-white/90 shadow-sm backdrop-blur-xl"
          : "bg-white/80 backdrop-blur-md"
      }`}
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <nav className="flex h-[76px] items-center justify-between">

          {/* LOGO */}
          <a
            href="/"
            onClick={closeMenu}
            className="group flex items-center gap-2.5"
          >
            <div className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-slate-950 shadow-lg shadow-blue-900/10">
              <span className="text-lg font-black text-white">M</span>

              <span className="text-lg font-black text-maamulx-orange">
                X
              </span>

              <div className="absolute inset-0 rounded-xl ring-1 ring-white/10" />
            </div>

            <span className="text-xl font-black tracking-tight text-slate-950">
              Maamul
              <span className="text-maamulx-orange">X</span>
            </span>
          </a>

          {/* DESKTOP NAVIGATION */}
          <div className="hidden items-center gap-8 lg:flex">

            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-sm font-semibold text-slate-600 transition-colors hover:text-maamulx-blue"
              >
                {link.label}
              </a>
            ))}

            {/* PRODUCTS */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setProductsOpen((value) => !value)}
                className="flex items-center gap-1 text-sm font-semibold text-slate-600 transition-colors hover:text-maamulx-blue"
                aria-expanded={productsOpen}
              >
                Products

                <ChevronDown
                  size={15}
                  className={`transition-transform duration-200 ${
                    productsOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              <AnimatePresence>
                {productsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.18 }}
                    className="absolute right-0 top-10 w-[320px] overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl shadow-slate-900/10"
                  >
                    <div className="px-3 pb-2 pt-2">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        MaamulX Products
                      </p>
                    </div>

                    {products.map((product) => {
                      const Icon = product.icon;

                      return (
                        <a
                          key={product.label}
                          href={product.href}
                          onClick={() => setProductsOpen(false)}
                          className="group flex items-center gap-3 rounded-xl p-3 transition-colors hover:bg-slate-50"
                        >
                          <div
                            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${product.iconBg}`}
                          >
                            <Icon
                              size={20}
                              className={product.iconColor}
                            />
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-bold text-slate-900">
                                {product.label}
                              </p>

                              {!product.available && (
                                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500">
                                  Soon
                                </span>
                              )}
                            </div>

                            <p className="mt-0.5 text-xs text-slate-500">
                              {product.description}
                            </p>
                          </div>

                          <ArrowRight
                            size={15}
                            className="text-slate-300 transition-all group-hover:translate-x-1 group-hover:text-maamulx-blue"
                          />
                        </a>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* DESKTOP ACTIONS */}
          <div className="hidden items-center gap-3 lg:flex">
            <a
  href={`${SCHOOL_APP_URL}/login`}
  className="rounded-xl px-4 py-2.5 text-sm font-bold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-950"
>
  Login
</a>

            <a
              href="/register"
              className="group flex items-center gap-2 rounded-xl bg-maamulx-blue px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition-all hover:-translate-y-0.5 hover:bg-blue-700"
            >
              Start Free

              <ArrowRight
                size={16}
                className="transition-transform group-hover:translate-x-1"
              />
            </a>
          </div>

          {/* MOBILE BUTTON */}
          <button
            type="button"
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
            onClick={() => setIsOpen((value) => !value)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm lg:hidden"
          >
            {isOpen ? <X size={21} /> : <Menu size={21} />}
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
              onClick={closeMenu}
              className="fixed inset-0 top-[76px] bg-slate-950/20 backdrop-blur-sm lg:hidden"
            />

            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="absolute left-0 right-0 top-[76px] border-b border-slate-200 bg-white shadow-xl lg:hidden"
            >
              <div className="mx-auto max-w-7xl px-6 py-6">

                <div className="space-y-1">

                  {navLinks.map((link) => (
                    <a
                      key={link.label}
                      href={link.href}
                      onClick={closeMenu}
                      className="block rounded-xl px-4 py-3.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-blue-50 hover:text-maamulx-blue"
                    >
                      {link.label}
                    </a>
                  ))}

                  {/* MOBILE PRODUCTS */}
                  <button
                    type="button"
                    onClick={() =>
                      setProductsOpen((value) => !value)
                    }
                    className="flex w-full items-center justify-between rounded-xl px-4 py-3.5 text-left text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <span>Products</span>

                    <ChevronDown
                      size={16}
                      className={`transition-transform ${
                        productsOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  <AnimatePresence>
                    {productsOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="ml-3 border-l border-slate-200 pl-3">

                          {products.map((product) => {
                            const Icon = product.icon;

                            return (
                              <a
                                key={product.label}
                                href={product.href}
                                onClick={closeMenu}
                                className="flex items-center gap-3 rounded-xl p-3 hover:bg-slate-50"
                              >
                                <div
                                  className={`flex h-9 w-9 items-center justify-center rounded-lg ${product.iconBg}`}
                                >
                                  <Icon
                                    size={17}
                                    className={product.iconColor}
                                  />
                                </div>

                                <div>
                                  <p className="text-sm font-bold text-slate-800">
                                    {product.label}
                                  </p>

                                  <p className="text-xs text-slate-500">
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

                <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-5">

                  <a
                    href="/login"
                    onClick={closeMenu}
                    className="flex items-center justify-center rounded-xl border border-slate-200 px-4 py-3 font-bold text-slate-700"
                  >
                    Login
                  </a>

                <a
  href={`${SCHOOL_APP_URL}/register`}
  className="group flex items-center gap-2 rounded-xl bg-maamulx-blue px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition-all hover:-translate-y-0.5 hover:bg-blue-700"
>
  Start Free

  <ArrowRight
    size={16}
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
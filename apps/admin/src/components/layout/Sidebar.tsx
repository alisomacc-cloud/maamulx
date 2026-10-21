import React, { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Sparkles,
  LogOut,
  LayoutDashboard,
  Building2,
  Users,
  Package,
  CreditCard,
  BarChart3,
  Ticket,
  Bell,
  Megaphone,
  FileText,
  FolderKanban,
  Settings,
  Shield,
  Activity,
  Layers,
  Globe,
  Wrench,
  User,
  Menu,
  X,
  LucideIcon,
} from "lucide-react";

export interface SubMenuItem {
  name: string;
  path: string;
}

export interface NavItem {
  name: string;
  icon: LucideIcon;
  path?: string;
  subItems?: SubMenuItem[];
}

export const adminNavItems: NavItem[] = [
  { name: "Dashboard", icon: LayoutDashboard, path: "/" },
  {
    name: "Businesses",
    icon: Building2,
    subItems: [
      { name: "All Businesses", path: "/businesses/all" },
      { name: "Pending Approvals", path: "/businesses/pending" },
      { name: "Suspended", path: "/businesses/suspended" },
    ],
  },
  {
    name: "Users",
    icon: Users,
    subItems: [
      { name: "Platform Users", path: "/users/platform" },
      { name: "Platform Admins", path: "/users/admins" },
      { name: "Roles & Permissions", path: "/users/roles" },
    ],
  },
  {
    name: "Subscriptions",
    icon: Package,
    subItems: [
      { name: "Plans", path: "/subscriptions/plans" },
      { name: "Active Subscriptions", path: "/subscriptions/active" },
      { name: "Billing", path: "/subscriptions/billing" },
    ],
  },
  {
    name: "Payments",
    icon: CreditCard,
    subItems: [
      { name: "Transactions", path: "/payments/transactions" },
      { name: "Refunds", path: "/payments/refunds" },
      { name: "Payouts", path: "/payments/payouts" },
    ],
  },
  { name: "Analytics", icon: BarChart3, path: "/analytics" },
  {
    name: "Support",
    icon: Ticket,
    subItems: [
      { name: "Support Tickets", path: "/support/tickets" },
      { name: "Live Chat", path: "/support/chat" },
    ],
  },
  { name: "Notifications", icon: Bell, path: "/notifications" },
  { name: "Announcements", icon: Megaphone, path: "/announcements" },
  { name: "Audit Logs", icon: FileText, path: "/audit-logs" },
  { name: "Storage", icon: FolderKanban, path: "/storage" },
  {
    name: "Platform Settings",
    icon: Settings,
    subItems: [
      { name: "General", path: "/settings/general" },
      { name: "Branding", path: "/settings/branding" },
      { name: "Email", path: "/settings/email" },
      { name: "SMS", path: "/settings/sms" },
      { name: "API Keys", path: "/settings/api-keys" },
      { name: "Integrations", path: "/settings/integrations" },
    ],
  },
  { name: "Security", icon: Shield, path: "/security" },
  { name: "System Health", icon: Activity, path: "/system-health" },
  { name: "Modules", icon: Layers, path: "/modules" },
  { name: "Localization", icon: Globe, path: "/localization" },
  { name: "Maintenance", icon: Wrench, path: "/maintenance" },
  { name: "My Profile", icon: User, path: "/profile" },
];

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (value: boolean) => void;
  navItems?: NavItem[];
  darkMode: boolean;
  theme: {
    bg: string;
    border: string;
    muted: string;
  };
  logoutText: string;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  setCollapsed,
  navItems = adminNavItems,
  darkMode,
  theme,
  logoutText,
  onLogout,
}) => {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);

  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({
    Businesses: false,
    Users: false,
    Subscriptions: false,
    Payments: false,
    Support: false,
    "Platform Settings": false,
  });

  const toggleSubMenu = (name: string) => {
    if (collapsed) return;
    setOpenMenus((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  return (
    <>
      <style>{`
        .custom-sidebar-scroll::-webkit-scrollbar {
          width: 5px;
        }
        .custom-sidebar-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-sidebar-scroll::-webkit-scrollbar-thumb {
          background: rgba(16, 185, 129, 0.25);
          border-radius: 10px;
        }
        .custom-sidebar-scroll::-webkit-scrollbar-thumb:hover {
          background: rgba(16, 185, 129, 0.5);
        }
      `}</style>

      {/* Mobile Burger Toggle Button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className={`p-2.5 rounded-xl shadow-lg border transition ${
            darkMode
              ? "bg-slate-900 text-slate-200 border-slate-700"
              : "bg-white text-slate-800 border-slate-300"
          }`}
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Backdrop for Mobile */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="lg:hidden fixed inset-0 bg-black/60 z-40 backdrop-blur-xs"
        />
      )}

      {/* Main Aside Container - Fixed position on mobile to cover full screen width/height properly when open */}
      <aside
        className={`flex flex-col justify-between shadow-2xl z-50 transition-all duration-300 h-screen fixed top-0 left-0 overflow-hidden lg:static ${
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        } ${collapsed ? "w-20" : "w-64"}`}
        style={{
          background: darkMode
            ? "linear-gradient(180deg, #070B14 0%, #030712 100%)"
            : "linear-gradient(180deg, #F8FAFC 100%, #F1F5F9 100%)",
          borderRight: darkMode ? "1px solid rgba(16, 185, 129, 0.15)" : "1px solid #CBD5E1",
        }}
      >
        {/* Top Header / Logo */}
        <div className="px-5 pt-6 pb-6 flex items-center justify-between border-b border-emerald-500/10 shrink-0">
          <div className="flex items-center gap-2.5">
            <div
              className="relative w-11 h-11 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-emerald-500/30 shrink-0"
              style={{
                background: "linear-gradient(135deg,#10B981,#059669)",
              }}
            >
              <span className="relative">M</span>
            </div>

            {!collapsed && (
              <div>
                <h1 className="text-xl font-black tracking-tight">
                  Maamul<span className="text-emerald-500">X</span>
                </h1>
                <p className="text-[10px]" style={{ color: theme.muted }}>
                  Super Admin
                </p>
              </div>
            )}
          </div>

          <button
            onClick={() => setCollapsed(!collapsed)}
            className={`hidden lg:flex w-8 h-8 rounded-lg items-center justify-center transition ${
              darkMode ? "hover:bg-white/10 text-slate-300" : "hover:bg-slate-200 text-slate-700"
            }`}
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>

          <button
            onClick={() => setMobileOpen(false)}
            className={`lg:hidden w-8 h-8 rounded-lg flex items-center justify-center transition ${
              darkMode ? "hover:bg-white/10 text-slate-300" : "hover:bg-slate-200 text-slate-700"
            }`}
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Navigation List */}
        <div className="flex-1 overflow-y-auto custom-sidebar-scroll px-3 py-3 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const hasSub = item.subItems && item.subItems.length > 0;
            const isOpen = openMenus[item.name];

            const isChildActive = hasSub && item.subItems?.some((sub) => location.pathname === sub.path);

            if (hasSub) {
              return (
                <div key={item.name} className="space-y-1">
                  <button
                    onClick={() => toggleSubMenu(item.name)}
                    className={`w-full group relative flex items-center gap-3.5 rounded-xl px-3.5 py-2.5 transition-all duration-300 ${
                      isChildActive
                        ? darkMode
                          ? "bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 shadow-sm"
                          : "bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 shadow-sm"
                        : darkMode
                        ? "text-slate-400 hover:bg-slate-800/60 hover:text-white"
                        : "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                    }`}
                  >
                    {isChildActive && (
                      <div
                        className="absolute left-0 top-2 bottom-2 w-1 rounded-full"
                        style={{
                          background: "linear-gradient(180deg,#10B981,#059669)",
                        }}
                      />
                    )}

                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all duration-300 shrink-0 ${
                        isChildActive
                          ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/40"
                          : darkMode
                          ? "bg-slate-800/40 text-slate-400 group-hover:bg-slate-800 group-hover:text-white"
                          : "bg-slate-100 text-slate-500 group-hover:bg-slate-200 group-hover:text-slate-900"
                      }`}
                    >
                      <Icon size={18} />
                    </div>

                    {!collapsed && (
                      <>
                        <span className="flex-1 text-sm font-medium transition truncate text-left">
                          {item.name}
                        </span>
                        <ChevronDown
                          size={14}
                          className={`transition-transform duration-200 ${isOpen || isChildActive ? "rotate-180 text-emerald-500" : ""}`}
                        />
                      </>
                    )}
                  </button>

                  {!collapsed && (isOpen || isChildActive) && item.subItems && (
                    <div className="pl-12 pr-2 space-y-1 pb-1">
                      {item.subItems.map((sub) => {
                        const isSubActive = location.pathname === sub.path;
                        return (
                          <NavLink
                            key={sub.path}
                            to={sub.path}
                            onClick={() => setMobileOpen(false)}
                            className={`block py-2 px-3 rounded-lg text-xs font-medium transition-colors ${
                              isSubActive
                                ? darkMode
                                  ? "text-emerald-400 bg-emerald-500/10 font-semibold"
                                  : "text-emerald-600 bg-emerald-500/10 font-semibold"
                                : darkMode
                                ? "text-slate-400 hover:text-white hover:bg-slate-800/40"
                                : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
                            }`}
                          >
                            • {sub.name}
                          </NavLink>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <NavLink
                key={item.path}
                to={item.path!}
                end={item.path === "/"}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `group relative flex items-center gap-3.5 rounded-xl px-3.5 py-2.5 transition-all duration-300 ${
                    isActive
                      ? darkMode
                        ? "bg-emerald-500/15 border border-emerald-500/30 text-emerald-400"
                        : "bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 shadow-sm"
                      : darkMode
                      ? "text-slate-400 hover:bg-slate-800/60 hover:text-white"
                      : "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <div
                        className="absolute left-0 top-2 bottom-2 w-1 rounded-full"
                        style={{
                          background: "linear-gradient(180deg,#10B981,#059669)",
                        }}
                      />
                    )}

                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all duration-300 shrink-0 ${
                        isActive
                          ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/40"
                          : darkMode
                          ? "bg-slate-800/40 text-slate-400 group-hover:bg-slate-800 group-hover:text-white"
                          : "bg-slate-100 text-slate-500 group-hover:bg-slate-200 group-hover:text-slate-900"
                      }`}
                    >
                      <Icon size={18} />
                    </div>

                    {!collapsed && (
                      <>
                        <span className="flex-1 text-sm font-medium transition truncate">
                          {item.name}
                        </span>
                        {isActive && <Sparkles size={14} color="#10B981" />}
                      </>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </div>

        {/* Sidebar Footer */}
        <div className="p-3 space-y-2 border-t border-emerald-500/10 shrink-0">
          {!collapsed && (
            <div
              className="rounded-2xl p-3"
              style={{
                background: darkMode ? "#0B1120" : "#FFFFFF",
                border: `1px solid ${theme.border}`,
              }}
            >
              <div className="flex items-center gap-2.5">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs shrink-0"
                  style={{
                    background: "linear-gradient(135deg,#10B981,#059669)",
                  }}
                >
                  🚀
                </div>
                <div>
                  <p className="text-xs font-semibold">MaamulX Pro</p>
                  <p className="text-[10px]" style={{ color: theme.muted }}>
                    Active Plan
                  </p>
                </div>
              </div>
            </div>
          )}

          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition text-red-500 hover:bg-red-500/10 font-medium text-sm cursor-pointer"
          >
            <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-red-500/10 shrink-0">
              <LogOut size={18} />
            </div>
            {!collapsed && <span>{logoutText}</span>}
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
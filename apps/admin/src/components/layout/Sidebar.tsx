
import React, { useMemo, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  LayoutDashboard,
  Building2,
  Users,
  ShieldCheck,
  CreditCard,
  Wallet,
  BarChart3,
  Headset,
  MessageCircle,
  Bell,
  Megaphone,
  ScrollText,
  HardDrive,
  Settings,
  Lock,
  Activity,
  Blocks,
  Languages,
  Wrench,
  User,
  LogOut,
  Menu,
  X,
  UserRound,
  BriefcaseBusiness,
  HandCoins,
  Banknote,
  Link as LinkIcon,
  Store,
  Gift,
  type LucideIcon,
} from "lucide-react";

import { useAuthStore } from "../../lib/authStore";

// ============================================================
// TYPES
// ============================================================

export interface SubMenuItem {
  name: string;
  path: string;
  roles?: string[];
}

export interface NavItem {
  name: string;
  icon: LucideIcon;
  path?: string;
  subItems?: SubMenuItem[];
  roles?: string[];
  category?: string;
}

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
  logoutText?: string;
  onLogout: () => void;
}

// ============================================================
// ROLES
// ============================================================

const SUPER_ADMIN = "super_admin";
const AGENT = "agent";

// ============================================================
// CATEGORIES
// ============================================================

const categoryOrder = [
  { key: "main", label: "MAIN" },
  { key: "business", label: "BUSINESS MANAGEMENT" },
  { key: "users", label: "USER MANAGEMENT" },
  { key: "finance", label: "FINANCE & SUBSCRIPTIONS" },
  { key: "communication", label: "COMMUNICATION" },
  { key: "platform", label: "PLATFORM" },
  { key: "agent", label: "AGENT MANAGEMENT" },
];

// ============================================================
// SUPER ADMIN NAVIGATION
// ============================================================

export const adminNavItems: NavItem[] = [
  {
    name: "Dashboard",
    icon: LayoutDashboard,
    path: "/dashboard",
    roles: [SUPER_ADMIN],
    category: "main",
  },
  {
    name: "All Businesses",
    icon: Building2,
    path: "/businesses/all",
    roles: [SUPER_ADMIN],
    category: "business",
  },
  {
    name: "Platform Users",
    icon: Users,
    path: "/users/platform",
    roles: [SUPER_ADMIN],
    category: "users",
  },
  {
    name: "Platform Admins",
    icon: ShieldCheck,
    path: "/users/admins",
    roles: [SUPER_ADMIN],
    category: "users",
  },
  {
    name: "Roles & Permissions",
    icon: Lock,
    path: "/users/roles",
    roles: [SUPER_ADMIN],
    category: "users",
  },

  // SUBSCRIPTIONS
  {
    name: "Subscription Plans",
    icon: CreditCard,
    path: "/subscriptions/plans",
    roles: [SUPER_ADMIN],
    category: "finance",
  },
  {
    name: "Active Subscriptions",
    icon: Wallet,
    path: "/subscriptions/active",
    roles: [SUPER_ADMIN],
    category: "finance",
  },
  {
    name: "Billing & Payments",
    icon: Banknote,
    path: "/subscriptions/billing",
    roles: [SUPER_ADMIN],
    category: "finance",
  },

  // AGENT MANAGEMENT
  {
    name: "Agents",
    icon: BriefcaseBusiness,
    path: "/agents",
    roles: [SUPER_ADMIN],
    category: "agent",
  },
  {
    name: "Referrals",
    icon: LinkIcon,
    path: "/agents/referrals",
    roles: [SUPER_ADMIN],
    category: "agent",
  },
  {
    name: "Commissions",
    icon: HandCoins,
    path: "/agents/commissions",
    roles: [SUPER_ADMIN],
    category: "agent",
  },
  {
    name: "Agent Payouts",
    icon: Wallet,
    path: "/agents/payouts",
    roles: [SUPER_ADMIN],
    category: "agent",
  },

  // COMMUNICATION
  {
    name: "Support Tickets",
    icon: Headset,
    path: "/support/tickets",
    roles: [SUPER_ADMIN],
    category: "communication",
  },
  {
    name: "Live Chat",
    icon: MessageCircle,
    path: "/support/chat",
    roles: [SUPER_ADMIN],
    category: "communication",
  },
  {
    name: "Notifications",
    icon: Bell,
    path: "/notifications",
    roles: [SUPER_ADMIN],
    category: "communication",
  },
  {
    name: "Announcements",
    icon: Megaphone,
    path: "/announcements",
    roles: [SUPER_ADMIN],
    category: "communication",
  },

  // PLATFORM
  {
    name: "Analytics",
    icon: BarChart3,
    path: "/analytics",
    roles: [SUPER_ADMIN],
    category: "platform",
  },
  {
    name: "Audit Logs",
    icon: ScrollText,
    path: "/audit-logs",
    roles: [SUPER_ADMIN],
    category: "platform",
  },
  {
    name: "Storage",
    icon: HardDrive,
    path: "/storage",
    roles: [SUPER_ADMIN],
    category: "platform",
  },
  {
    name: "Platform Settings",
    icon: Settings,
    path: "/settings",
    roles: [SUPER_ADMIN],
    category: "platform",
  },
  {
    name: "Security",
    icon: ShieldCheck,
    path: "/security",
    roles: [SUPER_ADMIN],
    category: "platform",
  },
  {
    name: "System Health",
    icon: Activity,
    path: "/system-health",
    roles: [SUPER_ADMIN],
    category: "platform",
  },
  {
    name: "Modules",
    icon: Blocks,
    path: "/modules",
    roles: [SUPER_ADMIN],
    category: "platform",
  },
  {
    name: "Localization",
    icon: Languages,
    path: "/localization",
    roles: [SUPER_ADMIN],
    category: "platform",
  },
  {
    name: "Maintenance",
    icon: Wrench,
    path: "/maintenance",
    roles: [SUPER_ADMIN],
    category: "platform",
  },
  {
    name: "My Profile",
    icon: User,
    path: "/profile",
    roles: [SUPER_ADMIN],
    category: "platform",
  },
];

// ============================================================
// AGENT PORTAL NAVIGATION
// ============================================================

export const agentNavItems: NavItem[] = [
  {
    name: "Agent Dashboard",
    icon: LayoutDashboard,
    path: "/agent/dashboard",
    roles: [AGENT],
    category: "main",
  },
  {
    name: "My Businesses",
    icon: Store,
    path: "/agent/businesses",
    roles: [AGENT],
    category: "business",
  },
  {
    name: "My Referrals",
    icon: LinkIcon,
    path: "/agent/referrals",
    roles: [AGENT],
    category: "business",
  },
  {
    name: "Commissions",
    icon: HandCoins,
    path: "/agent/commissions",
    roles: [AGENT],
    category: "finance",
  },
  {
    name: "My Payouts",
    icon: Wallet,
    path: "/agent/payouts",
    roles: [AGENT],
    category: "finance",
  },
  {
    name: "Referral Code",
    icon: Gift,
    path: "/agent/referral-code",
    roles: [AGENT],
    category: "agent",
  },
  {
    name: "My Profile",
    icon: UserRound,
    path: "/agent/profile",
    roles: [AGENT],
    category: "agent",
  },
];

// ============================================================
// SIDEBAR COMPONENT
// ============================================================

const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  setCollapsed,
  navItems,
  darkMode,
  theme,
  logoutText = "Logout",
  onLogout,
}) => {
  const location = useLocation();
  const { profile } = useAuthStore();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({});

  // ==========================================================
  // CURRENT ROLE
  // ==========================================================

  const currentRole = useMemo(() => {
    if (
      profile?.platform_role === SUPER_ADMIN ||
      profile?.is_super_admin === true
    ) {
      return SUPER_ADMIN;
    }

    if (
      profile?.platform_role === AGENT ||
      profile?.is_agent === true
    ) {
      return AGENT;
    }

    const roleName = profile?.roles?.name
      ?.toString()
      .trim()
      .toLowerCase();

    if (roleName === SUPER_ADMIN || roleName === "super admin") {
      return SUPER_ADMIN;
    }

    if (roleName === AGENT) {
      return AGENT;
    }

    return null;
  }, [profile]);

  // ==========================================================
  // NAVIGATION BY ROLE
  // ==========================================================

  const sourceNavItems = useMemo(() => {
    if (currentRole === AGENT) {
      return agentNavItems;
    }

    if (currentRole === SUPER_ADMIN) {
      return navItems || adminNavItems;
    }

    return [];
  }, [currentRole, navItems]);

  const filteredNavItems = useMemo(() => {
    if (!currentRole) return [];

    return sourceNavItems.filter((item) => {
      if (!item.roles || item.roles.length === 0) {
        return false;
      }

      return item.roles.includes(currentRole);
    });
  }, [sourceNavItems, currentRole]);

  // ==========================================================
  // THEME
  // ==========================================================

  const sidebarBackground = darkMode
    ? "linear-gradient(180deg, #07110F 0%, #020807 100%)"
    : "linear-gradient(180deg, #FFFFFF 0%, #F8FAFC 100%)";

  const sidebarBorder = darkMode
    ? "rgba(16,185,129,0.16)"
    : "#E2E8F0";

  const textPrimary = darkMode
    ? "text-white"
    : "text-slate-900";

  // ==========================================================
  // HELPERS
  // ==========================================================

  const toggleSubMenu = (name: string) => {
    if (collapsed) return;

    setOpenMenus((previous) => ({
      ...previous,
      [name]: !previous[name],
    }));
  };

  const closeMobile = () => {
    setMobileOpen(false);
  };

  const isPathActive = (path?: string) => {
    if (!path) return false;

    if (
      path === "/dashboard" ||
      path === "/agent/dashboard" ||
      path === "/agents"
    ) {
      return location.pathname === path;
    }

    return (
      location.pathname === path ||
      location.pathname.startsWith(`${path}/`)
    );
  };

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <>
      <style>
        {`
          .custom-sidebar-scroll::-webkit-scrollbar {
            width: 5px;
          }

          .custom-sidebar-scroll::-webkit-scrollbar-track {
            background: transparent;
          }

          .custom-sidebar-scroll::-webkit-scrollbar-thumb {
            background: rgba(16,185,129,0.25);
            border-radius: 999px;
          }

          .custom-sidebar-scroll::-webkit-scrollbar-thumb:hover {
            background: rgba(16,185,129,0.5);
          }

          .custom-sidebar-scroll {
            scrollbar-width: thin;
            scrollbar-color: rgba(16,185,129,0.25) transparent;
          }
        `}
      </style>

      {/* MOBILE MENU BUTTON */}

      <div
        className={`
          md:hidden fixed top-3 z-[120]
          transition-all duration-300
          ${mobileOpen ? "left-[18.75rem]" : "left-3"}
        `}
      >
        <button
          type="button"
          onClick={() => setMobileOpen((value) => !value)}
          aria-label={mobileOpen ? "Close sidebar" : "Open sidebar"}
          className={`
            w-11 h-11 flex items-center justify-center
            rounded-xl border shadow-xl backdrop-blur-xl
            transition-all duration-200 active:scale-95
            ${
              darkMode
                ? "bg-slate-900/95 text-white border-emerald-500/30 shadow-emerald-500/20"
                : "bg-white/95 text-slate-800 border-slate-200 shadow-slate-300/60"
            }
          `}
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* MOBILE BACKDROP */}

      {mobileOpen && (
        <div
          className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm md:hidden"
          onClick={closeMobile}
        />
      )}

      {/* SIDEBAR */}

      <aside
        className={`
          fixed md:static top-0 left-0 z-[65]
          h-screen flex flex-col shadow-2xl
          overflow-visible transition-all duration-300 ease-in-out
          ${
            mobileOpen
              ? "translate-x-0"
              : "-translate-x-full md:translate-x-0"
          }
          ${collapsed ? "md:w-20" : "md:w-64"}
          w-72
        `}
        style={{
          background: sidebarBackground,
          borderRight: `1px solid ${sidebarBorder}`,
        }}
      >
        {/* HEADER */}

        <div
          className={`
            shrink-0 pt-5 pb-5 border-b
            border-emerald-500/10 relative z-30
            ${collapsed ? "px-2" : "px-4"}
          `}
        >
          <div
            className={`
              flex items-center
              ${collapsed ? "justify-center" : "justify-between"}
            `}
          >
            <div
              className={`
                flex items-center
                ${collapsed ? "justify-center w-full" : "gap-3"}
              `}
            >
              {/* LOGO */}

              <div
                className="
                  relative w-11 h-11 shrink-0 rounded-xl
                  flex items-center justify-center
                  bg-gradient-to-br from-emerald-400
                  via-emerald-500 to-green-700
                  shadow-[0_0_24px_rgba(16,185,129,0.35)]
                "
              >
                <div
                  className={`
                    absolute inset-[1.5px] rounded-[10px]
                    flex items-center justify-center
                    ${darkMode ? "bg-[#030B09]" : "bg-white"}
                  `}
                >
                  <span className="text-xl font-black text-emerald-500">
                    M
                    <span className={darkMode ? "text-white" : "text-slate-900"}>
                      X
                    </span>
                  </span>
                </div>
              </div>

              {/* BRAND */}

              {!collapsed && (
                <div className="min-w-0">
                  <h1
                    className={`text-lg font-black tracking-tight truncate ${textPrimary}`}
                  >
                    Maamul<span className="text-emerald-500">X</span>
                  </h1>

                  <p
                    className="text-[10px] font-medium"
                    style={{ color: theme.muted }}
                  >
                    {currentRole === AGENT
                      ? "Agent Portal"
                      : "Platform Administration"}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* COLLAPSE BUTTON */}

          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={`
              hidden md:flex absolute -right-3 top-6
              w-7 h-7 items-center justify-center
              rounded-full z-[100] border shadow-lg
              transition-all duration-200
              hover:scale-110 active:scale-95
              ${
                darkMode
                  ? "bg-slate-900 text-white border-emerald-500/30 shadow-emerald-500/20 hover:bg-slate-800"
                  : "bg-white text-slate-600 border-slate-200 shadow-slate-300/70 hover:bg-slate-50 hover:text-emerald-600 hover:border-emerald-300"
              }
            `}
          >
            {collapsed ? (
              <ChevronRight size={15} strokeWidth={2.7} />
            ) : (
              <ChevronLeft size={15} strokeWidth={2.7} />
            )}
          </button>
        </div>

        {/* NAVIGATION */}

        <nav className="custom-sidebar-scroll flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {categoryOrder.map((category) => {
            const itemsInCategory = filteredNavItems.filter(
              (item) => (item.category || "main") === category.key
            );

            if (itemsInCategory.length === 0) return null;

            return (
              <div key={category.key} className="space-y-1.5">
                {!collapsed && (
                  <div className="px-3 pt-1 pb-1">
                    <p
                      className="text-[10px] font-bold uppercase tracking-wider"
                      style={{ color: theme.muted }}
                    >
                      {category.label}
                    </p>
                  </div>
                )}

                {itemsInCategory.map((item) => {
                  const Icon = item.icon;
                  const hasSubItems = Boolean(item.subItems?.length);
                  const isOpen = Boolean(openMenus[item.name]);

                  const visibleSubItems = (item.subItems || []).filter(
                    (sub) =>
                      !sub.roles ||
                      sub.roles.includes(currentRole || "")
                  );

                  const isChildActive = visibleSubItems.some((sub) =>
                    isPathActive(sub.path)
                  );

                  if (hasSubItems && visibleSubItems.length > 0) {
                    return (
                      <div key={item.name} className="space-y-1">
                        <button
                          type="button"
                          onClick={() => toggleSubMenu(item.name)}
                          className={`
                            group relative w-full flex items-center gap-3
                            rounded-xl px-3 py-2.5 transition-all duration-200
                            ${
                              isChildActive
                                ? darkMode
                                  ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                  : "bg-emerald-500/10 text-emerald-700 border border-emerald-500/20"
                                : darkMode
                                  ? "text-slate-400 hover:bg-slate-800/60 hover:text-white"
                                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                            }
                            ${collapsed ? "justify-center" : ""}
                          `}
                        >
                          {isChildActive && (
                            <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-gradient-to-b from-emerald-400 to-green-700" />
                          )}

                          <div
                            className={`
                              w-9 h-9 shrink-0 rounded-lg flex items-center justify-center
                              ${
                                isChildActive
                                  ? "bg-emerald-600 text-white shadow-lg shadow-emerald-500/30"
                                  : darkMode
                                    ? "bg-slate-800/50 text-slate-400 group-hover:bg-slate-800 group-hover:text-white"
                                    : "bg-slate-100 text-slate-500 group-hover:bg-slate-200 group-hover:text-slate-900"
                              }
                            `}
                          >
                            <Icon size={18} />
                          </div>

                          {!collapsed && (
                            <>
                              <span className="flex-1 text-left text-sm font-medium truncate">
                                {item.name}
                              </span>

                              <ChevronDown
                                size={15}
                                className={`
                                  shrink-0 transition-transform duration-200
                                  ${
                                    isOpen || isChildActive
                                      ? "rotate-180 text-emerald-500"
                                      : ""
                                  }
                                `}
                              />
                            </>
                          )}
                        </button>

                        {!collapsed && (isOpen || isChildActive) && (
                          <div className="ml-5 pl-7 pr-1 space-y-1 border-l border-emerald-500/10">
                            {visibleSubItems.map((sub) => {
                              const active = isPathActive(sub.path);

                              return (
                                <NavLink
                                  key={sub.path}
                                  to={sub.path}
                                  onClick={closeMobile}
                                  className={`
                                    block rounded-lg px-3 py-2 text-xs font-medium
                                    transition-all
                                    ${
                                      active
                                        ? darkMode
                                          ? "bg-emerald-500/10 text-emerald-400 font-semibold"
                                          : "bg-emerald-500/10 text-emerald-700 font-semibold"
                                        : darkMode
                                          ? "text-slate-500 hover:bg-slate-800/40 hover:text-white"
                                          : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                                    }
                                  `}
                                >
                                  <span className="mr-2">
                                    {active ? "●" : "•"}
                                  </span>
                                  {sub.name}
                                </NavLink>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  }

                  if (!item.path) return null;

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={
                        item.path === "/" ||
                        item.path === "/agents" ||
                        item.path === "/dashboard" ||
                        item.path === "/agent/dashboard"
                      }
                      onClick={closeMobile}
                      className={({ isActive }) => `
                        group relative flex items-center gap-3
                        rounded-xl px-3 py-2.5 transition-all duration-200
                        ${
                          isActive
                            ? darkMode
                              ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"
                              : "bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 shadow-sm"
                            : darkMode
                              ? "text-slate-400 hover:bg-slate-800/60 hover:text-white"
                              : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                        }
                        ${collapsed ? "justify-center" : ""}
                      `}
                    >
                      {({ isActive }) => (
                        <>
                          {isActive && (
                            <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-gradient-to-b from-emerald-400 to-green-700" />
                          )}

                          <div
                            className={`
                              w-9 h-9 shrink-0 rounded-lg flex items-center justify-center
                              transition-all duration-200
                              ${
                                isActive
                                  ? "bg-emerald-600 text-white shadow-lg shadow-emerald-500/30"
                                  : darkMode
                                    ? "bg-slate-800/50 text-slate-400 group-hover:bg-slate-800 group-hover:text-white"
                                    : "bg-slate-100 text-slate-500 group-hover:bg-slate-200 group-hover:text-slate-900"
                              }
                            `}
                          >
                            <Icon size={18} />
                          </div>

                          {!collapsed && (
                            <>
                              <span className="flex-1 text-sm font-medium truncate">
                                {item.name}
                              </span>

                              {isActive && (
                                <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.7)]" />
                              )}
                            </>
                          )}
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            );
          })}

          {/* UNKNOWN ROLE */}

          {!currentRole && (
            <div className="px-3 py-4 text-xs text-center text-slate-500">
              Your account does not have platform access.
            </div>
          )}
        </nav>

        {/* FOOTER */}

        <div className="shrink-0 p-3 space-y-2 border-t border-emerald-500/10">
          {!collapsed && (
            <div
              className="rounded-2xl p-3"
              style={{
                background: darkMode ? "#0B1713" : "#FFFFFF",
                border: `1px solid ${theme.border}`,
              }}
            >
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 shrink-0 rounded-lg flex items-center justify-center text-white shadow-lg shadow-emerald-500/20 bg-gradient-to-br from-emerald-500 to-green-700">
                  {currentRole === AGENT ? (
                    <BriefcaseBusiness size={16} />
                  ) : (
                    <Activity size={16} />
                  )}
                </div>

                <div className="min-w-0">
                  <p className={`text-xs font-semibold truncate ${textPrimary}`}>
                    {currentRole === AGENT
                      ? "Agent Workspace"
                      : "MaamulX Platform"}
                  </p>

                  <p
                    className="text-[10px] truncate"
                    style={{ color: theme.muted }}
                  >
                    {currentRole === AGENT
                      ? "Partner Portal"
                      : "Administration Suite"}
                  </p>
                </div>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              closeMobile();
              onLogout();
            }}
            className="
              group w-full flex items-center gap-3 rounded-xl
              px-3 py-2.5 text-sm font-medium text-red-500
              transition-all hover:bg-red-500/10
              active:scale-[0.98] cursor-pointer
            "
          >
            <div className="w-9 h-9 shrink-0 rounded-lg flex items-center justify-center bg-red-500/10 transition-all group-hover:bg-red-500/15">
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

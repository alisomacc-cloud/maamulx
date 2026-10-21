import React from "react";
import { NavLink } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  Sparkles,
  LogOut,
  LucideIcon,
} from "lucide-react";

export interface NavItem {
  name: string;
  icon: LucideIcon;
  path: string;
}

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (value: boolean) => void;
  navItems: NavItem[];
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
  navItems,
  darkMode,
  theme,
  logoutText,
  onLogout,
}) => {
  return (
    <aside
      className={`flex flex-col justify-between shadow-2xl z-50 transition-colors duration-300 ${
        collapsed ? "w-20" : "w-60"
      }`}
      style={{
        background: darkMode
          ? "linear-gradient(180deg, #070B14 0%, #030712 100%)"
          : "linear-gradient(180deg, #F8FAFC 100%, #F1F5F9 100%)",
        borderRight: darkMode ? "1px solid rgba(249, 115, 22, 0.15)" : "1px solid #CBD5E1",
      }}
    >
      <div>
        {/* Logo Section */}
        <div className="px-5 pt-6 pb-6 flex items-center justify-between border-b border-orange-500/10">
          <div className="flex items-center gap-2.5">
            <div
              className="relative w-11 h-11 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-orange-500/30 shrink-0"
              style={{
                background: "linear-gradient(135deg,#F97316,#EA580C)",
              }}
            >
              <span className="relative">M</span>
            </div>

            {!collapsed && (
              <div>
                <h1 className="text-xl font-black tracking-tight">
                  Maamul<span className="text-orange-500">X</span>
                </h1>
                <p className="text-[10px]" style={{ color: theme.muted }}>
                  Restaurant POS
                </p>
              </div>
            )}
          </div>

          <button
            onClick={() => setCollapsed(!collapsed)}
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition ${
              darkMode ? "hover:bg-white/10 text-slate-300" : "hover:bg-slate-200 text-slate-700"
            }`}
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>

        {/* Navigation List */}
        <div className="px-3 py-3 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                className={({ isActive }) =>
                  `group relative flex items-center gap-3.5 rounded-xl px-3.5 py-2.5 transition-all duration-300 ${
                    isActive 
                      ? darkMode 
                        ? "bg-orange-500/15 border border-orange-500/30 text-orange-400" 
                        : "bg-orange-500/10 border border-orange-500/30 text-orange-600 shadow-sm"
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
                          background: "linear-gradient(180deg,#F97316,#EA580C)",
                        }}
                      />
                    )}

                    {/* Icon container with hover effect changing icon color to white in dark mode */}
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all duration-300 shrink-0 ${
                        isActive
                          ? "bg-orange-500 text-white shadow-md shadow-orange-500/40"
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

                        {isActive && <Sparkles size={14} color="#F97316" />}
                      </>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </div>

      {/* Sidebar Footer */}
      <div className="p-3 space-y-2 border-t border-orange-500/10">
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
                  background: "linear-gradient(135deg,#F97316,#EA580C)",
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
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition text-red-500 hover:bg-red-500/10 font-medium text-sm"
        >
          <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-red-500/10 shrink-0">
            <LogOut size={18} />
          </div>
          {!collapsed && <span>{logoutText}</span>}
        </button>
      </div>
    </aside>
  );
};
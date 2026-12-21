import React, { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { ChevronDown, Building2 } from "lucide-react";
import { NAV_SECTIONS } from "../layouts/navConfig";
import { useAuth } from "../context/AuthContext";
import logo from "../assets/logo.png";
import logoDark from "../assets/logo-dark.png";
import { useTheme } from "../context/ThemeContext";

function pathsOf(item) {
  if (item.path) return [item.path];
  if (item.children) return item.children.flatMap(pathsOf);
  return [];
}

function isVisible(item, { role, hasPermission }) {
  if (!item.permission) return true;
  if (role === "Admin") return true;
  return hasPermission(item.permission.module, item.permission.action);
}

// Top-level items (depth 0) get an icon + bold label, same as a sidebar
// that groups modules under named sections with an icon per section. Deeper
// items are actual pages nested under a module — those get a small bullet
// instead of an icon, so the icon row stays reserved for "which module".
function NavItem({ item, collapsed, depth = 0, onNavigate, access }) {
  const location = useLocation();
  const descendantPaths = pathsOf(item);
  const isActiveBranch = descendantPaths.some((p) => location.pathname.startsWith(p));
  const [open, setOpen] = useState(isActiveBranch);
  const Icon = item.icon;

  if (item.children) {
    const visibleChildren = item.children.filter((child) => isVisible(child, access));
    if (visibleChildren.length === 0) return null;

    return (
      <div>
        <button
          onClick={() => setOpen((o) => !o)}
          title={collapsed ? item.label : undefined}
          className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
            depth === 0 ? "font-semibold" : "font-medium"
          } ${collapsed ? "justify-center" : "justify-between"} ${
            isActiveBranch ? "text-primary" : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700/60"
          }`}
          style={{ paddingLeft: collapsed ? undefined : `${12 + depth * 12}px` }}
        >
          <span className={`flex items-center gap-2 min-w-0 ${collapsed ? "" : "flex-1"}`}>
            {Icon && <Icon size={16} className="shrink-0" />}
            {!collapsed && <span className="truncate">{item.label}</span>}
          </span>
          {!collapsed && (
            <ChevronDown size={14} className={`shrink-0 text-gray-400 transition-transform ${open ? "rotate-180" : ""}`} />
          )}
        </button>
        {open && !collapsed && (
          <div className="mt-0.5 space-y-0.5">
            {visibleChildren.map((child) => (
              <NavItem key={child.label} item={child} collapsed={collapsed} depth={depth + 1} onNavigate={onNavigate} access={access} />
            ))}
          </div>
        )}
      </div>
    );
  }

  if (depth === 0) {
    return (
      <NavLink
        to={item.path}
        onClick={onNavigate}
        title={collapsed ? item.label : undefined}
        className={({ isActive }) =>
          `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${collapsed ? "justify-center" : ""} ${
            isActive
              ? "text-primary bg-primary-light dark:bg-primary/15"
              : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700/60"
          }`
        }
      >
        {Icon && <Icon size={16} className="shrink-0" />}
        {!collapsed && <span className="truncate">{item.label}</span>}
      </NavLink>
    );
  }

  return (
    <NavLink
      to={item.path}
      onClick={onNavigate}
      className={({ isActive }) =>
        `flex items-center gap-2 text-sm py-1.5 transition-colors ${
          isActive ? "text-primary font-medium" : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
        }`
      }
      style={{ paddingLeft: `${12 + depth * 12}px`, paddingRight: "12px" }}
    >
      {({ isActive }) => (
        <>
          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${isActive ? "bg-primary" : "bg-gray-300 dark:bg-gray-600"}`} />
          <span className="truncate">{item.label}</span>
        </>
      )}
    </NavLink>
  );
}

export default function Sidebar({ collapsed, mobileOpen, onClose }) {
  const { user, hasPermission } = useAuth();
  const { dark } = useTheme();
  const access = { role: user?.role, hasPermission };

  return (
    <>
      {mobileOpen && <div className="fixed inset-0 bg-black/40 z-40 md:hidden" onClick={onClose} />}

      <aside
        className={`fixed md:sticky top-0 md:top-1 left-0 md:left-1 h-screen md:h-[calc(100vh-0.5rem)] z-50 w-[260px] shrink-0 border border-gray-200 dark:border-gray-700 bg-white/95 dark:bg-gray-800/95 md:backdrop-blur-xl md:rounded-xl md:shadow-sm flex flex-col transition-transform md:transition-all duration-200 ${
          collapsed ? "md:w-[64px]" : "md:w-[260px]"
        } ${mobileOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0`}
      >
        <div className="flex items-center gap-2 px-4 h-16 border-b border-gray-200 dark:border-gray-700">
          {collapsed ? (
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shrink-0">
              <Building2 size={18} className="text-white" />
            </div>
          ) : (
            <img src={dark ? logoDark : logo} alt="Heaven Heights" className="h-9 w-auto shrink-0" />
          )}
        </div>

        <nav className="flex-1 overflow-y-auto scrollbar-thin px-2 py-3 space-y-4">
          {NAV_SECTIONS.map((section) => (
            <div key={section.id}>
              {!collapsed && section.label && (
                <p className="px-3 mb-1 text-[11px] font-semibold uppercase tracking-wide text-gray-400 dark:text-gray-500">
                  {section.label}
                </p>
              )}
              <div className="space-y-0.5">
                {section.items
                  .filter((item) => isVisible(item, access))
                  .map((item) => (
                    <NavItem key={item.label} item={item} collapsed={collapsed} onNavigate={onClose} access={access} />
                  ))}
              </div>
            </div>
          ))}
        </nav>
      </aside>
    </>
  );
}

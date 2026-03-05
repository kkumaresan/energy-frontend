import { NavLink } from "react-router-dom";
import { usePermission } from "../../hooks/usePermission.ts";
import { useAuthStore } from "../../store/authStore.ts";

interface NavItem {
  to: string;
  label: string;
  icon: string;
  minRole?: "viewer" | "operator" | "plant_manager" | "admin";
}

const NAV_ITEMS: NavItem[] = [
  { to: "/", label: "Dashboard", icon: "⚡" },
  { to: "/devices", label: "Devices", icon: "🔧" },
  { to: "/energy", label: "Energy", icon: "📊" },
  { to: "/ml", label: "ML Insights", icon: "🤖" },
  { to: "/optimization", label: "Optimization", icon: "💡" },
  { to: "/alerts", label: "Alerts", icon: "🔔" },
  { to: "/alerts/rules", label: "Alert Rules", icon: "⚙️", minRole: "plant_manager" },
];

const ADMIN_ITEMS: NavItem[] = [
  { to: "/admin/users", label: "Users", icon: "👥", minRole: "admin" },
  { to: "/admin/settings", label: "Settings", icon: "🛠️", minRole: "admin" },
];

export function Sidebar() {
  const { hasRole } = usePermission();
  const { user, logout } = useAuthStore();

  return (
    <aside className="w-56 bg-gray-900 text-gray-100 flex flex-col h-full">
      {/* Logo */}
      <div className="px-4 py-5 border-b border-gray-700">
        <div className="text-lg font-bold text-white">⚡ Energy Platform</div>
        <div className="text-xs text-gray-400 mt-0.5">Operations Dashboard</div>
      </div>

      {/* Main nav */}
      <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.filter((item) => !item.minRole || hasRole(item.minRole)).map(
          (item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                  isActive
                    ? "bg-blue-600 text-white"
                    : "text-gray-300 hover:bg-gray-800 hover:text-white"
                }`
              }
            >
              <span>{item.icon}</span>
              {item.label}
            </NavLink>
          )
        )}

        {/* Admin section */}
        {hasRole("admin") && (
          <>
            <div className="pt-4 pb-1 px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Admin
            </div>
            {ADMIN_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                    isActive
                      ? "bg-blue-600 text-white"
                      : "text-gray-300 hover:bg-gray-800 hover:text-white"
                  }`
                }
              >
                <span>{item.icon}</span>
                {item.label}
              </NavLink>
            ))}
          </>
        )}
      </nav>

      {/* User footer */}
      <div className="px-4 py-3 border-t border-gray-700">
        <div className="text-sm font-medium text-white">{user?.username}</div>
        <div className="text-xs text-gray-400 capitalize">{user?.role?.replace("_", " ")}</div>
        <button
          onClick={logout}
          className="mt-2 text-xs text-gray-400 hover:text-white transition-colors"
        >
          Sign out →
        </button>
      </div>
    </aside>
  );
}

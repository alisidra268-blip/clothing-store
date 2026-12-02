import { NavLink } from "react-router-dom";
import { useStore } from "../../context/StoreContext";
import { useAuth } from "../../context/AuthContext";
import { cn } from "../../utils/format";
import Icon from "../../components/ui/Icon";
import Logo from "../../components/shared/Logo";

export const ADMIN_NAV = [
  { to: "/admin", label: "Overview", icon: "grid", end: true },
  { to: "/admin/orders", label: "Orders", icon: "clipboard" },
  { to: "/admin/products", label: "Products", icon: "box" },
  { to: "/admin/settings", label: "Settings", icon: "sliders" },
];

export default function Sidebar({ onClose }) {
  const { settings } = useStore();
  const { logout } = useAuth();

  return (
    <div className="flex h-full flex-col bg-ink px-4 py-5 text-white/70">
      <div className="flex items-center justify-between px-2">
        <Logo name={settings.storeName} to="/admin" light />
        {onClose && (
          <button type="button" onClick={onClose} className="rounded-lg p-1 hover:bg-white/10" aria-label="Close menu">
            <Icon name="x" className="h-5 w-5" />
          </button>
        )}
      </div>

      <p className="mt-8 px-3 text-[11px] font-semibold uppercase tracking-wider text-white/40">Manage</p>
      <nav className="mt-2 flex flex-col gap-1">
        {ADMIN_NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                isActive ? "bg-white text-ink font-medium" : "hover:bg-white/10 hover:text-white"
              )
            }
          >
            <Icon name={item.icon} className="h-[18px] w-[18px]" />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto space-y-1 border-t border-white/10 pt-4">
        <a
          href="#/"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-white/10 hover:text-white"
        >
          <Icon name="store" className="h-[18px] w-[18px]" />
          View store
          <Icon name="external" className="ml-auto h-3.5 w-3.5 opacity-60" />
        </a>
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-white/10 hover:text-white"
        >
          <Icon name="logout" className="h-[18px] w-[18px]" />
          Sign out
        </button>
      </div>
    </div>
  );
}

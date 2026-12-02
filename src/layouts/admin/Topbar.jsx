import { useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Icon from "../../components/ui/Icon";
import { ADMIN_NAV } from "./Sidebar";

export default function Topbar({ onMenu }) {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const current = ADMIN_NAV.find((n) => (n.end ? pathname === n.to : pathname.startsWith(n.to)));

  return (
    <header className="sticky top-0 z-20 border-b border-stone-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onMenu}
          className="-ml-1.5 rounded-lg p-1.5 text-ink hover:bg-stone-100 lg:hidden"
          aria-label="Open menu"
        >
          <Icon name="menu" />
        </button>
        <p className="text-sm font-medium text-stone-500">
          Admin <span className="mx-1 text-stone-300">/</span>
          <span className="text-ink">{current?.label || "Dashboard"}</span>
        </p>
        <div className="ml-auto flex items-center gap-2.5">
          <span className="hidden text-sm text-stone-500 sm:block">{user?.email}</span>
          <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-soft text-xs font-semibold uppercase text-brand-dark">
            {(user?.email || "A").charAt(0)}
          </span>
        </div>
      </div>
    </header>
  );
}

import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { useStore } from "../../context/StoreContext";
import { cn } from "../../utils/format";
import Icon from "../../components/ui/Icon";
import Logo from "../../components/shared/Logo";

const navClass = ({ isActive }) =>
  cn("text-sm transition-colors hover:text-ink", isActive ? "font-medium text-ink" : "text-stone-600");

export default function Header() {
  const { settings } = useStore();
  const { count } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [term, setTerm] = useState("");

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [location.pathname, location.search]);

  const submitSearch = (e) => {
    e.preventDefault();
    const q = term.trim();
    navigate(q ? `/collection?q=${encodeURIComponent(q)}` : "/collection");
  };

  const links = [
    { to: "/", label: "Home", end: true },
    { to: "/collection", label: "Shop all", end: true },
    ...settings.categories.map((c) => ({ to: `/collection/${encodeURIComponent(c)}`, label: c })),
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-paper/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <button
          type="button"
          className="-ml-1.5 rounded-lg p-1.5 text-ink lg:hidden"
          onClick={() => setMenuOpen(true)}
          aria-label="Open menu"
        >
          <Icon name="menu" />
        </button>

        <Logo name={settings.storeName} className="min-w-0" />

        <nav className="ml-8 hidden items-center gap-6 lg:flex">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={navClass}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            className="rounded-lg p-2 text-ink hover:bg-stone-100"
            aria-label="Search"
          >
            <Icon name="search" />
          </button>
          <Link to="/cart" className="relative rounded-lg p-2 text-ink hover:bg-stone-100" aria-label="Cart">
            <Icon name="bag" />
            {count > 0 && (
              <span className="absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-brand px-1 text-[10px] font-semibold text-white">
                {count}
              </span>
            )}
          </Link>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-stone-200/80 bg-paper">
          <form onSubmit={submitSearch} className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
            <Icon name="search" className="h-4 w-4 text-stone-400" />
            <input
              autoFocus
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder="Search products…"
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-stone-400"
            />
            <button type="submit" className="text-sm font-medium text-ink">
              Search
            </button>
          </form>
        </div>
      )}

      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setMenuOpen(false)} />
          <div className="relative flex h-full w-72 max-w-[85vw] animate-slide-in flex-col bg-paper p-5">
            <div className="flex items-center justify-between">
              <Logo name={settings.storeName} />
              <button type="button" onClick={() => setMenuOpen(false)} className="rounded-lg p-1.5" aria-label="Close menu">
                <Icon name="x" />
              </button>
            </div>
            <nav className="mt-8 flex flex-col">
              {links.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.end}
                  className={({ isActive }) =>
                    cn("border-b border-stone-200 py-3.5 text-base", isActive ? "font-medium text-ink" : "text-stone-600")
                  }
                >
                  {l.label}
                </NavLink>
              ))}
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}

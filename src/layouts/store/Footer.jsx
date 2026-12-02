import { Link } from "react-router-dom";
import { useStore } from "../../context/StoreContext";
import { whatsappLink } from "../../utils/format";
import Logo from "../../components/shared/Logo";

export default function Footer() {
  const { settings } = useStore();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-20 bg-ink text-white/70">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo name={settings.storeName} light />
          <p className="mt-4 max-w-sm text-sm leading-relaxed">{settings.tagline}</p>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-white">Shop</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link to="/collection" className="hover:text-white">
                All products
              </Link>
            </li>
            {settings.categories.map((c) => (
              <li key={c}>
                <Link to={`/collection/${encodeURIComponent(c)}`} className="hover:text-white">
                  {c}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-white">Help</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link to="/cart" className="hover:text-white">
                Your cart
              </Link>
            </li>
            {settings.whatsapp && (
              <li>
                <a href={whatsappLink(settings.whatsapp)} target="_blank" rel="noreferrer" className="hover:text-white">
                  WhatsApp: +{settings.whatsapp}
                </a>
              </li>
            )}
            <li>Cash on delivery</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-5 text-xs sm:px-6">
          <span>
            © {year} {settings.storeName}. All rights reserved.
          </span>
          <Link to="/admin" className="hover:text-white">
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}

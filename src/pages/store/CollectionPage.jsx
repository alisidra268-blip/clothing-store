import { useMemo } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useStore } from "../../context/StoreContext";
import { cn, effectivePrice, isOnSale } from "../../utils/format";
import ProductGrid, { ProductGridSkeleton } from "../../components/shared/ProductGrid";
import EmptyState from "../../components/ui/EmptyState";
import Button from "../../components/ui/Button";
import { Select } from "../../components/ui/Form";

const SORTS = {
  newest: { label: "Newest", fn: (a, b) => (b.createdAt || 0) - (a.createdAt || 0) },
  "price-asc": { label: "Price: low to high", fn: (a, b) => effectivePrice(a) - effectivePrice(b) },
  "price-desc": { label: "Price: high to low", fn: (a, b) => effectivePrice(b) - effectivePrice(a) },
  name: { label: "Name A–Z", fn: (a, b) => a.name.localeCompare(b.name) },
};

const chip = (active) =>
  cn(
    "shrink-0 rounded-full border px-4 py-1.5 text-sm transition-colors",
    active ? "border-ink bg-ink text-white" : "border-stone-300 bg-white text-stone-700 hover:border-stone-400"
  );

export default function CollectionPage() {
  const { category } = useParams();
  const [params, setParams] = useSearchParams();
  const { products, productsLoading, settings } = useStore();

  const q = params.get("q") || "";
  const sort = params.get("sort") || "newest";
  const saleOnly = params.get("sale") === "1";

  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const list = useMemo(() => {
    const term = q.toLowerCase();
    return products
      .filter((p) => !category || p.category === category)
      .filter((p) => !saleOnly || isOnSale(p))
      .filter((p) => !term || `${p.name} ${p.category} ${p.description || ""}`.toLowerCase().includes(term))
      .sort((SORTS[sort] || SORTS.newest).fn);
  }, [products, category, saleOnly, q, sort]);

  const title = q ? `Results for “${q}”` : category || (saleOnly ? "On sale" : "All products");
  const keepQuery = params.toString() ? `?${params.toString()}` : "";

  return (
    <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
      <nav className="text-xs text-stone-500">
        <Link to="/" className="hover:text-ink">
          Home
        </Link>{" "}
        / <span className="text-ink">{category || "Shop"}</span>
      </nav>

      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-ink sm:text-4xl">{title}</h1>
          <p className="mt-1 text-sm text-stone-500">{list.length} products</p>
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="sort" className="text-sm text-stone-500">
            Sort
          </label>
          <div className="w-48">
            <Select id="sort" value={sort} onChange={(e) => setParam("sort", e.target.value)}>
              {Object.entries(SORTS).map(([value, s]) => (
                <option key={value} value={value}>
                  {s.label}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </div>

      <div className="scrollbar-none mt-6 flex gap-2 overflow-x-auto border-b border-stone-200 pb-5">
        <Link to={`/collection${keepQuery}`} className={chip(!category)}>
          All
        </Link>
        {settings.categories.map((c) => (
          <Link key={c} to={`/collection/${encodeURIComponent(c)}${keepQuery}`} className={chip(category === c)}>
            {c}
          </Link>
        ))}
        <span className="mx-1 w-px shrink-0 bg-stone-200" />
        <button type="button" onClick={() => setParam("sale", saleOnly ? "" : "1")} className={chip(saleOnly)}>
          On sale
        </button>
        {q && (
          <button type="button" onClick={() => setParam("q", "")} className={chip(true)}>
            “{q}” ✕
          </button>
        )}
      </div>

      <div className="mt-8">
        {productsLoading ? (
          <ProductGridSkeleton />
        ) : list.length ? (
          <ProductGrid products={list} />
        ) : (
          <EmptyState
            icon="search"
            title="No products found"
            description="Try a different category or clear your filters."
            action={
              <Button to="/collection" variant="secondary">
                Clear filters
              </Button>
            }
          />
        )}
      </div>
    </div>
  );
}

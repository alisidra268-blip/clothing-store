import { Link } from "react-router-dom";
import { useStore } from "../../context/StoreContext";
import { PRODUCT_TONES } from "../../config/site";
import Icon from "../../components/ui/Icon";
import SectionHeading from "./SectionHeading";

export default function CategoryTiles() {
  const { settings, products } = useStore();
  if (!settings.categories.length) return null;

  return (
    <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6">
      <SectionHeading title="Shop by category" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {settings.categories.map((cat, i) => {
          const items = products.filter((p) => p.category === cat);
          const cover = items.find((p) => p.images?.[0])?.images[0];
          return (
            <Link
              key={cat}
              to={`/collection/${encodeURIComponent(cat)}`}
              className="group relative flex aspect-[4/3] items-end overflow-hidden rounded-2xl p-5"
              style={{ backgroundColor: PRODUCT_TONES[i % PRODUCT_TONES.length] }}
            >
              {cover && (
                <img
                  src={cover}
                  alt=""
                  className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              )}
              {cover && <div className="absolute inset-0 bg-gradient-to-t from-ink/60 to-transparent" />}
              <div className={`relative flex w-full items-end justify-between ${cover ? "text-white" : "text-ink"}`}>
                <div>
                  <h3 className="font-display text-xl sm:text-2xl">{cat}</h3>
                  <p className="text-xs opacity-75">{items.length} products</p>
                </div>
                <Icon name="arrowRight" className="h-5 w-5 transition group-hover:translate-x-1" />
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

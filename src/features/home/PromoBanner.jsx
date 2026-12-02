import { useStore } from "../../context/StoreContext";
import Button from "../../components/ui/Button";

/** "Save more" banner. */
export default function PromoBanner() {
  const { settings, price } = useStore();
  return (
    <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6">
      <div className="relative overflow-hidden rounded-3xl bg-ink px-6 py-12 text-white sm:px-12 md:py-16">
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-brand/40 blur-3xl" />
        <div className="absolute -bottom-20 right-1/3 h-56 w-56 rounded-full bg-brand/20 blur-3xl" />
        <div className="relative grid items-center gap-8 md:grid-cols-[1.4fr_1fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/60">Save more</p>
            <h2 className="mt-3 font-display text-3xl leading-tight sm:text-4xl">
              Mix &amp; match your look and save on every order.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-white/70">
              {settings.freeShippingThreshold
                ? `Spend ${price(settings.freeShippingThreshold)} or more and delivery is on us. `
                : ""}
              Sale prices are already applied — no codes needed.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 md:justify-end">
            <Button to="/collection?sale=1" variant="brand" size="lg">
              Shop the sale
            </Button>
            <Button to="/collection" size="lg" className="bg-white/10 hover:bg-white/20">
              View everything
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

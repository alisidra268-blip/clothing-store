import { useCallback, useEffect, useState } from "react";
import { useStore } from "../../context/StoreContext";
import { HERO_SLIDES } from "../../config/site";
import { cn } from "../../utils/format";
import Button from "../../components/ui/Button";
import Icon from "../../components/ui/Icon";
import ProductImage from "../../components/shared/ProductImage";

const INTERVAL = 6000;

export default function HeroSlider() {
  const { products } = useStore();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const total = HERO_SLIDES.length;

  const go = useCallback((dir) => setIndex((i) => (i + dir + total) % total), [total]);

  useEffect(() => {
    if (paused) return undefined;
    const t = setInterval(() => go(1), INTERVAL);
    return () => clearInterval(t);
  }, [go, paused, index]);

  const slide = HERO_SLIDES[index];
  const showcase = products.filter((p) => p.category === slide.category).slice(0, 2);
  const picks = showcase.length ? showcase : products.slice(0, 2);

  return (
    <section
      className="px-4 pt-4 sm:px-6"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className={cn("relative mx-auto max-w-7xl overflow-hidden rounded-3xl transition-colors duration-500", slide.bg)}>
        <div key={index} className="grid animate-fade-in items-center gap-8 px-6 py-12 sm:px-12 md:grid-cols-2 md:py-16 lg:px-16">
          <div className="max-w-lg">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">{slide.eyebrow}</p>
            <h1 className="mt-4 font-display text-4xl leading-[1.05] text-ink sm:text-5xl lg:text-6xl">{slide.title}</h1>
            <p className="mt-5 text-base leading-relaxed text-stone-600">{slide.text}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button to={slide.cta.to} size="lg">
                {slide.cta.label}
                <Icon name="arrowRight" className="h-4 w-4" />
              </Button>
              <Button to="/collection" size="lg" variant="secondary" className="bg-white/60">
                Browse all
              </Button>
            </div>
          </div>

          <div className="hidden grid-cols-2 gap-4 md:grid">
            {picks.map((p, i) => (
              <ProductImage
                key={p.id}
                src={p.images?.[0]}
                name={p.name}
                tone={p.tone}
                rounded="rounded-2xl"
                className={cn("aspect-[3/4] shadow-sm", i === 1 && "mt-10")}
              />
            ))}
          </div>
        </div>

        <div className="absolute bottom-5 left-6 flex items-center gap-2 sm:left-12 lg:left-16">
          {HERO_SLIDES.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Go to slide ${i + 1}`}
              className={cn("h-1.5 rounded-full transition-all", i === index ? "w-8 bg-ink" : "w-3 bg-ink/25")}
            />
          ))}
        </div>
        <div className="absolute bottom-3 right-4 flex gap-2 sm:right-6">
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous slide"
            className="grid h-9 w-9 place-items-center rounded-full bg-white/70 text-ink hover:bg-white"
          >
            <Icon name="chevronLeft" className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next slide"
            className="grid h-9 w-9 place-items-center rounded-full bg-white/70 text-ink hover:bg-white"
          >
            <Icon name="chevronRight" className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}

import ProductCard from "../../components/shared/ProductCard";
import SectionHeading from "./SectionHeading";

/** Horizontal scroller on mobile, 4-column grid on desktop. */
export default function ProductRow({ title, subtitle, products, linkTo }) {
  if (!products.length) return null;
  return (
    <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6">
      <SectionHeading title={title} subtitle={subtitle} linkTo={linkTo} />
      <div className="scrollbar-none -mx-4 flex snap-x gap-4 overflow-x-auto px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-4 lg:overflow-visible lg:px-0">
        {products.map((p) => (
          <div key={p.id} className="w-[46%] shrink-0 snap-start sm:w-[31%] lg:w-auto">
            <ProductCard product={p} />
          </div>
        ))}
      </div>
    </section>
  );
}

import { Link } from "react-router-dom";
import { discountPercent } from "../../utils/format";
import ProductImage from "./ProductImage";
import PriceTag from "./PriceTag";

export default function ProductCard({ product }) {
  const discount = discountPercent(product);
  const soldOut = Number(product.stock) <= 0;

  return (
    <Link to={`/product/${product.id}`} className="group block">
      <div className="relative">
        <ProductImage
          src={product.images?.[0]}
          name={product.name}
          tone={product.tone}
          className="aspect-[3/4] w-full transition duration-300 group-hover:opacity-90"
        />
        <div className="absolute left-2.5 top-2.5 flex flex-col gap-1.5">
          {discount > 0 && !soldOut && (
            <span className="rounded-full bg-brand px-2 py-0.5 text-[11px] font-semibold text-white">-{discount}%</span>
          )}
          {soldOut && (
            <span className="rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-semibold text-ink">Sold out</span>
          )}
        </div>
      </div>
      <div className="mt-3 space-y-1 px-0.5">
        <p className="text-xs uppercase tracking-wider text-stone-500">{product.category}</p>
        <h3 className="line-clamp-1 text-sm font-medium text-ink group-hover:underline group-hover:underline-offset-4">
          {product.name}
        </h3>
        <PriceTag product={product} />
      </div>
    </Link>
  );
}

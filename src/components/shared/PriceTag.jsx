import { useStore } from "../../context/StoreContext";
import { cn, effectivePrice, isOnSale } from "../../utils/format";

export default function PriceTag({ product, size = "sm", className }) {
  const { price } = useStore();
  const onSale = isOnSale(product);
  return (
    <div className={cn("flex items-baseline gap-2", className)}>
      <span className={cn("font-semibold", size === "lg" ? "text-2xl" : "text-sm", onSale && "text-brand")}>
        {price(effectivePrice(product))}
      </span>
      {onSale && (
        <span className={cn("text-stone-400 line-through", size === "lg" ? "text-base" : "text-xs")}>
          {price(product.price)}
        </span>
      )}
    </div>
  );
}

import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { useStore } from "../../context/StoreContext";
import Icon from "../../components/ui/Icon";
import ProductImage from "../../components/shared/ProductImage";

export default function CartItem({ item }) {
  const { updateQty, removeItem } = useCart();
  const { price } = useStore();

  return (
    <li className="flex gap-4 py-5">
      <Link to={`/product/${item.productId}`} className="w-20 shrink-0 sm:w-24">
        <ProductImage src={item.image} name={item.name} tone={item.tone} className="aspect-[3/4]" rounded="rounded-lg" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link to={`/product/${item.productId}`} className="line-clamp-2 text-sm font-medium hover:underline">
              {item.name}
            </Link>
            {item.size && <p className="mt-1 text-xs text-stone-500">Size: {item.size}</p>}
            <p className="mt-1 text-xs text-stone-500">{price(item.price)} each</p>
          </div>
          <p className="shrink-0 text-sm font-semibold">{price(item.price * item.qty)}</p>
        </div>
        <div className="mt-auto flex items-center justify-between pt-3">
          <div className="flex h-9 items-center rounded-lg border border-stone-300 bg-white">
            <button
              type="button"
              className="grid h-full w-9 place-items-center text-stone-600 disabled:opacity-40"
              onClick={() => updateQty(item.key, item.qty - 1)}
              disabled={item.qty <= 1}
              aria-label="Decrease quantity"
            >
              <Icon name="minus" className="h-3.5 w-3.5" />
            </button>
            <span className="w-7 text-center text-sm">{item.qty}</span>
            <button
              type="button"
              className="grid h-full w-9 place-items-center text-stone-600"
              onClick={() => updateQty(item.key, item.qty + 1)}
              aria-label="Increase quantity"
            >
              <Icon name="plus" className="h-3.5 w-3.5" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => removeItem(item.key)}
            className="inline-flex items-center gap-1.5 text-xs text-stone-500 hover:text-red-600"
          >
            <Icon name="trash" className="h-4 w-4" /> Remove
          </button>
        </div>
      </div>
    </li>
  );
}

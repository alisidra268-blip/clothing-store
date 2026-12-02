import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useStore } from "../../context/StoreContext";
import { useCart } from "../../context/CartContext";
import { cn, discountPercent, effectivePrice, whatsappLink } from "../../utils/format";
import { LOW_STOCK_LIMIT } from "../../config/site";
import Button from "../../components/ui/Button";
import Icon from "../../components/ui/Icon";
import Spinner from "../../components/ui/Spinner";
import EmptyState from "../../components/ui/EmptyState";
import ProductImage from "../../components/shared/ProductImage";
import PriceTag from "../../components/shared/PriceTag";
import ProductRow from "../../features/home/ProductRow";

export default function ProductPage() {
  const { id } = useParams();
  const { products, productsLoading, settings, price } = useStore();
  const { addItem } = useCart();
  const product = products.find((p) => p.id === id);

  const [imageIndex, setImageIndex] = useState(0);
  const [size, setSize] = useState("");
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [sizeError, setSizeError] = useState(false);

  const sizesKey = product?.sizes?.join(",") || "";
  useEffect(() => {
    const sizes = sizesKey ? sizesKey.split(",") : [];
    setImageIndex(0);
    setSize(sizes.length === 1 ? sizes[0] : "");
    setQty(1);
    setSizeError(false);
  }, [id, sizesKey]);

  if (productsLoading) {
    return (
      <div className="grid min-h-[50vh] place-items-center">
        <Spinner className="h-6 w-6 text-stone-400" />
      </div>
    );
  }

  if (!product) {
    return (
      <EmptyState
        icon="search"
        title="Product not found"
        description="It may have been removed or sold out."
        action={<Button to="/collection">Back to shop</Button>}
      />
    );
  }

  const stock = Number(product.stock) || 0;
  const soldOut = stock <= 0;
  const images = product.images?.length ? product.images : [""];
  const related = products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);
  const needsSize = product.sizes?.length > 0;

  const handleAdd = () => {
    if (needsSize && !size) {
      setSizeError(true);
      return;
    }
    addItem(product, { size, qty });
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  const quickMessage = `Hi! I'd like to order:\n${product.name}${size ? ` (${size})` : ""} × ${qty} — ${price(
    effectivePrice(product) * qty
  )}`;

  return (
    <>
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
        <nav className="text-xs text-stone-500">
          <Link to="/" className="hover:text-ink">
            Home
          </Link>{" "}
          /{" "}
          <Link to={`/collection/${encodeURIComponent(product.category)}`} className="hover:text-ink">
            {product.category}
          </Link>{" "}
          / <span className="text-ink">{product.name}</span>
        </nav>

        <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:gap-16">
          {/* Gallery */}
          <div className="flex flex-col-reverse gap-3 sm:flex-row">
            {images.length > 1 && (
              <div className="scrollbar-none flex gap-3 overflow-x-auto sm:flex-col">
                {images.map((src, i) => (
                  <button
                    key={src + i}
                    type="button"
                    onClick={() => setImageIndex(i)}
                    className={cn(
                      "w-16 shrink-0 overflow-hidden rounded-lg border-2 sm:w-20",
                      i === imageIndex ? "border-ink" : "border-transparent"
                    )}
                  >
                    <ProductImage src={src} name={product.name} tone={product.tone} rounded="" className="aspect-[3/4]" />
                  </button>
                ))}
              </div>
            )}
            <ProductImage
              src={images[imageIndex]}
              name={product.name}
              tone={product.tone}
              rounded="rounded-2xl"
              className="aspect-[3/4] flex-1"
            />
          </div>

          {/* Details */}
          <div className="lg:py-4">
            <p className="text-xs uppercase tracking-[0.2em] text-stone-500">{product.category}</p>
            <h1 className="mt-2 font-display text-3xl leading-tight text-ink sm:text-4xl">{product.name}</h1>
            <div className="mt-4 flex items-center gap-3">
              <PriceTag product={product} size="lg" />
              {discountPercent(product) > 0 && (
                <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-semibold text-brand-dark">
                  Save {discountPercent(product)}%
                </span>
              )}
            </div>

            {product.description && (
              <p className="mt-6 text-sm leading-relaxed text-stone-600">{product.description}</p>
            )}

            {needsSize && (
              <div className="mt-8">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">Size</p>
                  {sizeError && <p className="text-xs text-red-600">Please choose a size</p>}
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {product.sizes.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => {
                        setSize(s);
                        setSizeError(false);
                      }}
                      className={cn(
                        "h-10 min-w-12 rounded-lg border px-3 text-sm transition-colors",
                        size === s ? "border-ink bg-ink text-white" : "border-stone-300 bg-white hover:border-ink"
                      )}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <div className="flex h-12 items-center rounded-lg border border-stone-300 bg-white">
                <button
                  type="button"
                  className="grid h-full w-11 place-items-center text-stone-600 disabled:opacity-40"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  disabled={qty <= 1}
                  aria-label="Decrease quantity"
                >
                  <Icon name="minus" className="h-4 w-4" />
                </button>
                <span className="w-8 text-center text-sm font-medium">{qty}</span>
                <button
                  type="button"
                  className="grid h-full w-11 place-items-center text-stone-600 disabled:opacity-40"
                  onClick={() => setQty((q) => Math.min(stock || 1, q + 1))}
                  disabled={qty >= stock}
                  aria-label="Increase quantity"
                >
                  <Icon name="plus" className="h-4 w-4" />
                </button>
              </div>
              <Button size="lg" className="flex-1" onClick={handleAdd} disabled={soldOut}>
                {soldOut ? (
                  "Sold out"
                ) : added ? (
                  <>
                    <Icon name="check" className="h-4 w-4" /> Added to cart
                  </>
                ) : (
                  <>
                    <Icon name="bag" className="h-4 w-4" /> Add to cart
                  </>
                )}
              </Button>
            </div>

            {!soldOut && (
              <Button
                variant="whatsapp"
                size="lg"
                className="mt-3 w-full"
                href={whatsappLink(settings.whatsapp, quickMessage)}
                target="_blank"
                rel="noreferrer"
              >
                <Icon name="chat" className="h-4 w-4" /> Order on WhatsApp
              </Button>
            )}

            {!soldOut && stock <= LOW_STOCK_LIMIT && (
              <p className="mt-4 text-sm text-amber-700">Only {stock} left in stock — order soon.</p>
            )}

            <ul className="mt-8 space-y-3 border-t border-stone-200 pt-6 text-sm text-stone-600">
              <li className="flex items-center gap-3">
                <Icon name="truck" className="h-4 w-4 text-brand" /> Delivery in 3–5 working days
              </li>
              <li className="flex items-center gap-3">
                <Icon name="wallet" className="h-4 w-4 text-brand" /> Cash on delivery available
              </li>
              <li className="flex items-center gap-3">
                <Icon name="refresh" className="h-4 w-4 text-brand" /> Easy 7-day exchange
              </li>
            </ul>
          </div>
        </div>
      </div>

      <ProductRow
        title="You may also like"
        products={related}
        linkTo={`/collection/${encodeURIComponent(product.category)}`}
      />
    </>
  );
}

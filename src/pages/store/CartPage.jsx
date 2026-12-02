import { useState } from "react";
import { useCart } from "../../context/CartContext";
import { useStore } from "../../context/StoreContext";
import { createOrder } from "../../services/orderService";
import { buildOrderMessage, calcShipping, shortId, whatsappLink } from "../../utils/format";
import Button from "../../components/ui/Button";
import Icon from "../../components/ui/Icon";
import EmptyState from "../../components/ui/EmptyState";
import CartItem from "../../features/cart/CartItem";
import OrderSummary from "../../features/cart/OrderSummary";
import CheckoutForm from "../../features/cart/CheckoutForm";

export default function CartPage() {
  const { items, subtotal, clear } = useCart();
  const { settings } = useStore();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [placed, setPlaced] = useState(null); // { id, message }

  const shipping = calcShipping(subtotal, settings);

  const placeOrder = async ({ customer, note }) => {
    setSubmitting(true);
    setError("");
    const order = {
      customer,
      note,
      items: items.map(({ productId, name, size, qty, price }) => ({ productId, name, size, qty, price })),
      subtotal,
      shipping,
      total: subtotal + shipping,
    };
    try {
      const id = await createOrder(order);
      const message = buildOrderMessage({ storeName: settings.storeName, orderId: id, order, currency: settings.currency });
      setPlaced({ id, message });
      clear();
    } catch (err) {
      console.error(err);
      setError("Sorry, we couldn’t place your order. Please try again or contact us on WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  };

  if (placed) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-50 text-emerald-700">
          <Icon name="check" className="h-7 w-7" />
        </div>
        <h1 className="mt-6 font-display text-3xl">Thank you for your order!</h1>
        <p className="mt-3 text-sm text-stone-600">
          Your order <strong>{shortId(placed.id)}</strong> has been received. Send it to us on WhatsApp so we can confirm
          it quickly.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button
            variant="whatsapp"
            size="lg"
            href={whatsappLink(settings.whatsapp, placed.message)}
            target="_blank"
            rel="noreferrer"
          >
            <Icon name="chat" className="h-4 w-4" /> Send on WhatsApp
          </Button>
          <Button to="/collection" variant="secondary" size="lg">
            Continue shopping
          </Button>
        </div>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <EmptyState
          icon="bag"
          title="Your cart is empty"
          description="Looks like you haven’t added anything yet."
          action={<Button to="/collection">Start shopping</Button>}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
      <h1 className="font-display text-3xl sm:text-4xl">Your cart</h1>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_420px]">
        <ul className="divide-y divide-stone-200 border-y border-stone-200">
          {items.map((item) => (
            <CartItem key={item.key} item={item} />
          ))}
        </ul>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-stone-200 bg-white p-6">
            <h2 className="mb-4 text-base font-semibold">Order summary</h2>
            <OrderSummary subtotal={subtotal} shipping={shipping} />
          </div>
          <div className="rounded-2xl border border-stone-200 bg-white p-6">
            <h2 className="mb-4 text-base font-semibold">Delivery details</h2>
            <CheckoutForm onSubmit={placeOrder} submitting={submitting} error={error} />
          </div>
        </aside>
      </div>
    </div>
  );
}

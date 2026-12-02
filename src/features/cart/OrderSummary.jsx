import { useStore } from "../../context/StoreContext";

export default function OrderSummary({ subtotal, shipping }) {
  const { settings, price } = useStore();
  const threshold = Number(settings.freeShippingThreshold) || 0;
  const remaining = threshold - subtotal;
  const progress = threshold ? Math.min(100, (subtotal / threshold) * 100) : 100;

  return (
    <div className="space-y-4">
      {threshold > 0 && (
        <div className="rounded-xl bg-brand-soft p-4">
          <p className="text-sm text-brand-dark">
            {remaining > 0 ? (
              <>
                Add <strong>{price(remaining)}</strong> more for free delivery.
              </>
            ) : (
              <strong>You’ve unlocked free delivery!</strong>
            )}
          </p>
          <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white">
            <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      <dl className="space-y-2.5 text-sm">
        <div className="flex justify-between">
          <dt className="text-stone-500">Subtotal</dt>
          <dd>{price(subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-stone-500">Delivery</dt>
          <dd>{shipping ? price(shipping) : "Free"}</dd>
        </div>
        <div className="flex justify-between border-t border-stone-200 pt-3 text-base font-semibold">
          <dt>Total</dt>
          <dd>{price(subtotal + shipping)}</dd>
        </div>
      </dl>
    </div>
  );
}

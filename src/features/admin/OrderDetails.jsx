import { useState } from "react";
import { useStore } from "../../context/StoreContext";
import { ORDER_STATUSES } from "../../config/site";
import { deleteOrder, updateOrderStatus } from "../../services/orderService";
import { cn, formatDateTime, shortId, whatsappLink } from "../../utils/format";
import Button from "../../components/ui/Button";
import Icon from "../../components/ui/Icon";

/** Body of the order modal: customer, items, totals and status controls. */
export default function OrderDetails({ order, onDeleted }) {
  const { price, settings } = useStore();
  const [busy, setBusy] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState("");

  const setStatus = async (status) => {
    if (status === order.status) return;
    setBusy(status);
    setError("");
    try {
      await updateOrderStatus(order.id, status);
    } catch (err) {
      console.error(err);
      setError("Could not update status.");
    } finally {
      setBusy("");
    }
  };

  const remove = async () => {
    setBusy("delete");
    try {
      await deleteOrder(order.id);
      onDeleted();
    } catch (err) {
      console.error(err);
      setError("Could not delete order.");
      setBusy("");
    }
  };

  const c = order.customer || {};
  const message = `Hi ${c.name || ""}, this is ${settings.storeName} about your order ${shortId(order.id)}.`;

  return (
    <div className="space-y-6">
      <div>
        <p className="mb-2 text-xs font-medium uppercase tracking-wider text-stone-500">Status</p>
        <div className="flex flex-wrap gap-2">
          {ORDER_STATUSES.map((s) => (
            <button
              key={s.value}
              type="button"
              disabled={Boolean(busy)}
              onClick={() => setStatus(s.value)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-60",
                order.status === s.value
                  ? "border-ink bg-ink text-white"
                  : "border-stone-300 text-stone-600 hover:border-stone-400 hover:text-ink"
              )}
            >
              {order.status === s.value && <Icon name="check" className="h-3.5 w-3.5" />}
              {s.label}
            </button>
          ))}
        </div>
        {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
      </div>

      <div className="grid gap-4 rounded-xl bg-stone-50 p-4 text-sm sm:grid-cols-2">
        <div>
          <p className="text-xs text-stone-500">Customer</p>
          <p className="mt-0.5 font-medium">{c.name}</p>
          <p className="text-stone-600">{c.phone}</p>
        </div>
        <div>
          <p className="text-xs text-stone-500">Delivery address</p>
          <p className="mt-0.5 text-stone-700">
            {c.address}
            {c.city ? `, ${c.city}` : ""}
          </p>
        </div>
        {order.note && (
          <div className="sm:col-span-2">
            <p className="text-xs text-stone-500">Note</p>
            <p className="mt-0.5 text-stone-700">{order.note}</p>
          </div>
        )}
        <div className="sm:col-span-2">
          <p className="text-xs text-stone-500">Placed</p>
          <p className="mt-0.5 text-stone-700">{formatDateTime(order.createdAt)}</p>
        </div>
      </div>

      <div>
        <p className="mb-2 text-xs font-medium uppercase tracking-wider text-stone-500">Items</p>
        <ul className="divide-y divide-stone-100 rounded-xl border border-stone-200">
          {order.items?.map((it, i) => (
            <li key={i} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
              <div className="min-w-0">
                <p className="truncate font-medium">{it.name}</p>
                <p className="text-xs text-stone-500">
                  {it.size ? `Size ${it.size} · ` : ""}
                  {it.qty} × {price(it.price)}
                </p>
              </div>
              <p className="shrink-0 font-medium tabular-nums">{price(it.price * it.qty)}</p>
            </li>
          ))}
        </ul>
        <dl className="mt-3 space-y-1.5 px-1 text-sm">
          <div className="flex justify-between text-stone-600">
            <dt>Subtotal</dt>
            <dd className="tabular-nums">{price(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between text-stone-600">
            <dt>Delivery</dt>
            <dd className="tabular-nums">{order.shipping ? price(order.shipping) : "Free"}</dd>
          </div>
          <div className="flex justify-between font-semibold">
            <dt>Total</dt>
            <dd className="tabular-nums">{price(order.total)}</dd>
          </div>
        </dl>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-5">
        {confirmDelete ? (
          <div className="flex items-center gap-2">
            <span className="text-sm text-stone-600">Delete this order?</span>
            <Button size="sm" variant="danger" onClick={remove} loading={busy === "delete"}>
              Delete
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setConfirmDelete(false)}>
              Keep
            </Button>
          </div>
        ) : (
          <Button size="sm" variant="ghost" className="text-red-600 hover:bg-red-50 hover:text-red-700" onClick={() => setConfirmDelete(true)}>
            <Icon name="trash" className="h-4 w-4" /> Delete
          </Button>
        )}
        {c.phone && (
          <Button size="sm" variant="whatsapp" href={whatsappLink(toIntl(c.phone), message)} target="_blank" rel="noreferrer">
            <Icon name="chat" className="h-4 w-4" /> Message customer
          </Button>
        )}
      </div>
    </div>
  );
}

/** 03001234567 -> 923001234567 (Pakistan local format); otherwise digits as given. */
function toIntl(phone) {
  const d = String(phone).replace(/\D/g, "");
  return d.startsWith("0") ? `92${d.slice(1)}` : d;
}

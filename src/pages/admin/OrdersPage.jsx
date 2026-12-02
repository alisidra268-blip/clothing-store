import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useStore } from "../../context/StoreContext";
import useOrders from "../../hooks/useOrders";
import { ORDER_STATUSES } from "../../config/site";
import { cn, formatDateTime, shortId } from "../../utils/format";
import { Input } from "../../components/ui/Form";
import Icon from "../../components/ui/Icon";
import Modal from "../../components/ui/Modal";
import Spinner from "../../components/ui/Spinner";
import EmptyState from "../../components/ui/EmptyState";
import PageHeader from "../../features/admin/PageHeader";
import OrderStatusBadge from "../../features/admin/OrderStatusBadge";
import OrderDetails from "../../features/admin/OrderDetails";

export default function OrdersPage() {
  const { price } = useStore();
  const { orders, loading, error } = useOrders();
  const [params, setParams] = useSearchParams();
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");

  const openId = params.get("open");
  const openOrder = orders.find((o) => o.id === openId);
  const setOpen = (id) => setParams(id ? { open: id } : {}, { replace: true });

  const counts = useMemo(() => {
    const c = { all: orders.length };
    orders.forEach((o) => {
      c[o.status] = (c[o.status] || 0) + 1;
    });
    return c;
  }, [orders]);

  const list = useMemo(() => {
    const term = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (status !== "all" && o.status !== status) return false;
      if (!term) return true;
      const hay = `${o.id} ${o.customer?.name} ${o.customer?.phone} ${o.customer?.city}`.toLowerCase();
      return hay.includes(term);
    });
  }, [orders, status, search]);

  const tabs = [{ value: "all", label: "All" }, ...ORDER_STATUSES];

  return (
    <>
      <PageHeader title="Orders" description="Confirm, ship and track every order." />

      {error && <p className="mb-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <div className="rounded-2xl border border-stone-200 bg-white">
        <div className="scrollbar-none flex gap-1 overflow-x-auto border-b border-stone-100 px-4 pt-3">
          {tabs.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => setStatus(t.value)}
              className={cn(
                "-mb-px flex shrink-0 items-center gap-2 border-b-2 px-3 pb-3 text-sm transition-colors",
                status === t.value ? "border-ink font-medium text-ink" : "border-transparent text-stone-500 hover:text-ink"
              )}
            >
              {t.label}
              <span className="rounded-full bg-stone-100 px-1.5 text-xs tabular-nums text-stone-600">{counts[t.value] || 0}</span>
            </button>
          ))}
        </div>

        <div className="border-b border-stone-100 p-4">
          <div className="relative max-w-sm">
            <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, phone, city or order #"
              className="pl-9"
            />
          </div>
        </div>

        {loading ? (
          <div className="grid place-items-center py-16">
            <Spinner className="h-6 w-6 text-stone-400" />
          </div>
        ) : list.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="text-left text-xs text-stone-500">
                <tr className="border-b border-stone-100">
                  <th className="px-5 py-3 font-medium">Order</th>
                  <th className="px-5 py-3 font-medium">Customer</th>
                  <th className="px-5 py-3 font-medium">Items</th>
                  <th className="px-5 py-3 font-medium">Placed</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 text-right font-medium">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {list.map((o) => (
                  <tr key={o.id} onClick={() => setOpen(o.id)} className="cursor-pointer hover:bg-stone-50">
                    <td className="px-5 py-3.5 font-medium">{shortId(o.id)}</td>
                    <td className="px-5 py-3.5">
                      <p>{o.customer?.name}</p>
                      <p className="text-xs text-stone-500">
                        {o.customer?.phone} · {o.customer?.city}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-stone-600">
                      {o.items?.reduce((n, it) => n + (Number(it.qty) || 0), 0)} items
                    </td>
                    <td className="px-5 py-3.5 text-stone-600">{formatDateTime(o.createdAt)}</td>
                    <td className="px-5 py-3.5">
                      <OrderStatusBadge status={o.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right font-medium tabular-nums">{price(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon="clipboard"
            title={orders.length ? "No matching orders" : "No orders yet"}
            description={orders.length ? "Try another status or search." : "New orders from your store will appear here."}
          />
        )}
      </div>

      <Modal
        open={Boolean(openOrder)}
        onClose={() => setOpen(null)}
        title={openOrder ? `Order ${shortId(openOrder.id)}` : ""}
        description={openOrder ? `${price(openOrder.total)} · ${openOrder.items?.length || 0} line items` : ""}
      >
        {openOrder && <OrderDetails order={openOrder} onDeleted={() => setOpen(null)} />}
      </Modal>
    </>
  );
}

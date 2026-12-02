import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useStore } from "../../context/StoreContext";
import { useAuth } from "../../context/AuthContext";
import useOrders from "../../hooks/useOrders";
import { LOW_STOCK_LIMIT, ORDER_STATUSES } from "../../config/site";
import { formatDate, shortId } from "../../utils/format";
import Button from "../../components/ui/Button";
import Icon from "../../components/ui/Icon";
import Badge from "../../components/ui/Badge";
import Spinner from "../../components/ui/Spinner";
import ProductImage from "../../components/shared/ProductImage";
import PageHeader from "../../features/admin/PageHeader";
import Card from "../../features/admin/Card";
import StatCard from "../../features/admin/StatCard";
import RevenueChart from "../../features/admin/RevenueChart";
import OrderStatusBadge from "../../features/admin/OrderStatusBadge";

const DAY = 24 * 60 * 60 * 1000;

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

export default function OverviewPage() {
  const { products, price } = useStore();
  const { user } = useAuth();
  const { orders, loading, error } = useOrders();

  const stats = useMemo(() => {
    const valid = orders.filter((o) => o.status !== "cancelled");
    const revenue = valid.reduce((s, o) => s + (Number(o.total) || 0), 0);
    const since = Date.now() - 30 * DAY;
    const revenue30 = valid.filter((o) => o.createdAt >= since).reduce((s, o) => s + (Number(o.total) || 0), 0);
    const byStatus = Object.fromEntries(ORDER_STATUSES.map((s) => [s.value, 0]));
    orders.forEach((o) => {
      byStatus[o.status] = (byStatus[o.status] || 0) + 1;
    });

    const sold = new Map();
    valid.forEach((o) =>
      o.items?.forEach((it) => {
        const key = it.productId || it.name;
        const prev = sold.get(key) || { name: it.name, productId: it.productId, qty: 0, revenue: 0 };
        prev.qty += Number(it.qty) || 0;
        prev.revenue += (Number(it.qty) || 0) * (Number(it.price) || 0);
        sold.set(key, prev);
      })
    );

    return {
      revenue,
      revenue30,
      validCount: valid.length,
      avg: valid.length ? revenue / valid.length : 0,
      byStatus,
      topProducts: [...sold.values()].sort((a, b) => b.qty - a.qty).slice(0, 5),
    };
  }, [orders]);

  const lowStock = products
    .filter((p) => Number(p.stock) <= LOW_STOCK_LIMIT)
    .sort((a, b) => a.stock - b.stock)
    .slice(0, 5);
  const productById = Object.fromEntries(products.map((p) => [p.id, p]));
  const name = user?.email?.split("@")[0];

  if (loading) {
    return (
      <div className="grid min-h-[50vh] place-items-center">
        <Spinner className="h-6 w-6 text-stone-400" />
      </div>
    );
  }

  return (
    <>
      <PageHeader
        title={`${greeting()}${name ? `, ${name}` : ""}`}
        description="Here’s what’s happening in your store."
        actions={
          <>
            <Button to="/admin/orders" variant="secondary">
              View orders
            </Button>
            <Button to="/admin/products?new=1">
              <Icon name="plus" className="h-4 w-4" /> Add product
            </Button>
          </>
        }
      />

      {error && <p className="mb-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total revenue" value={price(stats.revenue)} hint={`${price(stats.revenue30)} in the last 30 days`} icon="wallet" />
        <StatCard
          label="Orders"
          value={orders.length}
          hint={stats.byStatus.new ? `${stats.byStatus.new} new, waiting for you` : "No new orders"}
          icon="clipboard"
        />
        <StatCard label="Average order" value={price(stats.avg)} hint={`Across ${stats.validCount} orders`} icon="trend" />
        <StatCard
          label="Products"
          value={products.length}
          hint={lowStock.length ? `${lowStock.length} low on stock` : "Stock looks healthy"}
          icon="box"
        />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card title="Revenue · last 14 days" className="xl:col-span-2">
          <RevenueChart orders={orders} />
        </Card>

        <Card title="Orders by status">
          <ul className="space-y-3">
            {ORDER_STATUSES.map((s) => {
              const count = stats.byStatus[s.value] || 0;
              const pct = orders.length ? (count / orders.length) * 100 : 0;
              return (
                <li key={s.value}>
                  <div className="flex items-center justify-between text-sm">
                    <OrderStatusBadge status={s.value} />
                    <span className="tabular-nums text-stone-600">{count}</span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-stone-100">
                    <div className="h-full rounded-full bg-stone-400" style={{ width: `${pct}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card
          title="Recent orders"
          className="xl:col-span-2"
          bodyClassName="p-0"
          action={
            <Link to="/admin/orders" className="text-xs font-medium text-brand hover:underline">
              See all
            </Link>
          }
        >
          {orders.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-sm">
                <thead className="text-left text-xs text-stone-500">
                  <tr className="border-b border-stone-100">
                    <th className="px-5 py-3 font-medium">Order</th>
                    <th className="px-5 py-3 font-medium">Customer</th>
                    <th className="px-5 py-3 font-medium">Date</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 text-right font-medium">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {orders.slice(0, 6).map((o) => (
                    <tr key={o.id} className="hover:bg-stone-50">
                      <td className="px-5 py-3">
                        <Link to={`/admin/orders?open=${o.id}`} className="font-medium hover:underline">
                          {shortId(o.id)}
                        </Link>
                      </td>
                      <td className="px-5 py-3">
                        <p>{o.customer?.name}</p>
                        <p className="text-xs text-stone-500">{o.customer?.city}</p>
                      </td>
                      <td className="px-5 py-3 text-stone-600">{formatDate(o.createdAt)}</td>
                      <td className="px-5 py-3">
                        <OrderStatusBadge status={o.status} />
                      </td>
                      <td className="px-5 py-3 text-right font-medium tabular-nums">{price(o.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="px-5 py-10 text-center text-sm text-stone-500">No orders yet.</p>
          )}
        </Card>

        <div className="space-y-6">
          <Card title="Best sellers" bodyClassName="py-3">
            {stats.topProducts.length ? (
              <ol className="divide-y divide-stone-100">
                {stats.topProducts.map((t, i) => {
                  const p = productById[t.productId];
                  return (
                    <li key={t.productId || t.name} className="flex items-center gap-3 py-2.5">
                      <span className="w-4 text-xs text-stone-400">{i + 1}</span>
                      <ProductImage src={p?.images?.[0]} name={t.name} tone={p?.tone} className="h-10 w-8 shrink-0" rounded="rounded-md" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{t.name}</p>
                        <p className="text-xs text-stone-500">{price(t.revenue)}</p>
                      </div>
                      <span className="text-sm tabular-nums text-stone-600">{t.qty} sold</span>
                    </li>
                  );
                })}
              </ol>
            ) : (
              <p className="py-6 text-center text-sm text-stone-500">No sales yet.</p>
            )}
          </Card>

          <Card
            title="Low stock"
            bodyClassName="py-3"
            action={
              <Link to="/admin/products" className="text-xs font-medium text-brand hover:underline">
                Manage
              </Link>
            }
          >
            {lowStock.length ? (
              <ul className="divide-y divide-stone-100">
                {lowStock.map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-3 py-2.5">
                    <p className="truncate text-sm">{p.name}</p>
                    {Number(p.stock) <= 0 ? (
                      <Badge tone="red">Out of stock</Badge>
                    ) : (
                      <Badge tone="amber">{p.stock} left</Badge>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="flex items-center justify-center gap-2 py-6 text-sm text-stone-500">
                <Icon name="check" className="h-4 w-4 text-emerald-600" /> All products well stocked
              </p>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}

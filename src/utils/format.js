export function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

export function formatPrice(value, currency = "Rs") {
  const n = Number(value) || 0;
  return `${currency} ${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
}

export function formatDate(ts) {
  if (!ts) return "—";
  return new Date(ts).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function formatDateTime(ts) {
  if (!ts) return "—";
  return new Date(ts).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function shortId(id = "") {
  return `#${String(id).slice(-6).toUpperCase()}`;
}

/** Price the customer actually pays. */
export function effectivePrice(product) {
  const sale = Number(product?.salePrice);
  const price = Number(product?.price) || 0;
  return sale > 0 && sale < price ? sale : price;
}

export function isOnSale(product) {
  return effectivePrice(product) < (Number(product?.price) || 0);
}

export function discountPercent(product) {
  const price = Number(product?.price) || 0;
  if (!isOnSale(product) || !price) return 0;
  return Math.round(((price - effectivePrice(product)) / price) * 100);
}

export function calcShipping(subtotal, settings) {
  if (!subtotal) return 0;
  const threshold = Number(settings.freeShippingThreshold) || 0;
  if (threshold && subtotal >= threshold) return 0;
  return Number(settings.shippingFee) || 0;
}

export function whatsappLink(number, text = "") {
  const digits = String(number || "").replace(/\D/g, "");
  const query = text ? `?text=${encodeURIComponent(text)}` : "";
  return `https://wa.me/${digits}${query}`;
}

export function buildOrderMessage({ storeName, orderId, order, currency }) {
  const lines = [
    `New order for ${storeName}`,
    orderId ? `Order: ${shortId(orderId)}` : null,
    "",
    ...order.items.map(
      (it) => `• ${it.name}${it.size ? ` (${it.size})` : ""} × ${it.qty} — ${formatPrice(it.price * it.qty, currency)}`
    ),
    "",
    `Subtotal: ${formatPrice(order.subtotal, currency)}`,
    `Delivery: ${order.shipping ? formatPrice(order.shipping, currency) : "Free"}`,
    `Total: ${formatPrice(order.total, currency)}`,
    "",
    `Name: ${order.customer.name}`,
    `Phone: ${order.customer.phone}`,
    `Address: ${order.customer.address}, ${order.customer.city}`,
    order.note ? `Note: ${order.note}` : null,
  ];
  return lines.filter((l) => l !== null).join("\n");
}

import { useStore } from "../../context/StoreContext";
import Icon from "../../components/ui/Icon";

export default function ServicePerks() {
  const { settings, price } = useStore();
  const perks = [
    {
      icon: "truck",
      title: "Fast delivery",
      text: settings.freeShippingThreshold
        ? `Free over ${price(settings.freeShippingThreshold)}`
        : "Nationwide shipping",
    },
    { icon: "wallet", title: "Cash on delivery", text: "Pay when it arrives" },
    { icon: "chat", title: "Order on WhatsApp", text: "Quick help, real people" },
    { icon: "refresh", title: "Easy exchange", text: "Within 7 days" },
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6">
      <div className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-stone-200 bg-stone-200 lg:grid-cols-4">
        {perks.map((p) => (
          <div key={p.title} className="flex items-center gap-3 bg-paper p-4 sm:p-5">
            <Icon name={p.icon} className="h-5 w-5 shrink-0 text-brand" />
            <div className="min-w-0">
              <p className="text-sm font-medium text-ink">{p.title}</p>
              <p className="truncate text-xs text-stone-500">{p.text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

import { cn } from "../../utils/format";

export default function Card({ title, action, className, bodyClassName, children }) {
  return (
    <section className={cn("rounded-2xl border border-stone-200 bg-white", className)}>
      {(title || action) && (
        <header className="flex items-center justify-between gap-3 border-b border-stone-100 px-5 py-4">
          <h2 className="text-sm font-semibold text-ink">{title}</h2>
          {action}
        </header>
      )}
      <div className={cn("p-5", bodyClassName)}>{children}</div>
    </section>
  );
}

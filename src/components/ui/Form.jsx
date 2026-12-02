import { cn } from "../../utils/format";

const base =
  "w-full rounded-lg border border-stone-300 bg-white px-3 text-sm text-ink placeholder:text-stone-400 " +
  "transition focus:border-ink focus:outline-none focus:ring-2 focus:ring-ink/10 disabled:bg-stone-50";

export function Field({ label, hint, error, htmlFor, className, children }) {
  return (
    <div className={cn("space-y-1.5", className)}>
      {label && (
        <label htmlFor={htmlFor} className="block text-sm font-medium text-stone-700">
          {label}
        </label>
      )}
      {children}
      {error ? (
        <p className="text-xs text-red-600">{error}</p>
      ) : (
        hint && <p className="text-xs text-stone-500">{hint}</p>
      )}
    </div>
  );
}

export function Input({ className, ...props }) {
  return <input className={cn(base, "h-10", className)} {...props} />;
}

export function Textarea({ className, rows = 4, ...props }) {
  return <textarea rows={rows} className={cn(base, "py-2", className)} {...props} />;
}

export function Select({ className, children, ...props }) {
  return (
    <select className={cn(base, "h-10 pr-8", className)} {...props}>
      {children}
    </select>
  );
}

export function Checkbox({ label, className, ...props }) {
  return (
    <label className={cn("inline-flex cursor-pointer items-center gap-2 text-sm text-stone-700", className)}>
      <input type="checkbox" className="h-4 w-4 rounded border-stone-300 accent-ink" {...props} />
      {label}
    </label>
  );
}

import { Link } from "react-router-dom";
import { cn } from "../../utils/format";
import Spinner from "./Spinner";

const VARIANTS = {
  primary: "bg-ink text-white hover:bg-ink/85",
  brand: "bg-brand text-white hover:bg-brand-dark",
  secondary: "border border-stone-300 bg-white text-ink hover:border-stone-400 hover:bg-stone-50",
  ghost: "text-stone-600 hover:bg-stone-100 hover:text-ink",
  danger: "bg-red-600 text-white hover:bg-red-700",
  whatsapp: "bg-[#1f8f4e] text-white hover:bg-[#187a41]",
};

const SIZES = {
  sm: "h-8 px-3 text-xs",
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-6 text-sm",
  icon: "h-9 w-9",
};

export default function Button({
  variant = "primary",
  size = "md",
  to,
  href,
  loading = false,
  disabled,
  className,
  children,
  ...props
}) {
  const classes = cn(
    "inline-flex shrink-0 items-center justify-center gap-2 rounded-lg font-medium transition-colors",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
    "disabled:pointer-events-none disabled:opacity-50",
    VARIANTS[variant],
    SIZES[size],
    className
  );

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }
  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {children}
      </a>
    );
  }
  return (
    <button type="button" className={classes} disabled={disabled || loading} {...props}>
      {loading && <Spinner className="h-4 w-4" />}
      {children}
    </button>
  );
}

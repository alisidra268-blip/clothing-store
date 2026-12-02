import { useId } from "react";
import { Link } from "react-router-dom";
import { cn } from "../../utils/format";

/** Crescent moon + star badge. Also used as the favicon (public/favicon.svg). */
export function LogoMark({ light = false, className = "h-9 w-9" }) {
  const maskId = useId();
  return (
    <svg viewBox="0 0 32 32" className={cn("shrink-0", className)} aria-hidden="true">
      <rect width="32" height="32" rx="9" fill={light ? "#faf8f5" : "#1a1714"} />
      <mask id={maskId}>
        <rect width="32" height="32" fill="white" />
        <circle cx="19.5" cy="13.5" r="7.5" fill="black" />
      </mask>
      <circle cx="16" cy="16.5" r="9" fill={light ? "#1a1714" : "#faf8f5"} mask={`url(#${maskId})`} />
      <path d="M23.2 7.2l.85 2.05 2.05.85-2.05.85-.85 2.05-.85-2.05-2.05-.85 2.05-.85z" fill="#c8754f" />
    </svg>
  );
}

export default function Logo({ name = "", to = "/", light = false, className }) {
  const [first, ...rest] = name.trim().split(/\s+/);
  const second = rest.join(" ");

  return (
    <Link to={to} className={cn("inline-flex min-w-0 items-center gap-2.5", className)} aria-label={name}>
      <LogoMark light={light} />
      <span className={cn("flex min-w-0 flex-col leading-none", light ? "text-white" : "text-ink")}>
        <span className="truncate font-display text-[1.35rem] font-semibold tracking-tight">{first}</span>
        {second && (
          <span className={cn("mt-1 truncate text-[0.6rem] font-semibold uppercase tracking-[0.32em]", light ? "text-white/60" : "text-stone-500")}>
            {second}
          </span>
        )}
      </span>
    </Link>
  );
}

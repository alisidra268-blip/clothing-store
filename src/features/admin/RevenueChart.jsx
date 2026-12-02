import { useEffect, useMemo, useRef, useState } from "react";
import { useStore } from "../../context/StoreContext";
import { cn } from "../../utils/format";

const DAY = 24 * 60 * 60 * 1000;
const HEIGHT = 220;
const PAD = { top: 12, right: 8, bottom: 26, left: 52 };

function startOfDay(ts) {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function niceMax(v) {
  if (v <= 0) return 1000;
  const mag = 10 ** Math.floor(Math.log10(v));
  const step = [1, 2, 2.5, 5, 10].find((s) => s * mag >= v / 4) * mag;
  return Math.ceil(v / step) * step;
}

function compact(n) {
  if (n >= 1_000_000) return `${+(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1000) return `${+(n / 1000).toFixed(1)}k`;
  return String(n);
}

/** Bar path with 4px rounded top corners, square at the baseline. */
function barPath(x, y, w, h) {
  const r = Math.min(4, w / 2, h);
  return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`;
}

/** Daily revenue (non-cancelled orders) for the last `days` days. */
export default function RevenueChart({ orders, days = 14 }) {
  const { price } = useStore();
  const wrapRef = useRef(null);
  const [width, setWidth] = useState(600);
  const [hover, setHover] = useState(null);
  const [view, setView] = useState("chart");

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, [view]);

  const data = useMemo(() => {
    const today = startOfDay(Date.now());
    const buckets = Array.from({ length: days }, (_, i) => ({ day: today - (days - 1 - i) * DAY, total: 0, count: 0 }));
    orders.forEach((o) => {
      if (o.status === "cancelled") return;
      const b = buckets.find((x) => x.day === startOfDay(o.createdAt));
      if (b) {
        b.total += Number(o.total) || 0;
        b.count += 1;
      }
    });
    return buckets;
  }, [orders, days]);

  const max = niceMax(Math.max(...data.map((d) => d.total)));
  const innerW = Math.max(100, width - PAD.left - PAD.right);
  const innerH = HEIGHT - PAD.top - PAD.bottom;
  const band = innerW / data.length;
  const barW = Math.max(4, Math.min(28, band * 0.6));
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max);
  const y = (v) => PAD.top + innerH - (v / max) * innerH;
  const label = (ts, opts) => new Date(ts).toLocaleDateString("en-GB", opts);

  return (
    <div>
      <div className="mb-3 flex justify-end gap-1 text-xs">
        {["chart", "table"].map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => setView(v)}
            className={cn(
              "rounded-md px-2.5 py-1 capitalize",
              view === v ? "bg-stone-100 font-medium text-ink" : "text-stone-500 hover:text-ink"
            )}
          >
            {v}
          </button>
        ))}
      </div>

      {view === "table" ? (
        <div className="max-h-[220px] overflow-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-white text-left text-xs text-stone-500">
              <tr>
                <th className="py-2 font-medium">Date</th>
                <th className="py-2 text-right font-medium">Orders</th>
                <th className="py-2 text-right font-medium">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {[...data].reverse().map((d) => (
                <tr key={d.day}>
                  <td className="py-2">{label(d.day, { weekday: "short", day: "numeric", month: "short" })}</td>
                  <td className="py-2 text-right tabular-nums">{d.count}</td>
                  <td className="py-2 text-right tabular-nums">{price(d.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div ref={wrapRef} className="relative" onMouseLeave={() => setHover(null)}>
          <svg width={width} height={HEIGHT} role="img" aria-label={`Daily revenue for the last ${days} days`}>
            {ticks.map((t) => (
              <g key={t}>
                <line
                  x1={PAD.left}
                  x2={width - PAD.right}
                  y1={y(t)}
                  y2={y(t)}
                  stroke="currentColor"
                  className={t === 0 ? "text-stone-300" : "text-stone-100"}
                />
                <text x={PAD.left - 10} y={y(t)} dy="0.32em" textAnchor="end" className="fill-stone-400 text-[11px]">
                  {compact(t)}
                </text>
              </g>
            ))}

            {data.map((d, i) => {
              const cx = PAD.left + band * i + band / 2;
              const h = Math.max(0, (d.total / max) * innerH);
              const showLabel = data.length <= 7 || i % 2 === (data.length - 1) % 2;
              return (
                <g key={d.day}>
                  {h > 0 && (
                    <path
                      d={barPath(cx - barW / 2, y(d.total), barW, h)}
                      className={cn("transition-colors", hover === i || hover === null ? "fill-brand" : "fill-brand/35")}
                    />
                  )}
                  {showLabel && (
                    <text x={cx} y={HEIGHT - 8} textAnchor="middle" className="fill-stone-400 text-[11px]">
                      {label(d.day, { day: "numeric", month: "short" })}
                    </text>
                  )}
                  {/* Hit target: the full column, larger than the bar */}
                  <rect
                    x={PAD.left + band * i}
                    y={PAD.top}
                    width={band}
                    height={innerH}
                    fill="transparent"
                    onMouseEnter={() => setHover(i)}
                    onFocus={() => setHover(i)}
                    tabIndex={0}
                    aria-label={`${label(d.day, { day: "numeric", month: "short" })}: ${price(d.total)}`}
                  />
                </g>
              );
            })}
          </svg>

          {hover !== null && (
            <div
              className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs shadow-lg"
              style={{
                left: Math.min(Math.max(PAD.left + band * hover + band / 2, 70), width - 70),
                top: Math.max(y(data[hover].total) - 8, 56),
              }}
            >
              <p className="font-medium text-ink">
                {label(data[hover].day, { weekday: "short", day: "numeric", month: "short" })}
              </p>
              <p className="mt-0.5 text-stone-600">
                <span className="font-semibold text-ink">{price(data[hover].total)}</span> · {data[hover].count}{" "}
                {data[hover].count === 1 ? "order" : "orders"}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

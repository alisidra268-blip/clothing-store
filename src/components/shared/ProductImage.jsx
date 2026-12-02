import { useState } from "react";
import { cn } from "../../utils/format";

/** Product photo with a soft coloured placeholder when no photo exists or it fails to load. */
export default function ProductImage({ src, name = "", tone, className, rounded = "rounded-xl" }) {
  const [failed, setFailed] = useState(false);
  const showImage = src && !failed;

  return (
    <div
      className={cn("relative overflow-hidden bg-sand", rounded, className)}
      style={!showImage && tone ? { backgroundColor: tone } : undefined}
    >
      {showImage ? (
        <img
          src={src}
          alt={name}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center p-3">
          <span className="font-display text-[clamp(1rem,4vw,2.5rem)] leading-none text-ink/25 select-none">
            {name
              .split(" ")
              .slice(0, 2)
              .map((w) => w[0])
              .join("")}
          </span>
        </div>
      )}
    </div>
  );
}

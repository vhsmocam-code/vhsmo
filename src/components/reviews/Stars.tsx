import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Display-only stars, fractional (4.7 fills 70% of the fifth star's row).
 * tone "dark": solid Kodak on Darkroom, which already contrasts.
 * tone "light": Kodak with a thin Darkroom outline - plain yellow on white
 * is unreadable.
 */
export function Stars({
  value,
  size = "md",
  tone = "dark",
  className,
}: {
  value: number;
  size?: "sm" | "md" | "lg";
  tone?: "dark" | "light";
  className?: string;
}) {
  const dim = size === "lg" ? "size-6" : size === "sm" ? "size-3.5" : "size-4.5";
  const filledCls = tone === "dark" ? "fill-kodak stroke-kodak" : "fill-kodak stroke-darkroom";
  const emptyCls = tone === "dark" ? "fill-halide/15 stroke-transparent" : "fill-transparent stroke-darkroom/25";
  const row = (filled: boolean) => (
    <span className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} strokeWidth={1.6} className={cn(dim, "shrink-0", filled ? filledCls : emptyCls)} />
      ))}
    </span>
  );

  return (
    <span role="img" aria-label={`${value} out of 5 stars`} className={cn("relative inline-flex", className)}>
      {row(false)}
      <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${(value / 5) * 100}%` }}>
        {row(true)}
      </span>
    </span>
  );
}

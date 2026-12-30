"use client";

import { useColor } from "@/lib/color-context";
import { cn } from "@/lib/utils";

/** The finishes as plain colour dots, for sections where the big camera already shows the pick. */
export function FinishDots({ className }: { className?: string }) {
  const { variants, variant, color, setColor } = useColor();
  if (!variant) return null;
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div role="group" aria-label="Finish" className="-ml-1.5 flex">
        {variants.map((v) => (
          <button
            key={v.id}
            type="button"
            onClick={() => setColor(v.id)}
            aria-pressed={v.id === color}
            aria-label={v.stock <= 0 ? `${v.color}, sold out` : v.color}
            className="group grid size-12 place-items-center rounded-full"
          >
            <span
              className={cn(
                "size-8 rounded-full border-[3px] border-overexpose transition-shadow duration-200",
                v.id === color ? "shadow-[0_0_0_3px_var(--color-darkroom)]" : "shadow-[0_0_0_1px_rgba(42,36,34,0.45)] group-hover:shadow-[0_0_0_2px_var(--color-darkroom)]",
              )}
              style={{ backgroundColor: v.swatch }}
            />
          </button>
        ))}
      </div>
      <p aria-live="polite" className="text-lg font-bold">{variant.color}{variant.stock <= 0 && <span className="font-medium">, sold out</span>}</p>
    </div>
  );
}

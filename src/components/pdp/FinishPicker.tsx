"use client";

import Image from "next/image";
import { useColor } from "@/lib/color-context";
import { stageFor } from "@/lib/pdp";
import { cn } from "@/lib/utils";

/** The finishes as little cameras with their names on. Sold-out ones stay pickable, so the page can offer Notify me. */
export function FinishPicker({ onDark = false }: { onDark?: boolean }) {
  const { variants, color, setColor } = useColor();
  return (
    <div role="group" aria-label="Finish" className="grid grid-cols-3 gap-2">
      {variants.map((v) => {
        const on = v.id === color;
        const out = v.stock <= 0;
        return (
          <button
            key={v.id}
            type="button"
            onClick={() => setColor(v.id)}
            aria-pressed={on}
            aria-label={out ? `${v.color}, sold out` : v.color}
            className={cn(
              "relative flex min-w-0 flex-col items-center gap-1 px-1 pb-1.5 pt-2 text-[0.6875rem] leading-tight min-[360px]:text-[0.8125rem] transition-[background-color,box-shadow] duration-200 sm:text-sm",
              on
                ? "bg-kodak font-bold text-darkroom shadow-[inset_0_0_0_2px_var(--color-darkroom)]"
                : onDark
                  ? "bg-overexpose font-medium text-darkroom hover:bg-halide"
                  : "bg-darkroom/[0.07] font-medium text-darkroom hover:bg-darkroom/[0.14]",
            )}
          >
            <span className={cn("relative block h-9 w-12", out && !on && "opacity-45")}>
              <Image src={stageFor(v).cut.front} alt="" fill sizes="64px" className="object-contain" />
            </span>
            <span className="max-w-full truncate">{v.color}</span>
            {out && <span className="absolute right-1 top-1 bg-darkroom px-1 text-[0.6875rem] font-bold text-overexpose">Sold out</span>}
          </button>
        );
      })}
    </div>
  );
}

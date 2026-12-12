import Image from "next/image";
import { Camera } from "lucide-react";
import type { PlannedShot } from "@/lib/products";
import { cn } from "@/lib/utils";

/**
 * A photo slot we haven't shot yet. Renders the real image once the planned
 * shot is marked `ready`; until then a dashed paper frame says what to shoot
 * and where the file goes, so swapping it in is a one-line change.
 */
export function ImagePlaceholder({
  shot,
  className,
  sizes = "(max-width: 1024px) 100vw, 50vw",
  tone = "light",
}: {
  shot: PlannedShot;
  className?: string;
  sizes?: string;
  tone?: "light" | "dark";
}) {
  if (shot.ready) {
    return (
      <div className={cn("relative overflow-hidden", className)}>
        <Image src={shot.src} alt={shot.alt} fill sizes={sizes} className="object-cover" />
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={shot.alt}
      className={cn(
        "relative flex flex-col items-center justify-center gap-2 overflow-hidden border-2 border-dashed p-4 text-center",
        tone === "light"
          ? "border-darkroom/20 bg-halide/50 text-darkroom/55"
          : "border-halide/20 bg-overexpose/[0.04] text-halide/55",
        className,
      )}
    >
      <Camera className="size-7 opacity-60" strokeWidth={1.5} />
      <span className="max-w-[16rem] text-sm font-semibold leading-snug">{shot.brief}</span>
      <span className="font-mono text-[0.7rem] opacity-60">{shot.src}</span>
    </div>
  );
}

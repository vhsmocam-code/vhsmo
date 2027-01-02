"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useColor } from "@/lib/color-context";
import { stageFor, type View } from "@/lib/pdp";
import { cn } from "@/lib/utils";
import s from "./pdp.module.css";

const VIEWS: { view: View; label: string }[] = [
  { view: "front", label: "Front" },
  { view: "back", label: "Back" },
  { view: "side", label: "Side" },
];

/**
 * The camera on its backdrop: three angles. It is a plain
 * sideways scroller, so swiping feels native; the thumbnails and the arrow
 * keys just scroll it.
 */
export function Stage() {
  const { variant } = useColor();
  const stage = stageFor(variant);
  const track = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);

  // A new finish starts from its front again.
  useEffect(() => {
    track.current?.scrollTo({ left: 0, behavior: "instant" });
  }, [variant?.id]);

  const go = (i: number) => {
    const t = track.current;
    const n = Math.max(0, Math.min(VIEWS.length - 1, i));
    if (t) t.scrollTo({ left: n * t.clientWidth, behavior: "smooth" });
  };

  const thumb = (i: number) =>
    cn(
      "relative size-11 shrink-0 overflow-hidden bg-overexpose transition-[outline-color] duration-150 outline-[3px] outline-offset-0 lg:size-14",
      at === i ? "outline outline-darkroom" : "outline outline-transparent hover:outline-darkroom/40",
      at === i && stage.tone === "light" && "outline-kodak",
    );

  return (
    <div className={cn("relative flex flex-col pt-16 sm:pt-20", s.stage)}>
      {/* The finish, handwritten behind the camera */}
      <div
        key={`w-${stage.bg}`}
        aria-hidden
        className={cn("font-marker pointer-events-none absolute inset-0 overflow-hidden font-normal leading-[0.72]", s.write)}
        style={{ color: stage.word }}
      >
        <span className={cn(s.word, "left-[3%] top-[4.75rem] lg:left-[5%] lg:top-24")} style={{ "--n": Math.max(5, stage.words[0].length) } as React.CSSProperties}>
          {stage.words[0]}
        </span>
        <span className={cn(s.word, "bottom-16 right-[3%] lg:bottom-24 lg:right-[3%]")} style={{ "--n": Math.max(5, stage.words[1].length) } as React.CSSProperties}>
          {stage.words[1]}
        </span>
      </div>

      <div
        ref={track}
        role="region"
        aria-label="Product photos"
        tabIndex={0}
        onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        onKeyDown={(e) => {
          if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
          e.preventDefault();
          go(at + (e.key === "ArrowRight" ? 1 : -1));
        }}
        className="no-scrollbar relative flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain"
      >
        {VIEWS.map(({ view, label }, i) => (
          <div key={view} className="relative h-full w-full shrink-0 snap-center snap-always px-6 pb-6 pt-7 lg:px-20 lg:pb-16 lg:pt-20">
            <div key={stage.bg} className={cn("relative h-full w-full", i === 0 && s.arrive)}>
              <Image
                src={stage.cut[view]}
                alt={`VHSMO Camera in ${variant?.color ?? "Cherry Red"}, ${label.toLowerCase()}`}
                fill
                priority={i === 0}
                loading={i === 0 ? undefined : "lazy"}
                sizes="(min-width: 1024px) 52vw, 100vw"
                className={cn("object-contain", s.shadow, view === "front" && "-rotate-3")}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="relative flex justify-center gap-2 pb-3 pt-1.5 lg:gap-2.5 lg:pb-8">
        {VIEWS.map(({ view, label }, i) => (
          <button key={view} type="button" onClick={() => go(i)} aria-label={`${label} view`} aria-current={at === i} className={thumb(i)}>
            <Image src={stage.cut[view]} alt="" fill sizes="64px" className="object-contain p-1" />
          </button>
        ))}
      </div>
    </div>
  );
}

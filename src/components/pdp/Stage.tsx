"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useColor } from "@/lib/color-context";
import { buyerPhotosFor, stageFor, type View } from "@/lib/pdp";
import { cn } from "@/lib/utils";
import s from "./pdp.module.css";

const VIEWS: { view: View; label: string }[] = [
  { view: "front", label: "Front" },
  { view: "back", label: "Back" },
  { view: "side", label: "Side" },
];

/**
 * The camera on its backdrop: three angles, then buyers' own photos. It is a
 * plain sideways scroller, so swiping feels native; the thumbnails and the
 * arrow keys just scroll it.
 */
export function Stage() {
  const { variant } = useColor();
  const stage = stageFor(variant);
  const photos = buyerPhotosFor(variant?.color ?? "");
  const total = VIEWS.length + photos.length;
  const track = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);

  // A new finish starts from its front again.
  useEffect(() => {
    track.current?.scrollTo({ left: 0, behavior: "instant" });
  }, [variant?.id]);

  const go = (i: number) => {
    const t = track.current;
    const n = Math.max(0, Math.min(total - 1, i));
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
        className={cn("font-marker pointer-events-none absolute inset-0 overflow-hidden font-normal leading-[0.72] transition-opacity duration-300", s.write, at >= VIEWS.length && "opacity-25")}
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
        {photos.map((p, i) => (
          <figure key={p.src} className="flex h-full w-full shrink-0 snap-center snap-always items-center justify-center [container-type:size]">
            <div
              className="relative w-[min(84cqw,calc(96cqh-3.25rem),33rem)] bg-overexpose p-2 text-darkroom shadow-[0.25rem_0.5rem_1.1rem_rgba(31,26,24,0.3)] sm:p-3"
              style={{ rotate: `${i % 2 ? -2 : 2}deg` }}
            >
              <div className="relative aspect-square">
                <Image src={p.src} alt={p.alt} fill sizes="(min-width: 1024px) 34rem, 80vw" className="object-cover" />
              </div>
              <figcaption className="flex justify-between gap-3 pt-2 text-[0.8125rem] font-medium leading-tight">
                <span className="truncate">@{p.handle}</span>
                <span className="shrink-0">{p.finish}</span>
              </figcaption>
            </div>
          </figure>
        ))}
      </div>

      <div className="relative flex justify-center gap-2 pb-3 pt-1.5 lg:gap-2.5 lg:pb-8">
        {VIEWS.map(({ view, label }, i) => (
          <button key={view} type="button" onClick={() => go(i)} aria-label={`${label} view`} aria-current={at === i} className={thumb(i)}>
            <Image src={stage.cut[view]} alt="" fill sizes="64px" className="object-contain p-1" />
          </button>
        ))}
        {photos.map((p, j) => (
          <button key={p.src} type="button" onClick={() => go(VIEWS.length + j)} aria-label={`Photo by @${p.handle}`} aria-current={at === VIEWS.length + j} className={thumb(VIEWS.length + j)}>
            <Image src={p.src} alt="" fill sizes="64px" className="object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}

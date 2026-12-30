"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { moments } from "@/lib/pdp";
import { cn } from "@/lib/utils";
import s from "./pdp.module.css";

const LAST = moments.length - 1;

/**
 * Photos the camera took, one at a time and edge to edge, with the headline
 * on top. A plain sideways scroller, so swiping feels native; the arrows just
 * scroll it. It never moves by itself.
 */
export function Moments() {
  const track = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  // Only what has been reached, plus the next one, is ever downloaded.
  const [reached, setReached] = useState(0);

  const go = (i: number) => {
    const t = track.current;
    if (t) t.scrollTo({ left: Math.max(0, Math.min(LAST, i)) * t.clientWidth, behavior: "smooth" });
  };

  return (
    <section id="moments" aria-labelledby="moments-title" className={cn("relative scroll-mt-16 overflow-hidden bg-darkroom-deep text-overexpose", s.wide)}>
      <div
        ref={track}
        role="region"
        aria-label="Photos taken on VHSMO"
        tabIndex={0}
        onScroll={(e) => {
          const i = Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth);
          setAt(i);
          setReached((r) => Math.max(r, i));
        }}
        onKeyDown={(e) => {
          if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
          e.preventDefault();
          go(at + (e.key === "ArrowRight" ? 1 : -1));
        }}
        className="no-scrollbar flex h-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain focus-visible:-outline-offset-4"
      >
        {moments.map((p, i) => (
          <div key={p.src} className="relative h-full w-full shrink-0 snap-center snap-always">
            {i <= reached + 1 && (
              <Image src={p.src} alt={p.alt} fill sizes="(max-width: 767px) 230vw, 100vw" className="object-cover" style={{ objectPosition: p.at }} />
            )}
          </div>
        ))}
      </div>

      <div className={cn("pointer-events-none absolute inset-x-0 bottom-0", s.fade)}>
        <div className="shell pb-6 lg:pb-9">
          <h2 id="moments-title" className="display text-[clamp(2.3rem,11.8vw,2.9rem)] sm:text-[clamp(2.9rem,6vw,5.6rem)] leading-[0.9]">
            The moments
            <br />
            your phone <span className="font-marker inline-block -rotate-3 font-normal text-kodak">ruins.</span>
          </h2>
          <div className="mt-6 flex items-center justify-between gap-5 lg:mt-7">
            <p className="text-[0.8125rem] font-medium min-[360px]:text-[0.9375rem] leading-snug lg:text-lg"><span className="inline-block">All shot on VHSMO.</span> <span className="inline-block">No filters.</span></p>
            <div className="pointer-events-auto flex shrink-0 items-center gap-2 lg:gap-3">
              <p aria-live="polite" className="mr-1 text-[0.9375rem] font-semibold tabular-nums lg:mr-3 lg:text-lg">
                <span className="sr-only">Photo </span>
                {at + 1} <span aria-hidden>/</span>
                <span className="sr-only"> of</span> {moments.length}
              </p>
              {([-1, 1] as const).map((dir) => (
                <button
                  key={dir}
                  type="button"
                  onClick={() => go(at + dir)}
                  aria-disabled={dir < 0 ? at === 0 : at === LAST}
                  aria-label={dir < 0 ? "Previous photo" : "Next photo"}
                  className="grid size-11 place-items-center rounded-full bg-overexpose text-2xl leading-none text-darkroom transition-[background-color,opacity] duration-200 hover:bg-kodak aria-disabled:opacity-40 aria-disabled:hover:bg-overexpose lg:size-14"
                >
                  <span aria-hidden className="-mt-1">{dir < 0 ? "‹" : "›"}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { moments } from "@/lib/pdp";
import { cn } from "@/lib/utils";
import s from "./pdp.module.css";

/** Photos the camera took, in one long strip. The labels jump to a part of it, and follow along when it is swiped. */
export function Moments() {
  const [on, setOn] = useState(0);
  const strip = useRef<HTMLDivElement>(null);

  const go = (i: number) => {
    const el = strip.current;
    const target = el?.querySelector<HTMLElement>(`[data-group="${i}"]`);
    if (el && target) el.scrollTo({ left: target.offsetLeft - parseFloat(getComputedStyle(el).paddingLeft), behavior: "smooth" });
  };
  const follow = () => {
    const el = strip.current;
    if (!el) return;
    const mid = el.scrollLeft + el.clientWidth * 0.4;
    let i = 0;
    el.querySelectorAll<HTMLElement>("[data-group]").forEach((g) => {
      if (g.offsetLeft <= mid) i = Number(g.dataset.group);
    });
    setOn(i);
  };

  return (
    <section aria-labelledby="moments-title" className="overflow-hidden bg-darkroom py-14 text-halide sm:py-20">
      <div className="shell">
        <h2 id="moments-title" className="display text-[clamp(2.9rem,7.6vw,6.6rem)] leading-[0.9] text-overexpose">
          The moments
          <br />
          your phone <span className="font-marker inline-block -rotate-3 font-normal text-kodak">ruins.</span>
        </h2>
        <div role="group" aria-label="Photos from" className="mt-7 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap lg:mt-9">
          {moments.map((m, i) => (
            <button
              key={m.title}
              type="button"
              onClick={() => go(i)}
              aria-pressed={on === i}
              className={cn(
                "min-h-12 px-4 text-base font-bold transition-colors duration-200 lg:px-6 lg:text-lg",
                on === i ? "bg-kodak text-darkroom" : "bg-overexpose/10 text-overexpose hover:bg-overexpose/20",
              )}
            >
              {m.title}
            </button>
          ))}
        </div>
        <p className="mt-5 text-[1.0625rem] font-medium text-overexpose" aria-live="polite">{moments[on]!.line}</p>
      </div>
      <div
        ref={strip}
        role="region"
        aria-label="Photos taken on VHSMO"
        tabIndex={0}
        onScroll={follow}
        className="no-scrollbar relative mt-5 flex snap-x scroll-px-[clamp(1.375rem,4vw,5rem)] gap-3 overflow-x-auto overscroll-x-contain px-[clamp(1.375rem,4vw,5rem)] lg:gap-5"
      >
        {moments.flatMap((m, g) =>
          m.photos.map((p, i) => (
            <div key={p.src} data-group={i === 0 ? g : undefined} className={cn("relative aspect-[4/3] shrink-0 snap-start overflow-hidden bg-overexpose/10", s.shot)}>
              <Image src={p.src} alt={p.alt} fill sizes="(min-width: 1024px) 45rem, 86vw" className="object-cover" />
            </div>
          )),
        )}
      </div>
      <p className="shell mt-5 text-sm text-halide/80">All shot on VHSMO. No filters.</p>
    </section>
  );
}

"use client";

import Image from "next/image";
import { useRef } from "react";
import { moments } from "@/lib/pdp";
import { cn } from "@/lib/utils";
import s from "./pdp.module.css";

/** Photos the camera took, in one long strip. Nothing else competes with them. */
export function Moments() {
  const strip = useRef<HTMLDivElement>(null);

  const step = (dir: 1 | -1) => {
    const el = strip.current;
    const [a, b] = el?.children ?? [];
    if (el && a && b) el.scrollBy({ left: dir * ((b as HTMLElement).offsetLeft - (a as HTMLElement).offsetLeft), behavior: "smooth" });
  };

  return (
    <section aria-labelledby="moments-title" className={cn("overflow-hidden bg-darkroom text-halide", s.roomy)}>
      <div className="shell flex items-end justify-between gap-8">
        <h2 id="moments-title" className="display text-[clamp(2.9rem,7.6vw,6.6rem)] leading-[0.9] text-overexpose">
          The moments
          <br />
          your phone <span className="font-marker inline-block -rotate-3 font-normal text-kodak">ruins.</span>
        </h2>
        <div className="hidden gap-3 pb-2 lg:flex">
          {([-1, 1] as const).map((dir) => (
            <button
              key={dir}
              type="button"
              onClick={() => step(dir)}
              aria-label={dir < 0 ? "Previous photos" : "More photos"}
              className="grid size-14 place-items-center rounded-full border-2 border-halide/40 text-2xl text-overexpose transition-colors hover:border-kodak hover:bg-kodak hover:text-darkroom"
            >
              <span aria-hidden>{dir < 0 ? "‹" : "›"}</span>
            </button>
          ))}
        </div>
      </div>
      <div
        ref={strip}
        role="region"
        aria-label="Photos taken on VHSMO"
        tabIndex={0}
        className={cn("no-scrollbar relative mt-10 flex snap-x gap-5 overflow-x-auto overscroll-x-contain lg:mt-16 lg:gap-8", s.strip)}
      >
        {moments.map((p) => (
          <div key={p.src} className={cn("relative aspect-[4/3] shrink-0 snap-start overflow-hidden bg-overexpose/10", s.shot)}>
            <Image src={p.src} alt={p.alt} fill sizes="(min-width: 1024px) 45rem, 86vw" className="object-cover" />
          </div>
        ))}
      </div>
      <p className="shell mt-7 text-[1.0625rem] text-halide/80 lg:mt-9">All shot on VHSMO. No filters.</p>
    </section>
  );
}

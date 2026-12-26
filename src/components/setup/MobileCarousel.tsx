"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { appGuide } from "@/lib/setup";
import { cn } from "@/lib/utils";
import s from "./AppShowcase.module.css";

/**
 * Phones and tablets: the four real app screens in a swipeable row. One
 * phone is centred and the next peeks in as a hint. Swiping is sideways, so
 * the page's own scroll is never captured. Dots and arrows do the same job
 * for anyone who would rather tap.
 */
export function MobileCarousel() {
  const screens = appGuide.tour;
  const n = screens.length;
  const track = useRef<HTMLUListElement>(null);
  const slides = useRef<(HTMLLIElement | null)[]>([]);
  const [index, setIndex] = useState(0);
  const raf = useRef(0);

  // The active slide is the one whose centre is nearest the track's centre.
  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const mid = el.scrollLeft + el.clientWidth / 2;
    let best = 0;
    let bestDist = Infinity;
    slides.current.forEach((sl, i) => {
      if (!sl) return;
      const d = Math.abs(sl.offsetLeft + sl.offsetWidth / 2 - mid);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    });
    setIndex(best);
  }, []);

  const onScroll = () => {
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(measure);
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const goTo = (i: number) => {
    const el = track.current;
    const sl = slides.current[Math.min(n - 1, Math.max(0, i))];
    if (!el || !sl) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({
      left: sl.offsetLeft + sl.offsetWidth / 2 - el.clientWidth / 2,
      behavior: reduce ? "auto" : "smooth",
    });
  };

  const screen = screens[index]!;

  return (
    <div role="region" aria-roledescription="carousel" aria-label="App screens">
      <div className="relative">
        {/* Glow that takes on the current screen's colour */}
        <div
          aria-hidden
          className={cn(s.glow, "pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[95%] -translate-x-1/2 -translate-y-1/2 opacity-30")}
          style={{ backgroundColor: screen.glow }}
        />
        <ul
          ref={track}
          onScroll={onScroll}
          tabIndex={0}
          aria-label="Swipe to see each app screen"
          className="relative z-10 -mx-[clamp(1.375rem,4vw,5rem)] flex snap-x snap-mandatory gap-4 overflow-x-auto px-[max(18vw,calc(50vw-8.5rem))] pb-6 pt-2 [-ms-overflow-style:none] [scrollbar-width:none] focus-visible:outline-none [&::-webkit-scrollbar]:hidden"
        >
          {screens.map((sc, i) => {
            const on = i === index;
            return (
              <li
                key={sc.id}
                ref={(el) => {
                  slides.current[i] = el;
                }}
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${n}: ${sc.title}`}
                className="w-[64vw] max-w-[17rem] shrink-0 snap-center transition-[opacity,transform] duration-500 ease-out"
                style={{ opacity: on ? 1 : 0.45, transform: on ? "none" : "scale(0.94)" }}
              >
                <div className="@container relative">
                  <div className="relative rounded-[15cqw] bg-[#0b0a09] p-[2.7cqw] shadow-[0_1.6rem_2.6rem_-0.8rem_rgba(0,0,0,0.7)] ring-1 ring-white/10">
                    <div className="@container relative aspect-[1320/2868] overflow-hidden rounded-[12.5cqw] bg-darkroom-deep">
                      <Image
                        src={sc.src}
                        alt={sc.alt}
                        fill
                        draggable={false}
                        priority={i === 0}
                        sizes="(min-width: 640px) 17rem, 64vw"
                        className="select-none object-cover"
                      />
                      {on &&
                        sc.highlights.map((h, k) => (
                          <span
                            key={k}
                            aria-hidden
                            className={s.ring}
                            style={{
                              left: `${h.x}%`,
                              top: `${h.y}%`,
                              width: `${h.w}cqw`,
                              height: `${h.h}cqw`,
                              borderRadius: h.r === undefined ? 9999 : `${h.r}cqw`,
                              transform: "translate(-50%, -50%)",
                            }}
                          />
                        ))}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Caption for the screen in front */}
      <div className="mx-auto mt-2 min-h-[7.5rem] max-w-sm text-center" aria-live="polite">
        <p key={screen.id} className={cn(s.fade, "text-base font-semibold text-halide")}>
          <span className="font-marker mr-2 text-kodak">{index + 1}</span>
          {screen.title}
        </p>
        <p key={`${screen.id}-c`} className={cn(s.fade, "mt-1.5 text-sm leading-relaxed text-halide/70")}>
          {screen.caption}
        </p>
      </div>

      {/* Arrows and dots */}
      <div className="mt-1 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => goTo(index - 1)}
          disabled={index === 0}
          aria-label="Previous screen"
          className="grid size-11 place-items-center rounded-full border border-halide/25 text-halide transition-opacity disabled:opacity-30"
        >
          <ChevronLeft aria-hidden className="size-5" />
        </button>
        <div className="flex items-center">
          {screens.map((sc, i) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Show ${sc.title}`}
              aria-current={i === index ? "true" : undefined}
              className="grid size-8 place-items-center"
            >
              <span
                className={cn(
                  "h-2 rounded-full transition-all duration-300",
                  i === index ? "w-6 bg-kodak" : "w-2 bg-halide/30",
                )}
              />
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => goTo(index + 1)}
          disabled={index === n - 1}
          aria-label="Next screen"
          className="grid size-11 place-items-center rounded-full border border-halide/25 text-halide transition-opacity disabled:opacity-30"
        >
          <ChevronRight aria-hidden className="size-5" />
        </button>
      </div>
    </div>
  );
}

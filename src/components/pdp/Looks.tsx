"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { looks } from "@/lib/pdp";
import { cn } from "@/lib/utils";
import s from "./pdp.module.css";

/** How quickly a swap settles. Higher is snappier. */
const PACE = 8;

/** Where a print lies: `back` 0 is on top, 1 is behind. In between it swings out to its own side. */
function pose(back: number, side: number) {
  const swing = Math.sin(Math.PI * Math.min(1, Math.max(0, back))) * side;
  return `translate3d(${14 * back + swing}%, ${12 - 10 * back}%, 0) rotate(${-2.5 + 7.5 * back + swing * 0.18}deg)`;
}
const SIDES = [-3, 24] as const;
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (n: number) => n * n * (3 - 2 * n);

/**
 * The camera's two filters as prints, one on top. A tap swaps them in one
 * continuous movement, which can turn round halfway.
 *
 * Changing the stacking order mid-move would make one print jump in front. So
 * the first print is there twice, under and over the second, and the copy on
 * top fades: where they overlap one melts into the other, elsewhere nothing changes.
 */
export function Looks() {
  const [picked, setPicked] = useState(0);
  const under = useRef<HTMLDivElement>(null);
  const second = useRef<HTMLDivElement>(null);
  const over = useRef<HTMLDivElement>(null);
  // `at` runs from 0 (first print on top) to 1 (second on top).
  const move = useRef({ at: 0, speed: 0, to: 0, frame: 0, last: 0 });

  const place = useCallback(() => {
    const { at } = move.current;
    const first = pose(at, SIDES[0]);
    const top = 1 - smooth(clamp((at - 0.25) / 0.5));
    if (under.current) {
      under.current.style.transform = first;
      under.current.style.setProperty("--shade", String(1 - top));
    }
    if (over.current) {
      over.current.style.transform = first;
      over.current.style.opacity = String(top);
    }
    if (second.current) second.current.style.transform = pose(1 - at, SIDES[1]);
  }, []);

  useEffect(() => {
    const m = move.current;
    return () => cancelAnimationFrame(m.frame);
  }, []);

  const pick = (i: number) => {
    const m = move.current;
    if (i === m.to) return;
    m.to = i;
    setPicked(i);
    cancelAnimationFrame(m.frame);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      m.at = i;
      m.speed = 0;
      place();
      return;
    }
    m.last = performance.now();
    // A spring without bounce: it keeps its speed when a tap turns it round.
    const step = (now: number) => {
      const dt = Math.min(0.032, Math.max(0, (now - m.last) / 1000));
      m.last = now;
      const gap = m.at - m.to;
      const pull = m.speed + PACE * gap;
      const fade = Math.exp(-PACE * dt);
      m.at = m.to + (gap + pull * dt) * fade;
      m.speed = (m.speed - PACE * pull * dt) * fade;
      const done = Math.abs(m.at - m.to) < 0.0005 && Math.abs(m.speed) < 0.005;
      if (done) {
        m.at = m.to;
        m.speed = 0;
      }
      place();
      if (!done) m.frame = requestAnimationFrame(step);
    };
    m.frame = requestAnimationFrame(step);
  };

  const print = (i: 0 | 1, copy = false) => (
    <>
      <div className="relative aspect-[4/3]">
        <Image src={looks[i].src} alt={copy ? "" : looks[i].alt} fill sizes="(min-width: 1024px) 40rem, 86vw" className="object-cover" />
      </div>
      <p aria-hidden className="font-marker pt-1.5 text-xl leading-tight lg:pt-2.5 lg:text-3xl">{looks[i].name}</p>
    </>
  );

  return (
    <section id="filters" aria-labelledby="looks-title" className={cn("overflow-hidden bg-halide py-16 text-darkroom lg:py-20", s.light)}>
      <div className="shell grid gap-y-9 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-x-16 lg:gap-y-8">
        <div className="lg:self-end">
          <h2 id="looks-title" className="display text-[clamp(2.7rem,13vw,3.4rem)] leading-[0.9] sm:text-[clamp(3.4rem,5.6vw,5.2rem)]">
            Two looks.
            <br />
            <span className="font-marker inline-block -rotate-3 font-normal">One tap.</span>
          </h2>
          <p className="mt-5 max-w-[25rem] text-[1.0625rem] font-medium leading-relaxed lg:mt-7 lg:text-xl lg:leading-relaxed">
            Switch filters in real time from the VHSMO app. Your pick stays on the camera.
          </p>
        </div>

        {/* Tapping the prints is a shortcut; the buttons are the real control. */}
        <div onClick={() => pick(1 - picked)} className={cn("relative aspect-[1.17] cursor-pointer lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center", s.pile)}>
          <div ref={under} className={s.printed} style={{ transform: pose(0, SIDES[0]), "--shade": 0 } as React.CSSProperties}>{print(0)}</div>
          <div ref={second} className={s.printed} style={{ transform: pose(1, SIDES[1]) }}>{print(1)}</div>
          <div ref={over} aria-hidden className={s.printed} style={{ transform: pose(0, SIDES[0]) }}>{print(0, true)}</div>
        </div>

        <div role="group" aria-label="Filter" className="flex gap-2.5 max-lg:justify-center lg:self-start">
          {looks.map((l, i) => (
            <button
              key={l.name}
              type="button"
              onClick={() => pick(i)}
              aria-pressed={i === picked}
              className="min-h-12 rounded-full border-2 border-darkroom px-5 font-bold transition-colors duration-300 hover:bg-darkroom/10 aria-pressed:bg-darkroom aria-pressed:text-overexpose sm:px-7 sm:text-lg"
            >
              {l.name}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

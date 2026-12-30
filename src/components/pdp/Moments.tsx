"use client";

import { Pause, Play } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { moments } from "@/lib/pdp";
import { cn } from "@/lib/utils";
import s from "./pdp.module.css";

const COUNT = moments.length;
const STAY_MS = 3500;
/** Copies at both ends, so it rolls round for ever. */
const PAD = 2;
const slides = Array.from({ length: COUNT + PAD * 2 }, (_, k) => (k - PAD + COUNT) % COUNT);

/** The scroll position that centres slide `k`. */
function centreOf(track: HTMLElement, k: number) {
  const slide = track.children[k] as HTMLElement;
  return slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2;
}

/**
 * Photos the camera took, with the headline on top. Up to tablet size the
 * section takes their 4:3 shape, so they show whole; from laptop size they fill
 * the screen's width. They play by themselves while on screen, and wait while a finger is on them. Underneath
 * it's a plain sideways scroller, so swiping feels native.
 */
export function Moments() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  /** The slide in the middle, copies included. `at` is the photo on it. */
  const slide = useRef(PAD);
  const [at, setAt] = useState(0);
  // Only photos that have been next to the middle one are ever downloaded.
  const [wanted, setWanted] = useState(() => new Set([COUNT - 1, 0, 1]));
  const [playing, setPlaying] = useState(true);
  const [seen, setSeen] = useState(false);
  const [held, setHeld] = useState(false);

  const go = useCallback((by: number) => {
    const t = track.current;
    if (!t) return;
    const k = Math.max(0, Math.min(slides.length - 1, slide.current + by));
    t.scrollTo({ left: centreOf(t, k), behavior: "smooth" });
  }, []);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
    const io = new IntersectionObserver(([e]) => setSeen(!!e?.isIntersecting), { threshold: 0.5 });
    if (section.current) io.observe(section.current);
    // Runs once straight away, which puts the first photo in the middle.
    const ro = new ResizeObserver(() => {
      const t = track.current;
      if (t) t.scrollLeft = centreOf(t, slide.current);
    });
    if (track.current) ro.observe(track.current);
    return () => {
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!playing || !seen || held) return;
    const timer = setTimeout(() => go(1), STAY_MS);
    return () => clearTimeout(timer);
  }, [playing, seen, held, at, go]);

  const onScroll = (t: HTMLDivElement) => {
    const first = centreOf(t, 0);
    const pitch = centreOf(t, 1) - first;
    let k = Math.max(0, Math.min(slides.length - 1, Math.round((t.scrollLeft - first) / pitch)));
    // Come to rest on a copy: jump to the real one, which looks the same.
    const copy = k < PAD ? COUNT : k >= PAD + COUNT ? -COUNT : 0;
    if (copy && Math.abs(t.scrollLeft - centreOf(t, k)) < 2) {
      k += copy;
      t.scrollLeft = centreOf(t, k);
    }
    slide.current = k;
    const photo = slides[k] ?? 0;
    if (photo === at) return;
    setAt(photo);
    setWanted((w) => new Set([...w, (photo + COUNT - 1) % COUNT, photo, (photo + 1) % COUNT]));
  };

  return (
    <section ref={section} id="moments" aria-labelledby="moments-title" className={cn("relative scroll-mt-16 overflow-hidden bg-darkroom-deep text-overexpose", s.wide)}>
      <div
        ref={track}
        role="region"
        aria-label="Photos taken on VHSMO"
        tabIndex={0}
        onTouchStart={() => setHeld(true)}
        onTouchEnd={() => setHeld(false)}
        onTouchCancel={() => setHeld(false)}
        onScroll={(e) => onScroll(e.currentTarget)}
        onKeyDown={(e) => {
          if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
          e.preventDefault();
          go(e.key === "ArrowRight" ? 1 : -1);
        }}
        className="no-scrollbar relative flex h-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain focus-visible:-outline-offset-4"
      >
        {slides.map((n, k) => {
          const p = moments[n];
          const copy = k < PAD || k >= PAD + COUNT;
          return (
            <div
              key={k}
              aria-hidden={copy || undefined}
              className={cn("relative h-full shrink-0 snap-center snap-always", s.whole)}
            >
              {p && wanted.has(n) && <Image src={p.src} alt={copy ? "" : p.alt} fill sizes="100vw" className="object-cover" style={{ objectPosition: p.at }} />}
            </div>
          );
        })}
      </div>

      <div className={cn("pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2", s.whole, s.fade)}>
        <div className="shell pb-2 sm:pb-6 lg:pb-9">
          <h2 id="moments-title" className="display text-[clamp(1.55rem,8.4vw,2.6rem)] leading-[0.9] sm:text-[clamp(2.6rem,6vw,3.6rem)] lg:text-[clamp(2.9rem,6vw,5.6rem)]">
            The moments
            <br />
            your phone <span className="font-marker inline-block -rotate-3 font-normal text-kodak">ruins.</span>
          </h2>
          <div className="mt-1 flex items-center justify-between gap-5 sm:mt-4 lg:mt-7">
            <p className="text-[0.8125rem] font-medium leading-snug min-[360px]:text-[0.9375rem] lg:text-lg"><span className="inline-block">All shot on VHSMO.</span> <span className="inline-block">No edits.</span></p>
            <div className="pointer-events-auto flex shrink-0 items-center">
              <p aria-live={playing ? "off" : "polite"} className="text-[0.9375rem] font-semibold tabular-nums lg:text-lg">
                <span className="sr-only">Photo </span>
                {at + 1} <span aria-hidden>/</span>
                <span className="sr-only"> of</span> {COUNT}
              </p>
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                aria-label={playing ? "Pause photos" : "Play photos"}
                className="-mr-3 grid size-11 place-items-center rounded-full transition-colors duration-200 hover:text-kodak"
              >
                {playing ? <Pause aria-hidden className="size-4 fill-current" /> : <Play aria-hidden className="size-4 fill-current" />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

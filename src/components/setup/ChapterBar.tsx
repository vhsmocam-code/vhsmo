"use client";

import { useEffect, useRef, useState } from "react";
import { chapters } from "@/lib/setup";
import { cn } from "@/lib/utils";

/**
 * Sticks under the site header on every screen size: where you are, and a
 * one-tap way to anywhere else. A yellow label slides to the current
 * chapter; React re-renders only when that changes.
 */
export function ChapterBar() {
  const [active, setActive] = useState(-1);
  const label = useRef<HTMLSpanElement>(null);
  const links = useRef<(HTMLAnchorElement | null)[]>([]);

  useEffect(() => {
    const els = chapters.map((c) => document.getElementById(c.id));
    let raf = 0;
    const update = () => {
      raf = 0;
      const mark = window.innerHeight * 0.4;
      let idx = -1;
      els.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top <= mark) idx = i;
      });
      setActive(idx);
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // Place the label under the current link (again when the bar resizes).
  useEffect(() => {
    const place = () => {
      const el = links.current[active];
      const l = label.current;
      if (!l) return;
      if (el) {
        l.style.transform = `translateX(${el.offsetLeft}px) rotate(-1deg)`;
        l.style.width = `${el.offsetWidth}px`;
      }
      l.style.opacity = el ? "1" : "0";
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [active]);

  return (
    <nav
      aria-label="Setup chapters"
      // The block above backs the see-through site header once this sticks, so
      // passing text never shows through behind the logo.
      className={cn(
        "sticky top-16 z-40 bg-darkroom sm:top-20",
        active >= 0 &&
          "before:pointer-events-none before:absolute before:inset-x-0 before:bottom-full before:h-16 before:bg-darkroom sm:before:h-20",
      )}
    >
      <ol className="shell relative flex justify-between sm:justify-center sm:gap-3">
        <span
          ref={label}
          aria-hidden
          className="edge-torn pointer-events-none absolute left-0 top-2 h-8 bg-kodak opacity-0 transition-[transform,width,opacity] duration-300 ease-[var(--ease-out-expo)]"
        />
        {chapters.map((c, i) => {
          const on = i === active;
          return (
            <li key={c.id}>
              <a
                ref={(el) => {
                  links.current[i] = el;
                }}
                href={`#${c.id}`}
                aria-current={on ? "location" : undefined}
                className={cn(
                  "relative flex h-12 items-center gap-1.5 whitespace-nowrap px-1.5 text-sm font-semibold transition-colors focus-visible:outline-offset-[-4px] min-[360px]:px-2.5 sm:px-5",
                  on ? "text-darkroom" : "text-halide/75 hover:text-halide",
                )}
              >
                <span aria-hidden className="font-marker hidden min-[360px]:inline">
                  {c.number}
                </span>
                {c.tab}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

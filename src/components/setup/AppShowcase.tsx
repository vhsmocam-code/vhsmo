"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  type MotionValue,
} from "framer-motion";
import { appGuide } from "@/lib/setup";
import { cn } from "@/lib/utils";
import { MobileCarousel } from "./MobileCarousel";
import { ShowcasePhone } from "./ShowcasePhone";
import s from "./AppShowcase.module.css";

const EASE = [0.16, 1, 0.3, 1] as const;
/** Scroll (in svh) each screen stays up for. */
const PER_SCREEN = 70;

/**
 * Step 05's "Your camera, in your pocket". Laptops get a phone that stays
 * pinned while the visitor scrolls, changing to the next real app screen
 * (Home, Live Gallery, Your rolls, Favourites). Phones get a plain stacked
 * list instead: no pinning, no scroll-driven motion.
 */
export function AppShowcase() {
  // Both render on the server (CSS picks one). On a phone the pinned
  // version is unmounted right after hydration so no scroll code runs.
  const [desktop, setDesktop] = useState<boolean | null>(null);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return (
    <div className="mt-14 sm:mt-20 lg:mt-28">
      <div className="hidden lg:block">{desktop !== false && <DesktopShowcase />}</div>
      <div className="lg:hidden">
        <MobileShowcase />
      </div>
    </div>
  );
}

/** Phones and tablets: heading, then the swipeable row of app screens. */
function MobileShowcase() {
  return (
    <div>
      <div className="text-center">
        <p className="eyebrow text-kodak">In the app</p>
        <h3 className="display mt-3 text-[clamp(1.9rem,6vw,2.4rem)] text-halide">Your camera, in your pocket.</h3>
      </div>
      <div className="mt-8">
        <MobileCarousel />
      </div>
    </div>
  );
}

function DesktopShowcase() {
  const screens = appGuide.tour;
  const n = screens.length;
  const ref = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const indexRef = useRef(0);

  // useReducedMotion is null on the server; trust it only after mount.
  const prefersReduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const reduce = mounted && Boolean(prefersReduced);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const i = Math.min(n - 1, Math.max(0, Math.floor(p * n)));
    if (i !== indexRef.current) {
      indexRef.current = i;
      setIndex(i);
    }
  });

  const heading = (
    <>
      <p className="eyebrow text-kodak">In the app</p>
      <h3 className="display mt-4 text-[clamp(1.9rem,3.6vw,3rem)] text-halide">Your camera, in your pocket.</h3>
    </>
  );

  return (
    <div>
      <div ref={ref} className="relative" style={{ height: `${n * PER_SCREEN + 100}svh` }}>
        <div className="sticky top-0 flex h-svh flex-col justify-center pb-8 pt-24">
          <div className="grid w-full grid-cols-12 items-center gap-x-16">
            {/* Laptops: heading and the four steps */}
            <div className="col-span-5">
              {heading}
              <div className="relative mt-10 h-px bg-halide/15">
                <ProgressLine progress={scrollYProgress} />
              </div>
              <ol aria-live="polite">
                {screens.map((sc, i) => {
                  const on = i === index;
                  return (
                    <li key={sc.id} className="border-b border-halide/15 py-5" aria-current={on ? "step" : undefined}>
                      <div className="flex items-baseline gap-4">
                        <span className={cn("font-marker text-xl tabular-nums transition-colors duration-500", on ? "text-kodak" : "text-halide/30")}>
                          {i + 1}
                        </span>
                        <span className={cn("text-lg font-semibold transition-colors duration-500", on ? "text-halide" : "text-halide/45")}>
                          {sc.title}
                        </span>
                      </div>
                      <AnimatePresence initial={false}>
                        {on && (
                          <motion.p
                            key="caption"
                            className="overflow-hidden pl-9 text-base leading-relaxed text-halide/75"
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: reduce ? 0 : 0.45, ease: EASE }}
                          >
                            <span className="block pt-2">{sc.caption}</span>
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </li>
                  );
                })}
              </ol>
            </div>

            {/* The phone */}
            <div className="col-span-7">
              <ShowcasePhone screens={screens} index={index} reduce={reduce} className={s.phone} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProgressLine({ progress }: { progress: MotionValue<number> }) {
  return <motion.span className="absolute inset-0 origin-left bg-kodak" style={{ scaleX: progress }} />;
}

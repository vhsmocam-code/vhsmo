"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { charging } from "@/lib/setup";
import { cn } from "@/lib/utils";
import { Ink, Note } from "./Ink";
import { Print } from "./Print";
import c from "./charging.module.css";

/** How long the red light holds before it turns green by itself. */
const RED_MS = 5200;

/**
 * Charging, acted out on a photo of the camera's real side: the cable goes
 * into the port and the small light above it turns red, then green. Plays
 * once when seen; Red and Green show either state again. The stage is
 * 1000 x 760 units, with the photo (358.5 x 680) at 250,40. That puts the
 * light at 452.6,402 and the middle of the port at 453.5,511.
 */
export function ChargingCamera({ heading, children }: { heading: React.ReactNode; children: React.ReactNode }) {
  const [state, setState] = useState<"idle" | "red" | "green">("idle");
  const [run, setRun] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const seen = useRef(false);

  const pick = useCallback((id: "red" | "green") => {
    seen.current = true;
    clearTimeout(timer.current);
    setState(id);
    setRun((r) => r + 1);
  }, []);

  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting || seen.current) return;
        seen.current = true;
        if (calm) return;
        timer.current = setTimeout(() => {
          setState("red");
          timer.current = setTimeout(() => setState("green"), RED_MS);
        }, 1500);
      },
      { threshold: 0.6 },
    );
    if (stage.current) io.observe(stage.current);
    return () => {
      io.disconnect();
      clearTimeout(timer.current);
    };
  }, []);

  return (
    <div className="grid gap-x-14 lg:grid-cols-12 lg:grid-rows-[1fr_auto_auto_1fr]">
      <div className="lg:col-span-5 lg:row-start-2">{heading}</div>

      <Print
        rotate={1.2}
        className="mt-8 lg:col-span-7 lg:col-start-6 lg:row-span-4 lg:row-start-1 lg:-mr-[clamp(6rem,(100vw-80rem)/2+7rem,18rem)] lg:mt-0 lg:self-center"
      >
        <div
          ref={stage}
          role="img"
          aria-label="The side of a VHSMO camera. A USB-C cable plugs into the port, and the small round light above it glows red while charging and green when full."
          className={c.stage}
          data-state={state}
        >
          {/* The print hangs at a slight tilt; the camera on it stands straight */}
          <div className="absolute inset-0 -rotate-[1.2deg]">
          <div className={c.zoom}>
            <div className={c.photo}>
              <Image src="/setup/marked/port-side.webp" alt="" fill sizes="(min-width: 1024px) 40rem, 90vw" />
            </div>
            <span className={c.light} />
            <svg key={run} aria-hidden viewBox="0 0 1000 760" className="absolute inset-0 h-full w-full overflow-visible text-darkroom">
              {state === "idle" ? (
                <>
                  <Note x={690} y={330} r={-4} size={54}>light</Note>
                  <Ink d="M682 322 C 620 316, 540 336, 478 394 M484 362 L 475 397 L 511 396" />
                  <Note x={676} y={560} r={-3} size={54}>charge</Note>
                  <Note x={694} y={610} r={-3} size={54}>here</Note>
                  <Ink d="M664 540 C 610 552, 550 546, 490 518 M520 508 L 487 517 L 506 546" />
                </>
              ) : (
                <>
                  {/* Seen end-on, as you would holding the camera like this */}
                  <g className={state === "red" ? c.plugIn : undefined}>
                    <path d="M453 540 C 456 640, 440 700, 330 790" fill="none" stroke="#15100e" strokeWidth={30} strokeLinecap="round" />
                    <path d="M449 560 C 450 640, 432 698, 326 782" fill="none" stroke="#4a403c" strokeWidth={5} strokeLinecap="round" />
                    <rect x={419} y={446} width={69} height={132} rx={32} fill="#15100e" />
                    <rect x={424} y={451} width={59} height={122} rx={28} fill="#2f2724" />
                    <path d="M434 480 V 544" stroke="#6b5f59" strokeWidth={4} strokeLinecap="round" />
                  </g>
                  <g style={{ "--ink": 4 } as React.CSSProperties}>
                    <Note x={state === "red" ? 352 : 388} y={328} r={-4} size={34} delay={state === "red" ? 1500 : 350}>
                      {state === "red" ? "charging..." : "full!"}
                    </Note>
                    <Ink d="M412 340 C 412 362, 422 382, 440 393 M421 393 L 442 394 L 437 374" delay={state === "red" ? 1300 : 150} />
                  </g>
                </>
              )}
            </svg>
          </div>
          </div>
        </div>
      </Print>

      <div className="mt-8 lg:col-span-5 lg:row-start-3 lg:mt-6">
        <h3 className="display text-[clamp(1.75rem,2.6vw,2.4rem)] leading-none">{charging.title}</h3>
        <p className="mt-3 max-w-[27rem] text-[1.0625rem] leading-relaxed text-darkroom/80">{charging.body}</p>
        <div className="mt-6 grid grid-cols-2 gap-2.5">
          {charging.states.map((x) => {
            const on = state === x.id;
            return (
              <button
                key={x.id}
                type="button"
                aria-pressed={on}
                onClick={() => pick(x.id)}
                className={cn(
                  "flex min-h-16 items-center gap-3 px-4 py-3 text-left transition-colors duration-200",
                  on ? "bg-kodak" : "bg-darkroom/[0.07] hover:bg-darkroom/15",
                )}
              >
                <span aria-hidden className={cn("size-6 shrink-0 rounded-full border-[3px] border-darkroom", x.dot)} />
                <span>
                  <span className="font-marker block text-2xl leading-none">{x.label}</span>
                  <span className="mt-1.5 block text-[0.95rem] font-medium leading-none">{x.meaning}</span>
                </span>
              </button>
            );
          })}
        </div>
        {children}
      </div>
    </div>
  );
}

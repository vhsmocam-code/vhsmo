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

/** Tops of the light and the port, and the lean that makes them upright once the print's own tilt is added. */
const OPENINGS = [357, 411];
const LEAN = -1.2;

/**
 * Charging, acted out on the real camera: the cable goes into the lower
 * opening, the light above it turns red, then green. Plays once when seen;
 * Red and Green show either state again. The stage is 1000 x 760 units,
 * with the photo (840 x 722) at 210,20. The openings are drawn, because the
 * photo shows them at a slant.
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
          aria-label="The side of a VHSMO camera. A USB-C cable plugs into the lower opening, and the light in the opening above it glows red while charging and green when full."
          className={c.stage}
          data-state={state}
        >
          <div className={c.zoom}>
            <div className={c.photo}>
              <Image src="/setup/marked/side-plain.webp" alt="" fill sizes="(min-width: 1024px) 60rem, 180vw" />
            </div>
            {/* Both openings, upright along the camera's edge */}
            <svg aria-hidden viewBox="0 0 1000 760" className="absolute inset-0 h-full w-full">
              {OPENINGS.map((y) => (
                <g key={y} transform={`rotate(${LEAN} 248 ${y + 19})`}>
                  <rect x={239} y={y} width={18} height={38} rx={4} fill="#d9707f" />
                  <rect x={243} y={y + 2} width={14} height={34} rx={3} fill="#1b1412" />
                </g>
              ))}
            </svg>
            <span className={c.light} />
            <svg key={run} aria-hidden viewBox="0 0 1000 760" className="absolute inset-0 h-full w-full overflow-visible text-darkroom">
              {state === "idle" ? (
                <>
                  <Note x={40} y={300} r={-4} size={50}>light</Note>
                  <Ink d="M110 318 C 130 350, 170 372, 226 374 M204 354 L 229 374 L 204 394" />
                  <Note x={24} y={560} r={-3} size={50}>charge</Note>
                  <Note x={44} y={606} r={-3} size={50}>here</Note>
                  <Ink d="M120 508 C 130 460, 170 436, 226 432 M202 412 L 229 432 L 206 454" />
                </>
              ) : (
                <>
                  <g className={state === "red" ? c.plugIn : undefined}>
                    <path d="M120 640 C 96 560, 92 430, 186 430" fill="none" stroke="#2a2422" strokeWidth={9} strokeLinecap="round" />
                    <g transform={`rotate(${LEAN} 248 430)`}>
                      <rect x={222} y={418} width={29} height={24} rx={2} fill="#b9b7b4" stroke="#2a2422" strokeWidth={2.5} />
                      <rect x={182} y={412} width={42} height={36} rx={6} fill="#2a2422" />
                    </g>
                  </g>
                  <g style={{ "--ink": 4 } as React.CSSProperties}>
                    <Note x={state === "red" ? 74 : 128} y={332} r={-4} size={29} delay={state === "red" ? 1500 : 350}>
                      {state === "red" ? "charging..." : "full!"}
                    </Note>
                    <Ink d="M166 344 C 176 360, 196 372, 230 373 M216 361 L 232 373 L 217 385" delay={state === "red" ? 1300 : 150} />
                  </g>
                </>
              )}
            </svg>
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

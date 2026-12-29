"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { offload as o } from "@/lib/setup";
import { cn } from "@/lib/utils";
import { ANCHOR } from "./anchors";
import { ClipPhone, Fingertip } from "./ClipPhone";
import { Ink, Note } from "./Ink";
import { Print } from "./Print";
import { useClip } from "./useClip";
import s from "./setup.module.css";

/**
 * When each line starts, in the clip's seconds, and the two taps (screen
 * units, 480 x 1044). Measured from the recording: re-measure if
 * offload-flow.* changes.
 */
const BEATS = [0, 1, 2, 6];
const TAPS = [
  { from: 0.35, to: 0.95, y: 598 },
  { from: 1.35, to: 1.85, y: 957 },
];
/** A print lands each time the app's own counter moves on: 4, 8, 12, 16 of 16. */
const LANDS = [2.6, 3.4, 4.2, 5];
const PLACES = [
  "left-0 top-[1%] -rotate-[7deg]",
  "left-[7%] top-[22%] rotate-[5deg]",
  "-left-[2%] top-[43%] -rotate-[4deg]",
  "left-[5%] top-[64%] lg:top-[68%] rotate-[6deg]",
];

/** Offload, explained the way pull to refresh is: the recording, and four lines that follow it. */
export function Offload() {
  const [beat, setBeat] = useState(0);
  const [landed, setLanded] = useState(0);
  const finger = useRef<HTMLSpanElement>(null);

  const player = useClip((t) => {
    setBeat(BEATS.filter((b) => t >= b).length - 1);
    setLanded(LANDS.filter((l) => t >= l).length);
    const f = finger.current;
    const tap = TAPS.find((x) => t >= x.from && t <= x.to);
    if (!f) return;
    if (tap) f.style.top = `${(tap.y / 1044) * 100}%`;
    f.style.opacity = tap ? "1" : "0";
  });
  const { root, calm } = player;

  return (
    <section
      id="offload"
      aria-labelledby="offload-title"
      className={cn("relative overflow-hidden bg-bluehour py-10 text-darkroom sm:py-20 lg:py-14", ANCHOR)}
    >
      {/* Older links to the offload step */}
      <span id="see-offload" className={cn("absolute top-0", ANCHOR)} />
      <div className="shell grid gap-x-10 lg:grid-cols-12 lg:grid-rows-[1fr_auto_auto_1fr]">
        <h2 id="offload-title" className="display text-[clamp(2.9rem,7.6vw,5.6rem)] leading-[0.9] text-overexpose lg:col-span-7 lg:row-start-2">
          Want them all?
          <br />
          <span className="font-marker edge-torn mt-[0.08em] inline-block -rotate-2 bg-kodak px-[0.18em] pb-[0.04em] font-normal text-darkroom">Offload.</span>
        </h2>

        <div ref={root} className="relative mt-5 flex items-center justify-end lg:col-span-5 lg:col-start-8 lg:row-span-4 lg:row-start-1 lg:mt-0 lg:justify-center">
          {/* Real photos piling up as the app counts them in */}
          <div aria-hidden className="absolute inset-y-0 left-0 w-[52%] sm:left-[22%] sm:w-[34%] lg:-left-[9%] lg:w-[48%]">
            {o.photos.map((src, i) => (
              <div
                key={src}
                data-landed={calm || landed > i}
                className={cn(s.lands, "absolute", PLACES[i])}
              >
                <Print tape={false} className="p-1.5 pb-4 sm:p-2 sm:pb-5">
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <Image src={src} alt="" fill sizes="(min-width: 1024px) 15rem, 40vw" className="object-cover" />
                  </div>
                </Print>
              </div>
            ))}
          </div>

          <ClipPhone clip={o} player={player} name="offload" screen={<Fingertip ref={finger} className="bg-overexpose/90" />}>
            <svg aria-hidden viewBox="0 0 480 1044" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible text-kodak">
              {!calm && beat === 0 && (
                <g key="tap" style={{ "--ink": 9 } as React.CSSProperties}>
                  <Note x={-215} y={372} r={-5} size={88}>tap</Note>
                  <Note x={-205} y={450} r={-5} size={88}>this</Note>
                  <Ink over d="M-130 474 C -122 546, -64 588, 14 588 M-18 558 L 17 588 L -12 618" />
                </g>
              )}
              {!calm && beat === 1 && (
                <g key="start" style={{ "--ink": 9 } as React.CSSProperties}>
                  <Note x={-222} y={736} r={-5} size={88}>then</Note>
                  <Note x={-205} y={814} r={-5} size={88}>this</Note>
                  <Ink over d="M-130 838 C -122 908, -64 952, 30 953 M-2 924 L 33 953 L 4 984" />
                </g>
              )}
            </svg>
          </ClipPhone>
        </div>

        <div className="mt-6 lg:col-span-6 lg:row-start-3 lg:mt-8">
          <ol className="flex flex-col gap-2 lg:gap-2.5">
            {o.steps.map((step, i) => {
              const on = calm || i === beat;
              return (
                <li key={step} className="flex items-center gap-3 lg:gap-4">
                  <span
                    aria-hidden
                    className={cn(
                      "font-marker grid size-9 shrink-0 -rotate-6 place-items-center text-xl leading-none transition-colors duration-200 lg:size-11 lg:text-2xl",
                      on ? "bg-kodak text-darkroom" : "bg-darkroom/20 text-overexpose",
                    )}
                  >
                    {i + 1}
                  </span>
                  <span className={cn("display text-[1.5rem] leading-none transition-colors duration-200 lg:text-[clamp(1.6rem,2.5vw,2.3rem)]", on ? "text-overexpose" : "text-darkroom/90")}>
                    {step}
                  </span>
                </li>
              );
            })}
          </ol>
          <Print tape={false} className="mt-6 max-w-[29rem] p-4 sm:p-5 lg:max-w-[23rem] xl:max-w-[28rem]">
            <p className="text-lg font-bold leading-snug">{o.warning}</p>
            <p className="mt-1.5 text-[1.0625rem] leading-relaxed text-darkroom/80">{o.note}</p>
          </Print>
        </div>
      </div>
    </section>
  );
}

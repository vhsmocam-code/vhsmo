"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { pullToRefresh as p } from "@/lib/setup";
import { cn } from "@/lib/utils";
import { ANCHOR } from "./anchors";
import { ClipPhone, Fingertip } from "./ClipPhone";
import { Ink, Note } from "./Ink";
import { useClip } from "./useClip";
import { WifiLight } from "./WifiLight";
import s from "./setup.module.css";

/**
 * When things happen in the clip, in seconds, and where the finger is (in
 * the screen's 480 x 1044 units). Measured from the recording: re-measure
 * if refresh-flow.* changes.
 */
const PULL = { down: 1.3, start: 1.5, end: 2.3, up: 2.6, y0: 320, y1: 510 };
const ARRIVED = 3.05;

/**
 * The one gesture people miss: shoot on the camera, pull down in the app.
 * The camera, the fingertip and the three lines all follow the recording's
 * own clock, so they can never drift apart.
 */
export function PullToRefresh() {
  const [beat, setBeat] = useState(0);
  const finger = useRef<HTMLSpanElement>(null);

  const player = useClip((t) => {
    setBeat(t < PULL.down ? 0 : t < ARRIVED ? 1 : 2);
    const f = finger.current;
    if (!f) return;
    const k = Math.min(1, Math.max(0, (t - PULL.start) / (PULL.end - PULL.start)));
    const y = PULL.y0 + (PULL.y1 - PULL.y0) * (1 - (1 - k) ** 2);
    f.style.top = `${(y / 1044) * 100}%`;
    f.style.opacity = t > PULL.down && t < PULL.up ? "1" : "0";
  });
  const { root, calm } = player;

  return (
    <section
      id="pull-to-refresh"
      aria-labelledby="pull-title"
      className={cn("relative overflow-hidden bg-kodak py-10 text-darkroom sm:py-20 lg:py-14", ANCHOR)}
    >
      <div className="shell grid gap-x-10 lg:grid-cols-12 lg:grid-rows-[1fr_auto_auto_1fr]">
        <h2 id="pull-title" className="display text-[clamp(2.9rem,7.6vw,6.6rem)] leading-[0.9] lg:col-span-7 lg:row-start-2">
          Took a photo?
          <br />
          <span className="font-marker inline-block -rotate-2 font-normal">Pull down.</span>
        </h2>

        <div ref={root} className="relative mt-5 flex items-center justify-end lg:col-span-5 lg:col-start-8 lg:row-span-4 lg:row-start-1 lg:mt-0 lg:justify-center">
          {/* The real camera, its shutter pressed as the clip starts */}
          <div
            aria-hidden
            data-snap={beat === 0 && !calm}
            className={cn(s.snap, "absolute -left-[19%] bottom-[6%] w-[74%] max-w-[26rem] -rotate-[8deg] sm:left-[6%] sm:w-[50%] lg:-left-[43%] lg:bottom-[5%] lg:w-[76%] lg:max-w-none")}
          >
            <div className="relative aspect-[960/738]">
              <div className={cn("absolute left-[65.6%] top-0 h-[6.5%] w-[16.9%]", s.snapButton)}>
                <Image src="/setup/marked/shutter.webp" alt="" fill sizes="6rem" />
              </div>
              <div className="absolute inset-x-0 bottom-0 top-[2.4%]">
                <div className="absolute left-[42.7%] top-[15.3%] h-[12.2%] w-[12.3%]">
                  <Image src="/vhsmoclicks/new-05.jpg" alt="" fill sizes="5rem" className="object-cover" />
                </div>
                <Image src="/setup/marked/back.webp" alt="" fill sizes="(min-width: 1024px) 28rem, 80vw" />
                {/* The slider, at ON */}
                <div className="absolute left-[15.4%] top-[48.2%] h-[11.4%] w-[8.55%]">
                  <Image src="/setup/marked/knob.webp" alt="" fill sizes="4rem" />
                </div>
              </div>
              <svg viewBox="0 0 960 738" className="absolute inset-0 h-full w-full overflow-visible">
                {/* Wi-Fi stays on: the app is connected. The photo starts 18 units down. */}
                <g transform="translate(0 18)">
                  <WifiLight bold={1.5} />
                </g>
                {beat === 0 && !calm && (
                  <g style={{ "--ink": 11 } as React.CSSProperties}>
                    <Note x={330} y={-52} r={2} size={104} delay={120}>click!</Note>
                    <Ink d="M596 -92 C 640 -100, 684 -78, 704 -30 M668 -44 L 706 -26 L 722 -66" />
                  </g>
                )}
              </svg>
            </div>
          </div>

          <ClipPhone clip={p} player={player} name="pull to refresh" screen={<Fingertip ref={finger} />} />
        </div>

        <div className="mt-6 lg:col-span-6 lg:row-start-3 lg:mt-9">
          <ol className="flex flex-col gap-2.5 lg:gap-3.5">
            {p.steps.map((step, i) => {
              const on = calm || i === beat;
              return (
                <li key={step} className="flex items-center gap-3.5 lg:gap-4">
                  <span
                    aria-hidden
                    className={cn(
                      "font-marker grid size-9 shrink-0 -rotate-6 place-items-center text-xl leading-none transition-colors duration-200 lg:size-11 lg:text-2xl",
                      on ? "bg-darkroom text-kodak" : "bg-darkroom/15",
                    )}
                  >
                    {i + 1}
                  </span>
                  <span className={cn("display text-[1.5rem] leading-none transition-opacity duration-200 lg:text-[clamp(1.6rem,2.5vw,2.3rem)]", !on && "opacity-65")}>
                    {step}
                  </span>
                </li>
              );
            })}
          </ol>
          <p className="mt-4 max-w-[28rem] lg:max-w-[22rem] xl:max-w-[27rem] text-[1.0625rem] font-medium leading-relaxed lg:mt-7">{p.note}</p>
        </div>
      </div>
    </section>
  );
}

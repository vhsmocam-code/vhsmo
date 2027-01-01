"use client";

import { ClipPhone, Fingertip } from "@/components/setup/ClipPhone";
import { StoreBadges } from "@/components/setup/StoreBadges";
import { useClip } from "@/components/setup/useClip";
import { useColor } from "@/lib/color-context";
import { stageFor } from "@/lib/pdp";
import { offload } from "@/lib/setup";
import { cn } from "@/lib/utils";
import { useRef } from "react";
import { Backdrop } from "./Backdrop";
import s from "./pdp.module.css";

const steps = [
  { title: "Press Wi-Fi.", line: "It's the round button on the back of the camera." },
  { title: "Tap Offload.", line: "Your photos move to your phone in the VHSMO app." },
];

/** The recording's two taps: seconds, and height on its 480 x 1044 screen. Same as setup/Offload.tsx. */
const TAPS = [
  { from: 0.35, to: 0.95, y: 598 },
  { from: 1.35, to: 1.85, y: 957 },
];

/** Getting the photos across: the real app taking a finished batch of photos, on the picked finish's colour. */
export function ShutterToPhone() {
  const { variant } = useColor();
  const stage = stageFor(variant);
  const light = stage.tone === "light";
  const finger = useRef<HTMLSpanElement>(null);
  const player = useClip((t) => {
    const f = finger.current;
    if (!f) return;
    const tap = TAPS.find((x) => t >= x.from && t <= x.to);
    if (tap) f.style.top = `${(tap.y / 1044) * 100}%`;
    f.style.opacity = tap ? "1" : "0";
  });

  return (
    <section id="share" aria-labelledby="share-title" className={cn("relative overflow-hidden", light ? "text-overexpose" : cn("text-darkroom", s.light))}>
      <Backdrop stage={stage} />
      <div className="shell relative grid gap-y-14 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-x-10">
        <div className={cn("max-lg:!pb-0 lg:!py-26", s.roomy)}>
          <h2 id="share-title" className="display text-[clamp(2.9rem,7.6vw,6.6rem)] leading-[0.9]">
            Want them
            <br />
            on your <br className="sm:hidden" />
            phone?
          </h2>
          <p className="font-marker edge-torn mt-4 inline-block -rotate-2 bg-kodak px-[0.4em] pb-[0.08em] text-[clamp(1.4rem,7.5vw,2.4rem)] leading-tight text-darkroom lg:mt-6 lg:text-[3.25rem]">
            No internet needed.
          </p>
          <p className="mt-8 max-w-[27rem] text-lg font-medium leading-relaxed lg:text-xl lg:leading-relaxed">
            The camera hosts its own Wi-Fi and sends your photos straight to your phone.
          </p>
          <ol className="mt-11 flex flex-col gap-8">
            {steps.map((step, i) => (
              <li key={step.title} className="flex gap-5 lg:gap-8">
                <span aria-hidden className="display w-6 shrink-0 text-[2rem] leading-none lg:w-9 lg:text-[2.75rem]">{i + 1}</span>
                <div>
                  <h3 className="display text-[2rem] leading-none lg:text-[2.75rem]">{step.title}</h3>
                  <p className="mt-2.5 text-lg font-medium leading-snug lg:text-xl">{step.line}</p>
                </div>
              </li>
            ))}
          </ol>
          <StoreBadges className="mt-12" />
        </div>

        {/* The recording watches this box, not the phone, which runs past the edge on small screens */}
        <div ref={player.root} className={s.giant}>
          <ClipPhone clip={offload} player={player} name="app" screen={<Fingertip ref={finger} />} />
        </div>
      </div>
    </section>
  );
}

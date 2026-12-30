"use client";

import { ClipPhone, Fingertip } from "@/components/setup/ClipPhone";
import { StoreBadges } from "@/components/setup/StoreBadges";
import { useClip } from "@/components/setup/useClip";
import { useColor } from "@/lib/color-context";
import { stageFor } from "@/lib/pdp";
import { pullToRefresh } from "@/lib/setup";
import { cn } from "@/lib/utils";
import { useRef } from "react";
import { Backdrop } from "./Backdrop";
import s from "./pdp.module.css";

const steps = [
  { title: "Shoot.", line: "Press the shutter." },
  { title: "Press Wi-Fi.", line: "The button is on the back of the camera." },
  { title: "There it is.", line: "Pull down in the app to see your photos." },
];

/** From the shutter to your phone: the real app, huge, on the picked finish's colour. */
export function ShutterToPhone() {
  const { variant } = useColor();
  const stage = stageFor(variant);
  const light = stage.tone === "light";
  const finger = useRef<HTMLSpanElement>(null);
  // Same recording and timings as the setup page's pull-to-refresh section.
  const player = useClip((t) => {
    const f = finger.current;
    if (!f) return;
    const k = Math.min(1, Math.max(0, (t - 1.5) / 0.8));
    f.style.top = `${((320 + 190 * (1 - (1 - k) ** 2)) / 1044) * 100}%`;
    f.style.opacity = t > 1.3 && t < 2.6 ? "1" : "0";
  });

  return (
    <section id="how-it-works" aria-labelledby="how-title" className={cn("relative overflow-hidden", light ? "text-overexpose" : cn("text-darkroom", s.light))}>
      <Backdrop stage={stage} />
      <div className="shell relative grid gap-y-14 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-x-10">
        <div className={cn("max-lg:!pb-0 lg:!py-26", s.roomy)}>
          <h2 id="how-title" className="display text-[clamp(2.9rem,7.6vw,6.6rem)] leading-[0.9]">
            On your phone
            <br />
            <span className="font-marker edge-torn mt-[0.1em] inline-block -rotate-2 bg-kodak px-[0.18em] pb-[0.04em] font-normal text-darkroom">in seconds.</span>
          </h2>
          <ol className="mt-14 flex flex-col gap-9 lg:mt-14 lg:gap-8">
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

        {/* The recording watches this box, not the phone, which runs past the edge */}
        <div ref={player.root} className={s.giant}>
          <ClipPhone clip={pullToRefresh} player={player} name="app" screen={<Fingertip ref={finger} />} />
        </div>
      </div>
    </section>
  );
}

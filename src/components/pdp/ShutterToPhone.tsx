"use client";

import { ClipPhone, Fingertip } from "@/components/setup/ClipPhone";
import { Rise } from "@/components/setup/Rise";
import { StoreBadges } from "@/components/setup/StoreBadges";
import { useClip } from "@/components/setup/useClip";
import { pullToRefresh } from "@/lib/setup";
import { cn } from "@/lib/utils";
import { useRef } from "react";
import s from "./pdp.module.css";

const steps = [
  { title: "Shoot.", line: "Press the shutter." },
  { title: "Press Wi-Fi.", line: "The button is on the back of the camera." },
  { title: "There it is.", line: "Pull down in the app to see your photos." },
];

/** From the shutter to your phone: the real app, and three short lines. */
export function ShutterToPhone() {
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
    <section id="how-it-works" aria-labelledby="how-title" className={cn("overflow-hidden bg-bluehour text-darkroom", s.roomy)}>
      <div className="shell grid gap-y-14 lg:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)] lg:gap-x-10 lg:gap-y-16">
        <h2 id="how-title" className="display text-[clamp(2.9rem,7.6vw,6.6rem)] leading-[0.9] text-overexpose lg:self-end">
          On your phone
          <br />
          <span className="font-marker edge-torn mt-[0.1em] inline-block -rotate-2 bg-kodak px-[0.18em] pb-[0.04em] font-normal text-darkroom">in seconds.</span>
        </h2>

        <Rise className="lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center">
          <div ref={player.root} className={cn("mx-auto w-fit", s.phone)}>
            <ClipPhone clip={pullToRefresh} player={player} name="app" screen={<Fingertip ref={finger} />} />
          </div>
        </Rise>

        <div className="lg:self-start">
          <ol className="flex flex-col gap-9 lg:gap-10">
            {steps.map((step, i) => (
              <li key={step.title} className="flex gap-5 lg:gap-7">
                <span aria-hidden className="display w-6 shrink-0 text-[1.75rem] leading-none lg:w-8 lg:text-[2.25rem]">{i + 1}</span>
                <div>
                  <h3 className="display text-[1.75rem] leading-none lg:text-[2.25rem]">{step.title}</h3>
                  <p className="mt-2.5 text-lg font-medium leading-snug">{step.line}</p>
                </div>
              </li>
            ))}
          </ol>
          <StoreBadges className="mt-14" />
        </div>
      </div>
    </section>
  );
}

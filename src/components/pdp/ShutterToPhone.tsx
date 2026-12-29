"use client";

import Image from "next/image";
import { ClipPhone, Fingertip } from "@/components/setup/ClipPhone";
import { Print } from "@/components/setup/Print";
import { Rise } from "@/components/setup/Rise";
import { StoreBadges } from "@/components/setup/StoreBadges";
import { useClip } from "@/components/setup/useClip";
import { WifiLight } from "@/components/setup/WifiLight";
import { useColor } from "@/lib/color-context";
import { stageFor } from "@/lib/pdp";
import { pullToRefresh } from "@/lib/setup";
import { cn } from "@/lib/utils";
import { useRef } from "react";
import s from "./pdp.module.css";

const W = 340;
const H = 255;

/** A close-up of the back of the camera: a 340 x 255 window onto the 1060 x 820 cut-out. */
function CloseUp({ src, x, y, label, press, children }: { src: string; x: number; y: number; label: string; press?: boolean; children?: React.ReactNode }) {
  // The shutter is the strip above the body. Two copies of the photo let it move on its own.
  const photo = (clip?: string, className?: string) => (
    <div className={cn("absolute inset-0", className)} style={{ clipPath: clip }}>
      <Image src={src} alt="" fill sizes="(min-width: 1024px) 80rem, 150vw" />
    </div>
  );
  return (
    <div role="img" aria-label={label} className="relative overflow-hidden bg-kodak" style={{ aspectRatio: `${W}/${H}` }}>
      <div className="absolute" style={{ left: `${(-x / W) * 100}%`, top: `${(-y / H) * 100}%`, width: `${(1060 / W) * 100}%`, height: `${(820 / H) * 100}%` }}>
        {press ? (
          <>
            {photo("inset(0 0 89.6% 0)", s.press)}
            {photo("inset(10.1% 0 0 0)")}
          </>
        ) : (
          photo()
        )}
      </div>
      {children}
    </div>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col items-start gap-2.5 lg:gap-4">
      <span aria-hidden className="font-marker grid size-9 shrink-0 -rotate-6 place-items-center bg-kodak text-xl leading-none text-darkroom lg:size-11 lg:text-2xl">{n}</span>
      <div>
        <h3 className="display text-[1.5rem] leading-none lg:text-[1.9rem]">{title}</h3>
        <p className="mt-2 text-[1.0625rem] leading-snug text-darkroom/80">{children}</p>
      </div>
    </div>
  );
}

/** From the shutter to your phone, on the picked finish and the real app. */
export function ShutterToPhone() {
  const { variant } = useColor();
  const { cut } = stageFor(variant);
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
    <section id="how-it-works" aria-labelledby="how-title" className="scroll-mt-8 overflow-hidden bg-bluehour py-14 text-darkroom sm:py-20">
      <div className="shell">
        <h2 id="how-title" className="display text-[clamp(2.9rem,7.6vw,6.6rem)] leading-[0.9] text-overexpose">
          On your phone
          <br />
          <span className="font-marker edge-torn mt-[0.1em] inline-block -rotate-2 bg-kodak px-[0.18em] pb-[0.04em] font-normal text-darkroom">in seconds.</span>
        </h2>

        <div className="mt-11 grid gap-6 lg:mt-14 lg:grid-cols-[1.25fr_1fr] lg:grid-rows-2 lg:gap-x-8 lg:gap-y-7">
          <Rise>
            <Print rotate={-1} className="flex h-full items-center gap-4 pb-4 pr-4 pt-6 lg:gap-7 lg:py-3">
              <div className="w-[46%] shrink-0 lg:w-[20rem]">
                <CloseUp src={cut.back} x={615} y={-55} press label="The shutter button on top of the camera, being pressed" />
              </div>
              <Step n={1} title="Shoot.">Look through the viewfinder and press the shutter.</Step>
            </Print>
          </Rise>
          <Rise className="lg:row-start-2">
            <Print rotate={1} className="flex h-full items-center gap-4 pb-4 pr-4 pt-6 lg:gap-7 lg:py-3">
              <div className="w-[46%] shrink-0 lg:w-[20rem]">
                <CloseUp src={cut.back} x={620} y={286} label="The Wi-Fi button on the back of the camera, lit up white">
                  <svg aria-hidden viewBox={`620 286 ${W} ${H}`} className="absolute inset-0 h-full w-full">
                    <g transform="translate(790 414) scale(.97) translate(-739.3 -381.6)"><WifiLight /></g>
                  </svg>
                </CloseUp>
              </div>
              <Step n={2} title="Press Wi-Fi.">It connects straight to your phone. No internet, no cloud.</Step>
            </Print>
          </Rise>
          <Rise className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <Print rotate={-0.6} className="flex h-full items-center gap-6 px-4 py-6 sm:px-6 lg:gap-8">
              <div ref={player.root} className={cn("shrink-0", s.phone)}>
                <ClipPhone clip={pullToRefresh} player={player} name="app" screen={<Fingertip ref={finger} />} />
              </div>
              <Step n={3} title="There it is.">Pull down in the VHSMO app and your photos are there to keep or share.</Step>
            </Print>
          </Rise>
        </div>

        <div className="mt-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <StoreBadges />
          <p className="max-w-[30rem] text-[1.0625rem] font-medium leading-snug">
            Prefer a cable? Plug the camera into a computer over USB-C and copy your photos. No app needed.
          </p>
        </div>
      </div>
    </section>
  );
}

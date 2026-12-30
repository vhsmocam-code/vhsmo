"use client";

import Image from "next/image";
import { Rise } from "@/components/setup/Rise";
import { useColor } from "@/lib/color-context";
import { stageFor } from "@/lib/pdp";
import { cn } from "@/lib/utils";
import s from "./pdp.module.css";

/** Taking photos needs the camera and nothing else, so nothing else is in the picture. */
export function JustShoot() {
  const { variant } = useColor();
  const { cut } = stageFor(variant);
  return (
    <section id="how-it-works" aria-labelledby="shoot-title" className={cn("overflow-hidden bg-overexpose text-darkroom", s.roomy, s.light)}>
      <div className="shell grid gap-x-14 lg:grid-cols-12 lg:items-center">
        <div className="lg:order-2 lg:col-span-5">
          <h2 id="shoot-title" className="display text-[clamp(2rem,10.7vw,2.9rem)] sm:text-[4rem] lg:text-[clamp(2.5rem,4.15vw,3.3rem)] leading-[0.92]">
            Leave your phone
            <br />
            <span className="font-marker mt-[0.06em] inline-block -rotate-2 font-normal">in your pocket.</span>
          </h2>
          <p className="mt-7 max-w-[25rem] text-lg font-medium leading-relaxed lg:mt-9 lg:text-xl lg:leading-relaxed">
            Press the shutter and your photo saves to the camera. No phone, no app, no internet.
          </p>
        </div>

        <Rise className="-mx-4 mt-10 lg:order-1 lg:col-span-7 lg:-ml-16 lg:mr-0 lg:mt-0">
          <div className="relative aspect-[1060/820]">
            <Image src={cut.back} alt={`The back of a ${variant?.color ?? "Cherry Red"} VHSMO: a viewfinder, an on switch and no screen`} fill sizes="(min-width: 1024px) 48rem, 100vw" className={s.shadow} />
          </div>
        </Rise>
      </div>
    </section>
  );
}

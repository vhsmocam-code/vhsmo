"use client";

import Image from "next/image";
import { Note } from "@/components/setup/Ink";
import { Rise } from "@/components/setup/Rise";
import { useColor } from "@/lib/color-context";
import { stageFor } from "@/lib/pdp";
import { cn } from "@/lib/utils";
import { FinishDots } from "./FinishDots";
import s from "./pdp.module.css";

/**
 * The bare back of the camera, with what it leaves out written around it. The
 * drawing is 1240 x 1040 units with the 1060 x 820 cut-out at 90,130.
 */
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
          <FinishDots className="mt-6 lg:mt-8" />
        </div>

        <Rise className="-mx-4 mt-10 lg:order-1 lg:col-span-7 lg:-ml-16 lg:mr-0 lg:mt-0">
          <div className="relative aspect-[1240/1040]" role="img" aria-label={`The back of a ${variant?.color ?? "Cherry Red"} VHSMO, marked: no screen, no distractions`}>
            <div className="absolute left-[7.26%] top-[12.5%] h-[78.85%] w-[85.5%]">
              <Image src={cut.back} alt="" fill sizes="(min-width: 1024px) 42rem, 95vw" className={s.shadow} />
            </div>
            <svg aria-hidden viewBox="0 0 1240 1040" className="absolute inset-0 h-full w-full overflow-visible">
              <Note x={130} y={168} r={-4} size={96} delay={300}>no screen</Note>
              <Note x={450} y={1006} r={-3} size={96} delay={700}>no distractions</Note>
            </svg>
          </div>
        </Rise>
      </div>
    </section>
  );
}

"use client";

import Image from "next/image";
import { Ink, Note } from "@/components/setup/Ink";
import { Rise } from "@/components/setup/Rise";
import { useColor } from "@/lib/color-context";
import { stageFor } from "@/lib/pdp";
import { cn } from "@/lib/utils";
import { FinishDots } from "./FinishDots";
import s from "./pdp.module.css";

/**
 * The picked finish with someone's handwriting on it. The drawing is
 * 1240 x 1010 units with the 1060 x 820 cut-out at 90,150, so the arrows sit
 * on the photo itself at any size.
 */
export function MarkedUp() {
  const { variant } = useColor();
  const { cut } = stageFor(variant);
  const color = variant?.color ?? "Cherry Red";
  return (
    <section aria-labelledby="parts-title" className={cn("overflow-hidden bg-kodak text-darkroom", s.roomy, s.light)}>
      <div className="shell grid gap-x-10 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-5">
          <h2 id="parts-title" className="display text-[clamp(2.9rem,7.6vw,6.6rem)] leading-[0.9]">
            Nothing
            <br />
            to <span className="font-marker inline-block -rotate-3 font-normal">learn.</span>
          </h2>
          <p className="mt-7 max-w-[24rem] text-lg font-medium leading-relaxed lg:mt-9 lg:text-xl lg:leading-relaxed">
            Look through, press the shutter. Flash is built in. No screen, no menus.
          </p>
          <FinishDots className="mt-6 lg:mt-8" />
        </div>

        <Rise className="-mx-3 mt-10 lg:col-span-7 lg:mx-0 lg:mt-0">
          <div className="relative aspect-[1240/1010]" role="img" aria-label={`The front of a ${color} VHSMO, with the shutter, viewfinder, flash and lens labelled`}>
            <div className="absolute left-[7.26%] top-[14.85%] h-[81.2%] w-[85.5%]">
              <Image src={cut.front} alt="" fill sizes="(min-width: 1024px) 42rem, 95vw" className={s.shadow} />
            </div>
            <svg aria-hidden viewBox="0 0 1240 1010" className="absolute inset-0 h-full w-full overflow-visible" style={{ "--ink": 8 } as React.CSSProperties}>
              <Note x={60} y={92} r={-4} size={74} delay={300}>shutter</Note>
              <Ink d="M250 112 C 262 142, 290 168, 330 184 M304 158 L 334 186 L 296 196" delay={500} />
              <Note x={468} y={86} r={2} size={74} delay={700}>viewfinder</Note>
              <Ink d="M640 110 C 656 138, 656 170, 640 206 M614 180 L 638 210 L 668 188" delay={900} />
              <Note x={986} y={92} r={5} size={74} delay={1100}>flash</Note>
              <Ink d="M1058 120 C 1046 164, 990 194, 922 204 M954 172 L 916 206 L 962 224" delay={1300} />
              <g className="text-overexpose" stroke="none">
                <Note x={938} y={836} r={-5} size={74} delay={1500} className={variant?.sku === "VHSMO-BPK" ? "text-darkroom" : undefined}>lens</Note>
              </g>
              <g className={variant?.sku === "VHSMO-BPK" ? undefined : "text-overexpose"}>
                <Ink d="M926 812 C 880 812, 838 792, 806 750 M812 794 L 800 744 L 850 752" delay={1700} />
              </g>
            </svg>
          </div>
        </Rise>
      </div>
    </section>
  );
}

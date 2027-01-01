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
              <Note x={468} y={86} r={2} size={74} delay={700}>viewfinder</Note>
              <Note x={986} y={92} r={5} size={74} delay={1100}>flash</Note>
              <Note x={938} y={836} r={-5} size={74} delay={1500} className={variant?.sku === "VHSMO-BPK" ? "text-darkroom" : "text-overexpose"}>lens</Note>
              {/* White with a dark edge: the arrows cross from the yellow page onto the camera */}
              <g className="text-overexpose">
                <Ink over d="M250 112 C 262 150, 300 182, 350 196 M325 162 L 352 197 L 311 212" delay={500} />
                <Ink over d="M640 110 C 662 160, 656 230, 626 290 M618 247 L 625 292 L 666 271" delay={900} />
                <Ink over d="M1058 120 C 1050 190, 990 262, 908 318 M921 276 L 906 319 L 952 321" delay={1300} />
                <Ink over d="M926 812 C 880 812, 838 792, 806 750 M812 794 L 800 744 L 850 752" delay={1700} />
              </g>
            </svg>
          </div>
        </Rise>
      </div>
    </section>
  );
}

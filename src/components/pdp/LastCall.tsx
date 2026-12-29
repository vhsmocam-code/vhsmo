"use client";

import Image from "next/image";
import { track } from "@vercel/analytics";
import { useColor } from "@/lib/color-context";
import { stageFor } from "@/lib/pdp";
import { cn } from "@/lib/utils";
import { Backdrop } from "./Backdrop";
import { Price } from "./BuyHero";
import { FinishPicker } from "./FinishPicker";
import { OrderButton } from "./OrderButton";
import s from "./pdp.module.css";

/** The closing ask, on the same colour the page opened with. */
export function LastCall({ source }: { source: string }) {
  const { variant } = useColor();
  if (!variant) return null;
  const stage = stageFor(variant);
  const light = stage.tone === "light";
  return (
    <section aria-labelledby="last-title" className={cn("relative overflow-hidden", light ? "text-overexpose" : cn("text-darkroom", s.light))}>
      <Backdrop stage={stage} />
      <div className="shell relative grid items-center gap-x-12 gap-y-4 pb-16 pt-14 sm:py-20 lg:grid-cols-[1.1fr_1fr]">
        <div key={stage.bg} className={cn("relative -mx-2 aspect-[1060/820] lg:-ml-10 lg:mr-0", s.arrive)}>
          <Image src={stage.cut.side} alt={`VHSMO Camera in ${variant.color}`} fill sizes="(min-width: 1024px) 40rem, 95vw" className={cn("object-contain", s.shadow)} />
        </div>
        <div>
          <h2 id="last-title" className="display text-[clamp(2.7rem,5.6vw,4.9rem)] leading-[0.92]">
            Stop filming
            <br />
            the night.
            <br />
            <span className={cn("font-marker mt-1 inline-block -rotate-3 font-normal", light && "text-kodak")}>Be in it.</span>
          </h2>
          <Price className="mt-7" onDark />
          <div className="mt-4 max-w-md">
            <FinishPicker onDark />
            <OrderButton source={source} onOrder={() => track("pdp_final_cta_clicked", { finish: variant.color })} className="mt-4" />
          </div>
        </div>
      </div>
    </section>
  );
}

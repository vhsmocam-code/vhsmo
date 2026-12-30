"use client";

import Image from "next/image";
import { Rise } from "@/components/setup/Rise";
import { useColor } from "@/lib/color-context";
import { keySpecs, pdpSpecs, stageFor } from "@/lib/pdp";
import { cn } from "@/lib/utils";
import { Row } from "./Row";
import s from "./pdp.module.css";

/** The number that matters most, five plain facts, and the rest on tap. */
export function Specs() {
  const { variant } = useColor();
  const { cut } = stageFor(variant);
  return (
    <section id="specs" aria-labelledby="specs-title" className={cn("overflow-hidden bg-kodak text-darkroom", s.roomy, s.light)}>
      <div className="shell grid gap-x-16 lg:grid-cols-12 lg:items-center">
        <h2 id="specs-title" className="display text-[clamp(2.3rem,12.3vw,3.5rem)] leading-[0.9] sm:text-[4.5rem] lg:col-span-6 lg:self-end lg:text-[clamp(3.6rem,5.4vw,4.5rem)]">
          <span className="whitespace-nowrap">1,000+ photos.</span>
          <br />
          <span className="font-marker inline-block -rotate-3 font-normal">One charge.</span>
        </h2>

        <Rise className="-mx-2 mt-8 lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-1 lg:mx-0 lg:mt-6 lg:self-start">
          <div className="relative aspect-[1060/820]">
            <Image src={cut.side} alt={`A ${variant?.color ?? "Cherry Red"} VHSMO from the side, with its USB-C port`} fill sizes="(min-width: 1024px) 38rem, 95vw" className={s.shadow} />
          </div>
        </Rise>

        <div className="mt-9 lg:col-span-6 lg:mt-12 lg:self-start">
          <dl className="text-lg lg:text-xl">
            {keySpecs.map((k) => (
              <div key={k.label} className="flex items-baseline justify-between gap-6 border-t border-darkroom/20 py-3.5">
                <dt className="font-medium">{k.label}</dt>
                <dd className="text-right font-bold">{k.value}</dd>
              </div>
            ))}
          </dl>
          <div className="border-b border-darkroom/20">
            <Row title="All the specs" className="min-h-14 text-lg lg:text-xl">
              <div className="grid gap-y-8 pt-2">
                {pdpSpecs.map((g) => (
                  <div key={g.group}>
                    <h3 className="font-bold text-darkroom">{g.group}</h3>
                    <dl className="mt-2">
                      {g.items.map((it) => (
                        <div key={it.label} className="flex justify-between gap-6 border-t border-darkroom/20 py-2.5">
                          <dt>{it.label}</dt>
                          <dd className="text-right font-medium text-darkroom">{it.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ))}
              </div>
            </Row>
          </div>
        </div>
      </div>
    </section>
  );
}

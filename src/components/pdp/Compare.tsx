"use client";

import Image from "next/image";
import { Rise } from "@/components/setup/Rise";
import { useColor } from "@/lib/color-context";
import { rounds, stageFor } from "@/lib/pdp";
import s from "./pdp.module.css";

/** Head to head with the camera it gets compared to most. No other brands named. */
export function Compare() {
  const { variant } = useColor();
  return (
    <section id="compare" aria-labelledby="compare-title" className={`paper scroll-mt-8 overflow-hidden py-16 sm:py-24 ${s.light}`}>
      <div className="shell">
        <h2 id="compare-title" className="display text-[clamp(2.9rem,7.6vw,6.6rem)] leading-[0.9]">
          Old digicam
          <br />
          vs <span className="font-marker inline-block -rotate-3 font-normal">VHSMO.</span>
        </h2>
        <Rise className="-mx-[1.375rem] mt-10 sm:mx-auto sm:max-w-[60rem] lg:mt-14">
          <div className="relative">
            <span aria-hidden className="absolute inset-y-0 left-0 w-1/2 bg-[#cdccc8]" />
            <span aria-hidden className="absolute inset-y-0 right-0 w-1/2 bg-kodak" />
            <div aria-hidden className="relative grid grid-cols-2 items-center pb-8 pt-7 sm:pb-12 sm:pt-10">
              <Digicam className="mx-auto w-[80%] max-w-[19.5rem]" />
              <div className="relative mx-auto aspect-[1060/820] w-[78%] max-w-[19rem] -rotate-6">
                <Image src={stageFor(variant).cut.front} alt="" fill sizes="(min-width: 640px) 19rem, 40vw" className={s.shadow} />
              </div>
            </div>
            <ul className="relative">
              {rounds.map((r) => (
                <li key={r.label} className="relative grid grid-cols-2 border-t-2 border-darkroom/20 text-center">
                  <h3 className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-darkroom px-3.5 py-1 text-[0.8125rem] font-bold text-overexpose sm:px-5 sm:py-1.5 sm:text-base">{r.label}</h3>
                  <p className="grid place-items-center px-3 pb-8 pt-9 text-xl font-semibold leading-tight text-darkroom/85 sm:px-8 sm:pb-11 sm:pt-12 sm:text-[1.75rem]">
                    <span className="text-balance">
                      <span className="sr-only">Old digicam: </span>
                      <s className="decoration-[#c4152b]/70 decoration-[1.5px] sm:decoration-2">{r.old}</s>
                    </span>
                  </p>
                  <p className="font-marker grid place-items-center px-3 pb-8 pt-9 text-[1.375rem] leading-[1.15] sm:px-8 sm:pb-11 sm:pt-12 sm:text-[2rem]">
                    <span>
                      <span className="sr-only">VHSMO: </span>
                      {r.ours}
                    </span>
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </Rise>
      </div>
    </section>
  );
}

/** Any old silver point-and-shoot, seen from the back: mostly screen and buttons. */
function Digicam({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 160" className={className} fill="none">
      <rect x="150" y="6" width="34" height="14" rx="4" fill="#8d8b86" />
      <rect x="4" y="16" width="232" height="140" rx="18" fill="#a9a7a1" />
      <rect x="4" y="16" width="232" height="12" rx="6" fill="#bcbab4" />
      <rect x="18" y="38" width="140" height="102" rx="6" fill="#2a2422" />
      <rect x="26" y="46" width="124" height="86" rx="2" fill="#54606a" />
      <path d="M40 66h56M40 82h72M40 98h44M40 114h62" stroke="#c9ced2" strokeWidth="6" strokeLinecap="round" />
      <rect x="126" y="52" width="16" height="9" rx="2" fill="none" stroke="#e5484d" strokeWidth="2.5" />
      <rect x="128" y="54.500" width="4" height="4" fill="#e5484d" />
      <circle cx="198" cy="92" r="24" fill="#8d8b86" />
      <circle cx="198" cy="92" r="10" fill="#bcbab4" />
      <rect x="172" y="42" width="22" height="11" rx="5.500" fill="#8d8b86" />
      <rect x="202" y="42" width="22" height="11" rx="5.500" fill="#8d8b86" />
      <rect x="172" y="129" width="22" height="11" rx="5.500" fill="#8d8b86" />
      <rect x="202" y="129" width="22" height="11" rx="5.500" fill="#8d8b86" />
    </svg>
  );
}

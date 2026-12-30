"use client";

import Image from "next/image";
import { looks } from "@/lib/pdp";
import { cn } from "@/lib/utils";
import s from "./pdp.module.css";
import { useShutter } from "./useShutter";

/** The camera's two filters on one real photo. Tapping one switches it through a shutter, like the app does. */
export function Looks() {
  const { picked, shown, pick, face, edges } = useShutter();
  return (
    <section id="filters" aria-labelledby="looks-title" className={cn("relative overflow-hidden bg-darkroom text-overexpose", s.tall)}>
      <div className={cn("absolute inset-x-0 top-0", s.lookPhoto)}>
        {looks.map((l, i) => (
          <Image
            key={l.src}
            src={l.src}
            alt={i === shown ? l.alt : ""}
            aria-hidden={i !== shown}
            fill
            sizes="(max-width: 767px) 230vw, 100vw"
            className={cn("object-cover object-[68%_45%]", i !== shown && "opacity-0")}
          />
        ))}
        <svg aria-hidden className="absolute inset-0 h-full w-full">
          <path ref={face} fillRule="evenodd" className="fill-darkroom-deep" />
          <path ref={edges} fill="none" strokeWidth={1.5} className="stroke-overexpose/20" />
        </svg>
        <div aria-hidden className={cn("absolute inset-0", s.veil)} />
      </div>

      <div className="absolute inset-x-0 bottom-0">
        <div className="shell pb-7 lg:pb-12">
          <h2 id="looks-title" className="display text-[clamp(2.7rem,13vw,3.4rem)] leading-[0.9] sm:text-[clamp(3.4rem,6vw,5.6rem)]">
            Two looks.
            <br />
            <span className="font-marker inline-block -rotate-3 font-normal text-kodak">One tap.</span>
          </h2>
          <p className="mt-5 max-w-[25rem] text-[1.0625rem] font-medium leading-relaxed lg:mt-7 lg:text-xl lg:leading-relaxed">
            Switch filters in real time from the VHSMO app. Your pick stays on the camera.
          </p>
          <div role="group" aria-label="Filter" className="mt-5 flex gap-2.5 lg:mt-7">
            {looks.map((l, i) => (
              <button
                key={l.name}
                type="button"
                onClick={() => pick(i)}
                aria-pressed={i === picked}
                className="min-h-12 rounded-full border-2 border-overexpose bg-darkroom/60 px-5 font-bold transition-colors duration-200 hover:bg-darkroom aria-pressed:border-kodak aria-pressed:bg-kodak aria-pressed:text-darkroom sm:px-7 sm:text-lg"
              >
                {l.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

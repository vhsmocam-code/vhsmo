import Image from "next/image";
import { moments } from "@/lib/pdp";
import { cn } from "@/lib/utils";
import s from "./pdp.module.css";

/**
 * A wall of photos the camera took, each one whole, with the headline over the
 * middle. The two photos without close-up faces sit under the words: the middle
 * row on phones (2 x 3), the middle column from `sm` up (3 x 2).
 */
export function Moments() {
  return (
    <section id="moments" aria-labelledby="moments-title" className="relative scroll-mt-16 overflow-hidden bg-darkroom-deep text-overexpose sm:scroll-mt-20">
      <div className="grid grid-cols-2 sm:grid-cols-3">
        {moments.map((p) => (
          <div key={p.src} className={cn("relative aspect-[4/3]", p.wide)}>
            <Image src={p.src} alt={p.alt} fill sizes="(min-width: 640px) 34vw, 50vw" className="object-cover" />
          </div>
        ))}
      </div>

      <div className={cn("absolute inset-0 flex flex-col items-center justify-center text-center", s.dusk)}>
        <h2 id="moments-title" className="display text-[clamp(1.9rem,10.4vw,3.6rem)] leading-[0.95] sm:text-[clamp(2.6rem,6.2vw,7.5rem)]">
          The moments
          <br />
          your phone <span className="font-marker inline-block -rotate-3 font-normal text-kodak">ruins.</span>
        </h2>
        <p className="mt-3 text-[0.9375rem] font-medium leading-snug lg:mt-6 lg:text-xl">All shot on VHSMO. No edits.</p>
      </div>
    </section>
  );
}

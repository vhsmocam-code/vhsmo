import Image from "next/image";
import { MagneticButton } from "@/components/brand/MagneticButton";
import { Sticker } from "@/components/brand/Sticker";
import { HeroVideo } from "./HeroVideo";
import { Print } from "./Print";
import s from "./setup.module.css";

/**
 * Deep blue, one huge yellow line, and the real camera leaning into it. The
 * walkthrough video is taped on as a print.
 */
export function SetupHero() {
  return (
    <section
      aria-labelledby="setup-title"
      className="relative z-10 bg-[#0068c9] text-kodak"
    >
      <div className="shell relative grid pb-14 pt-20 sm:pt-28 lg:min-h-[min(52rem,calc(100svh-3rem))] lg:grid-cols-12 lg:grid-rows-[1fr_auto] lg:pb-14 lg:pt-24">
        <h1
          id="setup-title"
          className="display relative z-20 text-[clamp(4.6rem,23vw,9rem)] lg:col-span-12 lg:row-start-1 lg:self-center lg:text-[clamp(8rem,min(15vw,27svh),13.5rem)]"
        >
          Set it
          <br />
          <span className={`font-marker inline-block font-normal leading-[0.7] tracking-normal text-[1.42em] ${s.slap}`}>
            up<span className="hidden lg:inline">.</span>
          </span>
        </h1>

        {/* The camera: cuts across the headline, over the edge of the page */}
        <div
          className={`pointer-events-none relative z-10 -mr-[16vw] -mt-[24vw] ml-auto w-[86vw] max-w-[36rem] sm:-mr-10 sm:-mt-40 lg:absolute lg:right-0 lg:top-[5.5rem] lg:mt-0 lg:w-[min(56%,46rem,92svh)] lg:max-w-none ${s.lean}`}
        >
          <Image
            src="/setup/marked/side.webp"
            alt="A baby pink VHSMO camera"
            width={884}
            height={760}
            priority
            sizes="(min-width: 1024px) 43rem, 90vw"
            className="block h-auto w-full drop-shadow-[0.6rem_1rem_0_rgba(31,26,24,0.16)]"
          />
        </div>

        <div className="relative z-20 mt-4 lg:col-span-4 lg:row-start-2 lg:mt-0">
          <p className="max-w-[22rem] text-lg font-medium leading-snug sm:text-xl">
            From switching it on to seeing your photos on your phone. It takes a
            few minutes.
          </p>
          <div className="mt-6">
            <MagneticButton
              href="#shoot"
              className="bg-kodak text-darkroom hover:shadow-[0_0_0_6px_rgba(253,241,0,0.3)]"
            >
              Let&apos;s go
              <span aria-hidden>↓</span>
            </MagneticButton>
          </div>
        </div>

        <div className="relative z-20 mx-auto mt-14 w-full max-w-md lg:col-span-4 lg:col-start-5 lg:row-start-2 lg:-mt-20 lg:mb-1 lg:ml-6 lg:max-w-[21rem] lg:self-end">
          <Print rotate={2} className="pb-3 sm:pb-4">
            <HeroVideo />
            <p className="font-marker px-1 pt-3 text-lg leading-tight">or just watch us do it</p>
          </Print>
          <Sticker variant="darkroom" size="md" rotate={-6} className="absolute -left-3 -top-5 z-20">
            play me
          </Sticker>
        </div>
      </div>
    </section>
  );
}

"use client";

import Image from "next/image";
import { DriftRow } from "@/components/brand/DriftRow";
import { Marquee } from "@/components/brand/Marquee";
import { Reveal } from "@/components/brand/Reveal";
import { Scribble } from "@/components/brand/Scribble";
import { shotOn } from "@/lib/landing";

/** One auto-scrolling row of photos. The drift / drag / fling engine lives in
 *  `DriftRow`, shared with the review wall. The strip is repeated so a single
 *  half comfortably overflows even ultrawide screens. */
function GalleryTrack({
  photos,
  direction,
  speed,
}: {
  photos: typeof shotOn.photos;
  direction: "left" | "right";
  /** pixels per second */
  speed: number;
}) {
  const strip = [...photos, ...photos];

  return (
    <DriftRow direction={direction} speed={speed} className="items-center">
      {strip.map((photo, i) => (
        <div key={i} className="shrink-0 px-3 md:px-4">
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/5">
            <Image
              src={photo.src}
              alt={photo.alt}
              width={480}
              height={320}
              sizes="(min-width: 768px) 420px, (min-width: 640px) 330px, 240px"
              draggable={false}
              className="block h-[160px] w-auto object-contain sm:h-[220px] md:h-[280px]"
            />
          </div>
        </div>
      ))}
    </DriftRow>
  );
}

export function ShotOn() {
  // Split the roll across the two rows rather than repeating the whole set in
  // each - with 26 prints, reusing every photo per track quadruples the DOM
  // for no visual gain.
  const mid = Math.ceil(shotOn.photos.length / 2);
  const topRow = shotOn.photos.slice(0, mid);
  const bottomRow = shotOn.photos.slice(mid);

  return (
    <section
      id="photos"
      aria-label="Shot on VHSMO"
      className="relative overflow-hidden bg-darkroom-deep  text-halide pb-12 sm:pb-12"
    >
      <Marquee text={`shot on VHSMO · ${shotOn.marquee}`} variant="kodak" />

      {/* Running head - matches the eyebrow pattern used across the site */}
      <div className="shell relative mb-14 mt-16 text-center">
   

        <Reveal delay={0.05}>
          <h2 className="display mx-auto mt-12 max-w-4xl text-[clamp(2.2rem,4.5vw,4.25rem)] leading-[0.95] text-overexpose">
            Real moments.{" "}
            <span className="relative inline-block text-kodak">
              No filters.
              <Scribble className="absolute -bottom-1 left-0 h-2.5 w-full" />
            </span>
          </h2>
        </Reveal>
      </div>

      {/* Auto-scrolling gallery - two rows drifting in opposite directions */}
      <div className="relative flex flex-col gap-6 md:gap-8">
        <GalleryTrack photos={topRow} direction="left" speed={60} />
        <GalleryTrack
          photos={[...bottomRow].reverse()}
          direction="right"
          speed={52}
        />

        {/* Soft edge fades so prints dissolve into the dark instead of clipping */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-darkroom-deep to-transparent sm:w-32"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-darkroom-deep to-transparent sm:w-32"
        />
      </div>
    </section>
  );
}

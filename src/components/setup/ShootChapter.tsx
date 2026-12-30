import { chapters } from "@/lib/setup";
import { Scribble } from "@/components/brand/Scribble";
import { SECTION_ANCHOR } from "./anchors";
import { MarkedCamera } from "./MarkedCamera";

/** Chapter 1: the back of a real VHSMO, marked up by hand. */
export function ShootChapter() {
  return (
    <section
      id="shoot"
      aria-labelledby="shoot-title"
      className={`paper relative overflow-x-clip pb-16 pt-12 sm:pb-24 sm:pt-20 lg:pb-28 lg:pt-16 ${SECTION_ANCHOR}`}
    >
      <div className="shell">
        <MarkedCamera
          heading={
            <h2 id="shoot-title" aria-label={chapters[0].title} className="display text-[clamp(2.6rem,6vw,5rem)]">
              Switch on and{" "}
              <span className="font-marker relative inline-block font-normal tracking-normal">
                shoot.
                <Scribble className="absolute -bottom-2 left-0 h-3 w-full" />
              </span>
            </h2>
          }
        />
      </div>
    </section>
  );
}

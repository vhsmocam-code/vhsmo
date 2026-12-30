import Image from "next/image";
import { Scribble } from "@/components/brand/Scribble";
import { charging, tips } from "@/lib/setup";
import { ANCHOR, SECTION_ANCHOR } from "./anchors";
import { ChargingCamera } from "./ChargingCamera";
import { Print } from "./Print";
import { Rise } from "./Rise";

const TILT = [-2, 1.4, -1.2, 2.2];

/** Chapter 3: charging on the real camera, then four habits as a strip of prints. */
export function CareChapter() {
  return (
    <section id="care" aria-labelledby="care-title" className={`paper overflow-x-clip py-14 text-darkroom sm:py-20 lg:pb-24 lg:pt-14 ${SECTION_ANCHOR}`}>
      <div className="shell">
        <div id={charging.id} className={ANCHOR}>
          <ChargingCamera
            heading={
              <h2 id="care-title" className="display text-[clamp(2.6rem,6vw,5rem)] leading-[0.92]">
                Power up. Get back{" "}
                <span className="relative inline-block">
                  <span className="font-marker whitespace-nowrap font-normal">out there.</span>
                  <Scribble className="absolute -bottom-1.5 left-0 h-2.5 w-full" />
                </span>
              </h2>
            }
          >
            <dl className="mt-9 grid grid-cols-[auto_1fr] gap-x-8 sm:gap-x-10">
              {charging.facts.map((f) => (
                <div key={f.label} className="flex flex-col">
                  <dt className="order-2 mt-2 text-[0.95rem] leading-snug text-darkroom/80">{f.label}</dt>
                  <dd className="display whitespace-nowrap text-[clamp(2.6rem,4.6vw,4.25rem)] leading-none">{f.value}</dd>
                </div>
              ))}
            </dl>
          </ChargingCamera>
        </div>

        <div id={tips.id} className={`mt-20 sm:mt-28 ${ANCHOR}`}>
          <h3 className="display max-w-2xl text-balance text-[clamp(1.9rem,3.6vw,3.2rem)] leading-[0.95]">{tips.title}</h3>
          <Rise>
            <ul
              tabIndex={0}
              aria-label={tips.title}
              className="-mx-[clamp(1.375rem,4vw,5rem)] mt-6 flex snap-x snap-mandatory gap-6 overflow-x-auto px-[clamp(1.375rem,4vw,5rem)] pb-4 pt-6 [scroll-padding-inline:clamp(1.375rem,4vw,5rem)] [scrollbar-width:none] lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-7 lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden"
            >
              {tips.items.map((tip, i) => (
                <li key={tip.title} className="w-[72vw] max-w-[18rem] shrink-0 snap-start lg:w-auto lg:max-w-none">
                  <Print rotate={TILT[i]}>
                    <div className="relative aspect-[4/3] overflow-hidden bg-darkroom">
                      <Image src={tip.photo} alt="" fill sizes="(min-width: 1024px) 20rem, 72vw" className="object-cover" />
                    </div>
                    <h4 className="font-marker px-1 pb-1 pt-3 text-[1.35rem] leading-tight">{tip.title}</h4>
                  </Print>
                  <p className="mt-5 max-w-[19rem] text-[1.0625rem] leading-relaxed text-darkroom/80">{tip.body}</p>
                </li>
              ))}
            </ul>
          </Rise>
        </div>
      </div>
    </section>
  );
}

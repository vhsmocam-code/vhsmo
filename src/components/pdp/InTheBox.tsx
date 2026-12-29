import Image from "next/image";
import { Sticker } from "@/components/brand/Sticker";
import { Print } from "@/components/setup/Print";
import { Rise } from "@/components/setup/Rise";
import { keyNumbers } from "@/lib/pdp";
import { boxContents, specifications } from "@/lib/products";
import { Row } from "./Row";
import s from "./pdp.module.css";

/** What arrives, on a buyer's own table, and the numbers behind it. */
export function InTheBox() {
  return (
    <section id="whats-in-box" aria-labelledby="box-title" className={`scroll-mt-8 overflow-hidden bg-overexpose py-14 text-darkroom sm:py-20 ${s.light}`}>
      <div className="shell">
        <div className="grid gap-x-16 gap-y-10 lg:grid-cols-2 lg:items-center">
          <h2 id="box-title" className="display text-[clamp(2.9rem,7.6vw,6.6rem)] leading-[0.9] lg:self-end">
            All in
            <br />
            the <span className="font-marker inline-block -rotate-3 font-normal">box.</span>
          </h2>
          <Rise className="lg:col-start-1 lg:row-span-2 lg:row-start-1">
            <Print rotate={-1.5} className="pb-3">
              <div className="relative aspect-[900/980]">
                <Image
                  src="/pdp/flatlay.webp"
                  alt="A VHSMO box on a marble table with everything from it: the camera, a wrist lanyard, a USB-C cable and a setup card"
                  fill
                  sizes="(min-width: 1024px) 36rem, 92vw"
                  className="object-cover"
                />
                <Sticker size="sm" rotate={-5} className="sm:!text-lg absolute left-[52%] top-[74.5%]">camera</Sticker>
                <Sticker size="sm" rotate={4} className="sm:!text-lg absolute bottom-[2%] left-[62%]">USB-C cable</Sticker>
                <Sticker size="sm" rotate={6} className="sm:!text-lg absolute right-[2%] top-[28%]">lanyard</Sticker>
                <Sticker size="sm" rotate={-4} className="sm:!text-lg absolute bottom-[6%] left-[4%]">setup card</Sticker>
              </div>
              <p className="px-1 pt-2.5 text-[0.8125rem] font-medium">Photo by @nikhil._.vijaywargiya, who picked Baby Pink</p>
            </Print>
          </Rise>
          <ul className="lg:self-start">
            {boxContents.map((b) => (
              <li key={b.item} className="border-t-2 border-darkroom/15 py-4">
                <p className="display flex flex-wrap items-center gap-x-3 gap-y-1 text-[1.5rem] leading-none lg:text-[1.75rem]">
                  {b.item}
                  {b.icon === "card" && <span className="font-marker -rotate-2 bg-kodak px-2 py-0.5 text-base font-normal tracking-normal">already inside</span>}
                </p>
                <p className="mt-1.5 text-[1.0625rem] text-darkroom/80">{b.icon === "card" ? "Room for 3,000+ photos" : b.detail}</p>
              </li>
            ))}
          </ul>
        </div>

        <div id="specs" className="scroll-mt-24 pt-14 lg:pt-20">
          <h3 className="sr-only">Specs</h3>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-7 sm:grid-cols-3 lg:flex lg:justify-between lg:gap-x-8">
            {keyNumbers.map((k) => (
              <div key={k.value} className="flex flex-col-reverse justify-end last:max-sm:col-span-2">
                <dt className="mt-1.5 lg:max-w-[10rem] text-[1.0625rem] leading-snug text-darkroom/80">{k.label}</dt>
                <dd className="display text-[clamp(1.75rem,min(8.6vw,3rem),2.1rem)] sm:text-[clamp(2.1rem,3.9vw,3.5rem)] leading-none">{k.value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-9 border-b border-darkroom/20 lg:mt-12">
            <Row title="All the specs" className="min-h-14 text-lg">
              <div className="grid gap-x-14 gap-y-8 pt-2 sm:grid-cols-2">
                {specifications.map((g) => (
                  <div key={g.group}>
                    <h4 className="font-bold text-darkroom">{g.group}</h4>
                    <dl className="mt-2">
                      {g.items.map((it) => (
                        <div key={it.label} className="flex justify-between gap-6 border-t border-darkroom/15 py-2.5">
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

import Image from "next/image";
import { Sticker } from "@/components/brand/Sticker";
import { Print } from "@/components/setup/Print";
import { Rise } from "@/components/setup/Rise";
import s from "./pdp.module.css";

/** What arrives, on a buyer's own table. The stickers are the list. */
export function InTheBox() {
  return (
    <section id="whats-in-box" aria-labelledby="box-title" className={`scroll-mt-8 overflow-hidden bg-overexpose text-darkroom ${s.roomy}`}>
      <div className="shell">
        <div className="grid gap-x-16 gap-y-8 lg:grid-cols-2 lg:gap-y-10 lg:items-center">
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
          <p className="max-w-[26rem] text-lg font-medium leading-relaxed lg:self-start lg:text-xl lg:leading-relaxed">
            Your camera, a lanyard, a USB-C cable and a setup card. The 4GB memory card is already inside, so you can shoot right away.
          </p>
        </div>
      </div>
    </section>
  );
}

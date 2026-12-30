import { MagneticButton } from "@/components/brand/MagneticButton";
import { RESERVE_HREF } from "@/lib/landing";
import { Rise } from "./Rise";

/** The ending: the landing page's blue and yellow panels. */
export function SetupClosing() {
  return (
    <section aria-label="Get your VHSMO" className="paper pb-14 sm:pb-20">
      <Rise className="shell grid gap-4 md:grid-cols-2 md:gap-5">
        <div className="flex min-h-[15.5rem] sm:min-h-[19rem] flex-col justify-between gap-8 bg-bluehour p-6 sm:p-9 lg:min-h-[24rem]">
          <p className="font-marker -rotate-3 text-[clamp(2.4rem,4.6vw,4rem)] leading-[0.95] text-overexpose">
            don&apos;t have
            <br />
            one yet?
          </p>
          <div className="self-end">
            <MagneticButton href={RESERVE_HREF} className="px-6 py-3.5 text-base sm:px-7 sm:py-4 sm:text-lg">
              Get your VHSMO
              <span aria-hidden>→</span>
            </MagneticButton>
          </div>
        </div>
        <div className="flex min-h-[15.5rem] sm:min-h-[19rem] flex-col justify-between gap-8 bg-kodak p-6 text-darkroom sm:p-9 lg:min-h-[24rem]">
          <p className="display text-[clamp(2.4rem,4.6vw,4rem)] leading-[0.92]">
            Stay in
            <br />
            the moment.
            <br />
            Relive it later.
          </p>
          <span aria-hidden className="font-marker -rotate-[10deg] self-end text-3xl sm:text-4xl">VHSMO</span>
        </div>
      </Rise>
    </section>
  );
}

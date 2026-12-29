import Image from "next/image";
import { connect } from "@/lib/setup";
import { cn } from "@/lib/utils";
import { ANCHOR, SECTION_ANCHOR } from "./anchors";
import { Ink } from "./Ink";
import { JoinDetails } from "./JoinDetails";
import { Print } from "./Print";
import { Rise } from "./Rise";
import { StoreBadges } from "./StoreBadges";
import { UpdateNotice } from "./UpdateNotice";
import s from "./setup.module.css";

/** Chapter 2, in the order people do it: the update, the app, the Wi-Fi button. */
export function PhotosChapter() {
  const { app, wifi } = connect;
  return (
    <section
      id="photos-app"
      aria-labelledby="photos-app-title"
      className={cn("relative overflow-x-clip bg-bluehour pb-16 pt-14 sm:pb-24 sm:pt-20", SECTION_ANCHOR)}
    >
      <span id="step-5" className="absolute top-0 scroll-mt-28 sm:scroll-mt-32" />
      <div className="shell">
        <h2 id="photos-app-title" className="display text-[clamp(2.9rem,7.6vw,6.6rem)] leading-[0.9] text-overexpose">
          Your photos,
          <br />
          right on your{" "}
          <span className="font-marker edge-torn mt-[0.1em] inline-block -rotate-2 bg-kodak px-[0.18em] pb-[0.04em] font-normal text-darkroom">phone.</span>
        </h2>

        <Rise className="mt-14 sm:mt-16">
          <UpdateNotice />
        </Rise>

        <div className="mt-12 grid gap-x-8 gap-y-12 lg:mt-14 lg:grid-cols-12">
          <Rise className="lg:col-span-5">
            <Print tape={false} className="flex h-full flex-col overflow-hidden p-6 sm:p-8">
              <h3 className="display text-[clamp(1.9rem,2.9vw,2.6rem)] leading-[0.95]">{app.title}</h3>
              <p className="mt-3 max-w-[22rem] text-[1.0625rem] leading-relaxed text-darkroom/80">{app.body}</p>
              <StoreBadges tone="light" className="mt-6" />
              {/* The app itself, rising out of the print */}
              <div aria-hidden className="relative -mb-6 mt-8 h-56 sm:-mb-8 sm:h-72 lg:h-auto lg:min-h-64 lg:flex-1">
                <div className="absolute inset-0 -inset-x-6 bg-kodak sm:-inset-x-8" />
                <div className="absolute left-1/2 top-6 w-52 -translate-x-1/2 -rotate-3 rounded-[2rem] lg:w-[19.5rem] lg:rounded-[2.6rem] bg-[#0b0a09] p-1.5 shadow-[0.3rem_0.6rem_1.2rem_rgba(31,26,24,0.35)] sm:w-60">
                  <div className="relative aspect-[900/1958] overflow-hidden rounded-[1.65rem] lg:rounded-[2.2rem]">
                    <Image src="/setup/step-05/tour-rolls.webp" alt="" fill sizes="20rem" className="object-cover" />
                  </div>
                </div>
              </div>
            </Print>
          </Rise>

          <div id="step-4" className={cn("lg:col-span-7", ANCHOR)}>
            <Rise>
              <Print className="sm:p-4">
                {/* The real button. Units are the photo's own pixels. */}
                <div
                  role="img"
                  aria-label="The round Wi-Fi button on the back of the camera, lit up white"
                  className="relative aspect-[340/215] overflow-hidden bg-[#f8b4cb]"
                >
                  <div className="absolute left-[-167.35%] top-[-125.6%] aspect-[960/720] w-[282.35%]">
                    <Image src="/setup/marked/back.webp" alt="" fill sizes="(min-width: 1024px) 110rem, 280vw" />
                  </div>
                  <svg aria-hidden viewBox="569 270 340 215" className="absolute inset-0 h-full w-full text-darkroom">
                    <g className={s.lit} fill="none" stroke="#fff" strokeLinecap="round">
                      <circle cx="739.3" cy="381.6" r="43.5" strokeWidth="5.5" />
                      <path d="M715 376 C 726 361, 753 361, 764 376" strokeWidth="6" />
                      <path d="M725 386 C 732 378, 747 378, 754 386" strokeWidth="5.5" />
                      <circle cx="738.4" cy="397.6" r="4.6" fill="#fff" stroke="none" />
                    </g>
                    <g style={{ "--ink": 4 } as React.CSSProperties}>
                      <Ink d="M700 306 C 754 284, 826 316, 828 376 C 830 444, 776 474, 724 468 C 664 460, 640 412, 652 362 C 660 328, 690 304, 730 298" delay={250} />
                    </g>
                  </svg>
                </div>
                <div className="px-3 pb-3 pt-5 sm:px-4 sm:pb-4 sm:pt-6">
                  <h3 className="display text-[clamp(1.9rem,2.9vw,2.6rem)] leading-[0.95]">{wifi.title}</h3>
                  <p className="mt-3 max-w-[34rem] text-[1.0625rem] leading-relaxed text-darkroom/80">{wifi.body}</p>
                </div>
              </Print>
            </Rise>
            <JoinDetails />
          </div>
        </div>
      </div>
    </section>
  );
}

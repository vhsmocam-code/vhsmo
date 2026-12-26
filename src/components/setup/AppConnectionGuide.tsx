import { ChevronDown, RefreshCw } from "lucide-react";
import { Reveal } from "@/components/brand/Reveal";
import { cn } from "@/lib/utils";
import { appGuide } from "@/lib/setup";
import { LoopVideo } from "./LoopVideo";
import { JoinDetails } from "./JoinDetails";
import { MediaSlot } from "./MediaSlot";
import { AppShowcase } from "./AppShowcase";
import { StoreBadges } from "./StoreBadges";

/**
 * Step 05. A camera visual up top, then the app itself: one pinned phone
 * whose real screens change as people scroll (see AppShowcase).
 */
export function AppConnectionGuide() {
  return (
    <section
      id={appGuide.id}
      aria-labelledby={`${appGuide.id}-title`}
      className="section scroll-mt-16"
    >
      <div className="shell">
        <div className="grid grid-cols-12 items-center gap-y-8 lg:gap-y-10 lg:gap-x-10 xl:gap-x-16">
          <div className="col-span-12 lg:order-2 lg:col-span-5 lg:col-start-8">
            <Reveal>
              <span className="font-marker block text-5xl leading-none tabular-nums text-kodak sm:text-7xl">
                {appGuide.number}
              </span>
              <h2
                id={`${appGuide.id}-title`}
                className="display mt-5 text-[clamp(2rem,4.4vw,3.8rem)] text-halide"
              >
                {appGuide.title}
              </h2>
              <p className="mt-6 max-w-md text-lg leading-relaxed text-halide/75">
                {appGuide.body}
              </p>
              <StoreBadges className="mt-8" />
            </Reveal>
          </div>
          {/* Phones: say it first, before they open the app */}
          <div className="col-span-12 mx-auto w-full max-w-xl lg:hidden">
            <Reveal>
              <FirmwareNotice compact />
            </Reveal>
          </div>
          <div className="col-span-12 mx-auto w-full max-w-xl lg:order-1 lg:col-span-6 lg:max-w-none">
            <MediaSlot config={appGuide.media} />
          </div>
        </div>

        {/* The app itself: pinned phone on laptops, a plain list on phones */}
        <AppShowcase />

        {/* Laptops: the update notice follows the app tour */}
        <Reveal className="mx-auto mt-16 hidden max-w-3xl lg:block">
          <FirmwareNotice />
        </Reveal>

        <Reveal className="mx-auto mt-14 max-w-md">
          <JoinDetails />
        </Reveal>
      </div>
    </section>
  );
}

/**
 * First connection triggers a compulsory firmware update. `compact` is the
 * phone version: a short banner, with the detail one tap away.
 */
function FirmwareNotice({ compact = false }: { compact?: boolean }) {
  const f = appGuide.firmware;
  if (compact) {
    return (
      <div className="border-2 border-kodak/70 bg-darkroom-deep/60 p-4">
        <div className="flex items-center gap-2">
          <RefreshCw aria-hidden className="size-4 text-kodak" />
          <span className="eyebrow text-kodak">{f.tag}</span>
        </div>
        <h3 className="display mt-2 text-xl text-halide">{f.title}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-halide/75">{f.short}</p>
        <details className="group mt-3 border-t border-halide/15 pt-3">
          <summary className="flex min-h-9 cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-kodak [&::-webkit-details-marker]:hidden">
            What to expect
            <ChevronDown aria-hidden className="size-4 transition-transform group-open:rotate-180" />
          </summary>
          <p className="mt-2 text-sm leading-relaxed text-halide/75">{f.body}</p>
          <ul className="mt-3 flex flex-col gap-2 text-sm leading-relaxed text-halide/80">
            {f.points.map((point) => (
              <li key={point} className="flex gap-3">
                <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-kodak" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
          <UpdateFlow className="mt-5" />
        </details>
      </div>
    );
  }
  return (
    <div className="border-2 border-kodak/70 bg-darkroom-deep/60 p-5 sm:p-8">
      <div className="flex items-center gap-3">
        <RefreshCw aria-hidden className="size-5 text-kodak" />
        <span className="eyebrow text-kodak">{f.tag}</span>
      </div>
      <h3 className="display mt-4 text-[clamp(1.4rem,3vw,2.2rem)] text-halide">{f.title}</h3>
      <p className="mt-4 max-w-xl text-base leading-relaxed text-halide/75">{f.body}</p>
      <ul className="mt-6 flex flex-col gap-3 text-sm leading-relaxed text-halide/80 sm:text-base">
        {f.points.map((point) => (
          <li key={point} className="flex gap-3">
            <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-kodak" />
            <span>{point}</span>
          </li>
        ))}
      </ul>
      <UpdateFlow className="mt-8" />
    </div>
  );
}

/** The update, start to finish, in one phone: tap, wait, done. */
function UpdateFlow({ className }: { className?: string }) {
  const { flow } = appGuide.firmware;
  return (
    <figure className={cn("flex flex-col items-center sm:items-start", className)}>
      <div className="@container relative w-[min(56vw,13rem)]">
        <div className="rounded-[15cqw] bg-[#0b0a09] p-[2.7cqw] shadow-[0_1.2rem_2rem_-0.6rem_rgba(0,0,0,0.7)] ring-1 ring-white/10">
          <div className="relative aspect-[721/1568] overflow-hidden rounded-[12.5cqw] bg-darkroom-deep">
            <LoopVideo sources={flow.sources} poster={flow.poster} label={flow.label} fit="cover" />
          </div>
        </div>
      </div>
      <figcaption className="mt-3 flex flex-wrap justify-center gap-x-3 gap-y-1 text-xs font-semibold text-halide/80 sm:text-sm">
        {flow.steps.map((step, i) => (
          <span key={step}>
            <span className="font-marker mr-1 text-kodak">{i + 1}</span>
            {step}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}

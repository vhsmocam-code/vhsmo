import { Plus } from "lucide-react";
import { helpItems } from "@/lib/setup";
import { ANCHOR, SECTION_ANCHOR } from "./anchors";
import { MediaSlot } from "./MediaSlot";
import s from "./setup.module.css";

/**
 * Tap-to-open answers and the ways to reach the team. Native <details>:
 * works before any script loads, and "find in page" can open an answer. The
 * 3D scenes inside only build once their answer is open.
 */
export function SetupHelp() {
  return (
    <section
      id="help"
      aria-labelledby="help-title"
      className={`paper pb-14 text-darkroom sm:pb-20 lg:pb-24 ${SECTION_ANCHOR}`}
    >
      <div className="shell grid gap-x-14 gap-y-9 border-t-2 border-darkroom/15 pt-14 sm:pt-20 lg:grid-cols-[5fr_7fr]">
        <div>
          <h2 id="help-title" className="display text-[clamp(2.6rem,6vw,5rem)] leading-[0.92]">
            Any
            <br />
            <span className="font-marker font-normal">questions?</span>
          </h2>
          <div className="mt-9 hidden lg:block">
            <Contact />
          </div>
        </div>

        <div id="good-to-know" className={ANCHOR}>
          {helpItems.map((item, i) => (
            <details
              key={item.id}
              id={item.id}
              name="setup-help"
              className={`group border-b border-darkroom/25 first:border-t ${s.answer} ${ANCHOR}`}
            >
              <summary className="flex min-h-16 cursor-pointer list-none items-baseline gap-4 py-5 text-lg font-semibold leading-snug transition-colors hover:text-bluehour focus-visible:outline-darkroom sm:gap-6 sm:py-6 sm:text-xl [&::-webkit-details-marker]:hidden">
                <span className="eyebrow w-7 shrink-0 text-darkroom/70">{String(i + 1).padStart(2, "0")}</span>
                <span className="min-w-0 flex-1">{item.question}</span>
                <Plus aria-hidden className="size-5 shrink-0 self-center transition-transform duration-300 group-open:rotate-45" />
              </summary>
              <div className="pb-8 pl-9 sm:pl-14">
                <p className="max-w-prose text-[1.0625rem] leading-relaxed text-darkroom/80">{item.answer}</p>
                {item.media && (
                  <MediaSlot
                    config={item.media}
                    className="mt-5 max-w-xl"
                    sizes="(min-width: 640px) 36rem, 100vw"
                  />
                )}
              </div>
            </details>
          ))}
        </div>

        <div className="lg:hidden">
          <Contact />
        </div>
      </div>
    </section>
  );
}

function Contact() {
  const link = "my-1 flex min-h-11 w-fit items-center bg-kodak px-2 text-darkroom transition-colors hover:bg-darkroom hover:text-kodak focus-visible:outline-darkroom";
  return (
    <div>
      <div className="font-marker -rotate-2 text-xl leading-snug">
        <p>still stuck? DM us on</p>
        <a href="https://instagram.com/vhsmo.cam_" target="_blank" rel="noreferrer" className={link}>
          @vhsmo.cam_
        </a>
        <p className="mt-2">or write to us at</p>
        <a href="mailto:team@vhsmo.com" className={link}>
          team@vhsmo.com
        </a>
      </div>
      <p className="mt-6 max-w-xs leading-relaxed text-darkroom/80">
        We&apos;d love to see the world through your VHSMO. Tag us in your
        favourite memories.
      </p>
    </div>
  );
}

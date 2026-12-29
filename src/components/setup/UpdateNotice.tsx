import { ArrowDown } from "lucide-react";
import { Sticker } from "@/components/brand/Sticker";
import { connect } from "@/lib/setup";
import { Print } from "./Print";

/** Said before anyone opens the app: the first update can't be skipped. */
export function UpdateNotice() {
  const f = connect.firmware;
  return (
    <Print tape={false} className="p-6 pt-9 sm:p-9 lg:p-11">
      <span className="absolute -left-2 -top-5 z-10 sm:-left-4">
        <Sticker rotate={-5} variant="kodak">{f.tag}</Sticker>
      </span>
      <div className="grid gap-x-14 gap-y-6 lg:grid-cols-2">
        <div>
          <h3 className="display text-balance text-[clamp(2.1rem,4.2vw,3.7rem)] leading-[0.92]">{f.title}</h3>
          <p className="mt-4 max-w-[30rem] text-[1.0625rem] leading-relaxed text-darkroom/80">{f.body}</p>
        </div>
        <div>
          <ul className="flex flex-col gap-3.5 text-lg font-semibold leading-snug">
            {f.points.map((point) => (
              <li key={point} className="flex gap-3.5">
                <svg aria-hidden viewBox="0 0 28 24" className="mt-0.5 h-5 w-6 shrink-0" fill="none" stroke="#1093ff" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 13 C 6 15, 8 18, 10 21 C 13 13, 18 7, 25 3" />
                </svg>
                {point}
              </li>
            ))}
          </ul>
          <a
            href="#see-update"
            className="mt-6 inline-flex min-h-12 items-center gap-2.5 rounded-full bg-darkroom px-6 font-bold text-kodak transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
          >
            {f.link}
            <ArrowDown aria-hidden className="size-4" strokeWidth={3} />
          </a>
        </div>
      </div>
    </Print>
  );
}

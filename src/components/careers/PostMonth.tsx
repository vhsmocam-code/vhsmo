import Image from "next/image";
import { cn } from "@/lib/utils";

/** Day of the month → the photo posted that day. Nine posts, inside the 7–12 asked for. */
const POSTS: Record<number, string> = {
  2: "nine.jpg",
  5: "eleven.jpg",
  9: "sixteen.JPEG",
  12: "twelve.jpg",
  16: "eight.jpg",
  19: "twenty.jpg",
  22: "ten.jpg",
  26: "fourteen.JPEG",
  29: "fifteen.jpg",
};

/** The job's workload, drawn as a month with the posting days filled in. */
export function PostMonth({ className }: { className?: string }) {
  return (
    <figure className={className}>
      <div aria-hidden className="grid grid-cols-6 gap-1.5 sm:gap-2">
        {Array.from({ length: 30 }, (_, i) => i + 1).map((day) => {
          const photo = POSTS[day];
          return (
            <div
              key={day}
              className={cn(
                "relative aspect-square overflow-hidden rounded-md sm:rounded-lg",
                photo ? "transition-transform duration-300 hover:z-10 hover:scale-[1.6]" : "bg-overexpose/[0.07]",
              )}
            >
              {photo ? (
                <Image src={`/vhsmoclicks/${photo}`} alt="" fill sizes="110px" className="object-cover" />
              ) : (
                <span className="absolute left-1.5 top-1 text-xs font-semibold text-halide/55">{day}</span>
              )}
            </div>
          );
        })}
      </div>
      <figcaption className="mt-4 text-halide/85">
        <span className="font-semibold text-overexpose">A month could look like this.</span> Nine posts, all shot on
        VHSMO.
      </figcaption>
    </figure>
  );
}

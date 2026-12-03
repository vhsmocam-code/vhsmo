"use client";

import Image from "next/image";
import { Sticker } from "@/components/brand/Sticker";
import type { WallReview } from "@/lib/review-wall";
import { cn } from "@/lib/utils";

/** Every card in a row shares this height; widths differ so the row reads loose. */
const CARD_H = "h-[18rem] sm:h-[20rem]";

/**
 * One review in a drifting row - no stars, no dates, no counts. Three looks:
 *  - photo / clip: the shot on top, their line underneath
 *  - note: just the line, big, on a Kodak or Darkroom card
 * `index` picks the note colour so plain notes alternate along the row.
 */
export function ReviewCard({
  review,
  index,
  onOpenMedia,
}: {
  review: WallReview;
  index: number;
  onOpenMedia: (mediaIndex: number) => void;
}) {
  const first = review.media[0];

  if (!first) {
    const kodak = index % 2 === 0;
    return (
      <figure
        className={cn(
          CARD_H,
          "flex w-[14rem] flex-col justify-between rounded-[1.5rem] p-5 sm:w-[16rem] sm:p-6",
          kodak
            ? "bg-kodak text-darkroom shadow-[0.4rem_0.8rem_1.8rem_rgba(0,0,0,0.35)]"
            : "bg-darkroom-deep text-overexpose shadow-[0.4rem_0.8rem_1.8rem_rgba(0,0,0,0.35)] ring-1 ring-halide/10",
        )}
      >
        <blockquote className="text-[1.35rem] font-bold leading-[1.15] tracking-tight sm:text-[1.55rem]">
          {review.quote}
        </blockquote>
        <Byline review={review} onKodak={kodak} />
      </figure>
    );
  }

  const isVideo = first.type === "video";
  const extra = review.media.length - 1;

  return (
    <figure
      className={cn(
        CARD_H,
        "flex w-[15rem] flex-col overflow-hidden rounded-[1.5rem] bg-darkroom-deep shadow-[0.4rem_0.8rem_1.8rem_rgba(0,0,0,0.35)] ring-1 ring-halide/10 sm:w-[17.5rem]",
      )}
    >
      <button
        type="button"
        onClick={() => onOpenMedia(0)}
        aria-label={`Open ${isVideo ? "clip" : "photo"} from @${review.handle}`}
        className="group relative h-[10.5rem] w-full shrink-0 overflow-hidden bg-black focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-kodak sm:h-[12rem]"
      >
        <Image
          src={isVideo ? first.poster : first.src}
          alt={first.alt}
          fill
          draggable={false}
          sizes="(min-width: 640px) 280px, 240px"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
        {isVideo && (
          <span
            aria-hidden
            className="absolute left-1/2 top-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-darkroom-deep/55 text-overexpose backdrop-blur-sm"
          >
            <svg viewBox="0 0 24 24" className="ml-0.5 size-5 fill-current">
              <path d="M8 5.5v13l11-6.5z" />
            </svg>
          </span>
        )}
        {extra > 0 && (
          <span className="absolute bottom-2.5 right-2.5 rounded-full bg-darkroom-deep/70 px-2.5 py-0.5 text-xs font-semibold text-overexpose backdrop-blur-sm">
            +{extra}
          </span>
        )}
      </button>

      <div className="flex min-h-0 flex-1 flex-col justify-between p-4">
        <blockquote className="line-clamp-3 text-[0.98rem] font-semibold leading-snug text-overexpose">
          {review.quote}
        </blockquote>
        <Byline review={review} />
      </div>
    </figure>
  );
}

function Byline({ review, onKodak = false }: { review: WallReview; onKodak?: boolean }) {
  return (
    <figcaption className="mt-3 flex items-center justify-between gap-2">
      <span className={cn("min-w-0 truncate text-sm font-semibold", onKodak ? "text-darkroom/70" : "text-halide/55")}>
        @{review.handle}
      </span>
      <Sticker
        size="sm"
        rotate={-3}
        variant={onKodak ? "darkroom" : "kodak"}
        className="shrink-0 !px-2.5 !py-0.5 text-xs"
      >
        {review.finish}
      </Sticker>
    </figcaption>
  );
}

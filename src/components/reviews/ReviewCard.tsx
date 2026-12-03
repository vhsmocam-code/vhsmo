"use client";

import Image from "next/image";
import { useState } from "react";
import { Sticker } from "@/components/brand/Sticker";
import { isLongQuote, type WallReview } from "@/lib/review-wall";
import { cn } from "@/lib/utils";

const cardBase = "overflow-hidden rounded-[1.25rem] shadow-[0.4rem_0.8rem_1.8rem_rgba(0,0,0,0.35)]";

/**
 * One review in the masonry columns. Media reviews: the shot on top, a paper
 * body underneath with the @, the finish sticker and the line in marker, so it
 * reads like a note. Reviews without media: just the note, bigger, on a Kodak
 * or Darkroom card. No stars, dates, counts or verified badges.
 */
export function ReviewCard({
  review,
  tone = "dark",
  tall = false,
  onOpenMedia,
}: {
  review: WallReview;
  /** Colour for media-less notes, alternated by the wall. */
  tone?: "dark" | "kodak";
  /** Photos alternate 4:3 and 4:5 so the columns end up uneven. */
  tall?: boolean;
  onOpenMedia: (mediaIndex: number) => void;
}) {
  const first = review.media[0];

  if (!first) {
    const kodak = tone === "kodak";
    return (
      <figure
        className={cn(
          cardBase,
          "p-4 sm:p-5",
          kodak ? "bg-kodak text-darkroom" : "bg-darkroom-deep text-overexpose ring-1 ring-halide/10",
        )}
      >
        <Quote
          text={review.quote}
          // Long notes drop to the body size so they don't tower over the column.
          className={
            isLongQuote(review.quote)
              ? "text-[1rem] leading-relaxed sm:text-[1.08rem]"
              : "text-[1.12rem] leading-snug sm:text-[1.35rem]"
          }
          clamp="line-clamp-7"
        />
        <Byline review={review} variant={kodak ? "kodak" : "dark"} className="mt-4" />
      </figure>
    );
  }

  const isVideo = first.type === "video";
  const extra = review.media.length - 1;

  return (
    <figure className={cn(cardBase, "bg-halide text-darkroom")}>
      <button
        type="button"
        onClick={() => onOpenMedia(0)}
        aria-label={`Open ${isVideo ? "clip" : "photo"} from @${review.handle}`}
        className={cn(
          "group relative block w-full overflow-hidden bg-black focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-kodak",
          isVideo ? "aspect-[3/4]" : tall ? "aspect-[4/5]" : "aspect-[4/3]",
        )}
      >
        <Image
          src={isVideo ? first.poster : first.src}
          alt={first.alt}
          fill
          draggable={false}
          sizes="(min-width: 1024px) 300px, (min-width: 640px) 33vw, 50vw"
          className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.04]"
        />
        {isVideo && (
          <span
            aria-hidden
            className="absolute left-1/2 top-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-kodak text-darkroom shadow-[0_0.4rem_1.2rem_rgba(0,0,0,0.4)] transition-transform duration-300 motion-safe:group-hover:scale-110 sm:size-14"
          >
            <svg viewBox="0 0 24 24" className="ml-0.5 size-5 fill-current sm:size-6">
              <path d="M8 5.5v13l11-6.5z" />
            </svg>
          </span>
        )}
        {extra > 0 && (
          <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-halide/90 px-2 py-1 text-xs font-bold text-darkroom backdrop-blur-sm sm:right-3 sm:top-3">
            <svg aria-hidden viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={2}>
              <rect x="7" y="7" width="13" height="13" rx="2" />
              <path d="M4 16V6a2 2 0 0 1 2-2h10" strokeLinecap="round" />
            </svg>
            +{extra}
          </span>
        )}
      </button>

      <figcaption className="p-3.5 sm:p-4">
        <Byline review={review} variant="paper" />
        <Quote
          text={review.quote}
          className="mt-2.5 text-[1rem] leading-relaxed sm:text-[1.08rem]"
          clamp="line-clamp-5"
        />
      </figcaption>
    </figure>
  );
}

/** The line in marker. Long ones start clamped with a "read more" toggle. */
function Quote({ text, className, clamp }: { text: string; className: string; clamp: "line-clamp-5" | "line-clamp-7" }) {
  const long = isLongQuote(text);
  const [open, setOpen] = useState(false);
  return (
    <>
      <blockquote className={cn("font-marker whitespace-pre-line", className, long && !open && clamp)}>{text}</blockquote>
      {long && (
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="mt-1.5 text-xs font-bold underline decoration-current/40 underline-offset-4 transition-colors hover:decoration-current"
        >
          {open ? "less" : "read more"}
        </button>
      )}
    </>
  );
}

/** @handle + finish sticker - where other review sites put a "verified" tick. */
function Byline({
  review,
  variant,
  className,
}: {
  review: WallReview;
  variant: "paper" | "kodak" | "dark";
  className?: string;
}) {
  return (
    <div className={cn("flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1.5", className)}>
      <span
        className={cn(
          "min-w-0 truncate text-sm font-semibold",
          variant === "dark" ? "text-halide/65" : "text-darkroom/75",
        )}
      >
        @{review.handle}
      </span>
      <Sticker
        size="sm"
        rotate={-3}
        variant={variant === "dark" ? "kodak" : "darkroom"}
        className="shrink-0 !px-2 !py-0.5 text-[0.7rem]"
      >
        {review.finish}
      </Sticker>
    </div>
  );
}

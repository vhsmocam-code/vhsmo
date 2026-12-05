"use client";

import Image from "next/image";
import { useState } from "react";
import { Instagram } from "lucide-react";
import { Sticker } from "@/components/brand/Sticker";
import { isLongQuote, type ReviewMedia, type WallReview } from "@/lib/review-wall";
import { cn } from "@/lib/utils";
import { Stars } from "./Stars";

/**
 * One review in the masonry columns. Every card is the same white card: the
 * photo or clip on top when there is one, then the @ with the finish sticker,
 * the reviewer's stars, and their line in marker so it reads like a note.
 * Stars are per review only - never averaged or counted.
 */
export function ReviewCard({
  review,
  tall = false,
  onOpenMedia,
}: {
  review: WallReview;
  /** Photos alternate 4:3 and 4:5 so the columns end up uneven. */
  tall?: boolean;
  onOpenMedia: (mediaIndex: number) => void;
}) {
  const first = review.media[0];
  // Short lines without a photo get a bigger line so the card still has presence.
  const bigLine = !first && !isLongQuote(review.quote);

  return (
    <figure className="overflow-hidden rounded-[1.25rem] bg-overexpose text-darkroom shadow-[0.35rem_0.7rem_1.6rem_rgba(6,46,102,0.35)]">
      {first && <MediaButton review={review} media={first} tall={tall} onOpen={() => onOpenMedia(0)} />}

      <figcaption className="p-3.5 sm:p-4">
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1.5">
          <span className="flex min-w-0 items-center gap-1.5 text-sm font-semibold text-darkroom/75">
            <Instagram aria-hidden className="size-3.5 shrink-0" />
            <span className="truncate">@{review.handle}</span>
          </span>
          <Sticker size="sm" rotate={-3} variant="darkroom" className="shrink-0 !px-2 !py-0.5 text-[0.7rem]">
            {review.finish}
          </Sticker>
        </div>
        <Stars rating={review.rating} className="mt-2" starClassName="size-4 sm:size-[1.1rem]" />
        <Quote
          text={review.quote}
          className={cn(
            "mt-2",
            bigLine ? "text-[1.12rem] leading-snug sm:text-[1.3rem]" : "text-[1rem] leading-relaxed sm:text-[1.08rem]",
          )}
          clamp={first ? "line-clamp-5" : "line-clamp-7"}
        />
      </figcaption>
    </figure>
  );
}

function MediaButton({
  review,
  media,
  tall,
  onOpen,
}: {
  review: WallReview;
  media: ReviewMedia;
  tall: boolean;
  onOpen: () => void;
}) {
  const isVideo = media.type === "video";
  const extra = review.media.length - 1;

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Open ${isVideo ? "clip" : "photo"} from @${review.handle}`}
      className={cn(
        "group relative block w-full overflow-hidden bg-black focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-kodak",
        isVideo ? "aspect-[3/4]" : tall ? "aspect-[4/5]" : "aspect-[4/3]",
      )}
    >
      <Image
        src={media.type === "video" ? media.poster : media.src}
        // Uploaded media comes from our own signed-redirect route, not the optimizer.
        unoptimized={(media.type === "video" ? media.poster : media.src).startsWith("/api/")}
        alt={media.alt}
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
        <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-overexpose/90 px-2 py-1 text-xs font-bold text-darkroom backdrop-blur-sm sm:right-3 sm:top-3">
          <svg aria-hidden viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={2}>
            <rect x="7" y="7" width="13" height="13" rx="2" />
            <path d="M4 16V6a2 2 0 0 1 2-2h10" strokeLinecap="round" />
          </svg>
          +{extra}
        </span>
      )}
    </button>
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

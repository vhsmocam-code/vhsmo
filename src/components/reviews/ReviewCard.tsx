"use client";

import { useState } from "react";
import Image from "next/image";
import { BadgeCheck, ThumbsUp } from "lucide-react";
import { Reveal } from "@/components/brand/Reveal";
import { Sticker } from "@/components/brand/Sticker";
import { formatReviewDate, type WallReview } from "@/lib/review-wall";
import { cn } from "@/lib/utils";
import { Stars } from "./Stars";

const LONG_BODY = 200;

function initials(name: string) {
  const parts = name.replace(/\./g, "").split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase();
}

/**
 * One review on the same surface as the story-reel cards above it: rounded
 * Darkroom-deep card, media edge to edge, then rating, story and the person.
 * The finish sticker is the only Kids Word on the card, as on the reel.
 */
export function ReviewCard({
  review,
  voted,
  onVote,
  onOpenMedia,
}: {
  review: WallReview;
  voted: boolean;
  onVote: () => void;
  onOpenMedia: (mediaIndex: number) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const first = review.media[0];
  const extra = review.media.length - 1;
  const long = review.body.length > LONG_BODY;

  return (
    <Reveal className="mb-5 break-inside-avoid">
      <article
        aria-label={`Review by ${review.name}`}
        className="group overflow-hidden rounded-[1.5rem] bg-darkroom-deep shadow-[0.4rem_0.8rem_1.8rem_rgba(0,0,0,0.35)] ring-1 ring-halide/10 transition-[translate,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0.5rem_1rem_2.4rem_rgba(0,0,0,0.5)]"
      >
        {first && (
          <button
            type="button"
            onClick={() => onOpenMedia(0)}
            aria-label={`Open ${first.type === "video" ? "video" : "photo"} from ${review.name}'s review`}
            className={cn(
              "relative block w-full overflow-hidden bg-black focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-kodak",
              // Video posters are 9:16 - a square crop keeps the card from
              // towering over its column neighbours.
              first.type === "video" ? "aspect-square" : "aspect-[4/3]",
            )}
          >
            <Image
              src={first.type === "video" ? first.poster : first.src}
              alt={first.alt}
              fill
              sizes="(min-width: 1024px) 380px, (min-width: 640px) 45vw, 92vw"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
            {first.type === "video" && (
              <span
                aria-hidden
                className="absolute left-1/2 top-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-darkroom-deep/55 text-overexpose backdrop-blur-sm"
              >
                <svg viewBox="0 0 24 24" className="ml-0.5 size-6 fill-current">
                  <path d="M8 5.5v13l11-6.5z" />
                </svg>
              </span>
            )}
            {extra > 0 && (
              <span className="absolute bottom-3 right-3 rounded-full bg-darkroom-deep/70 px-2.5 py-1 text-xs font-semibold text-overexpose backdrop-blur-sm">
                +{extra} more
              </span>
            )}
          </button>
        )}

        <div className="p-5">
          <div className="flex items-center gap-3">
            <Stars value={review.rating} size="sm" />
            {review.featured && (
              <span className="rounded-full bg-kodak px-2.5 py-0.5 text-[0.7rem] font-bold uppercase tracking-wide text-darkroom">
                Top review
              </span>
            )}
            <time dateTime={review.date} className="ml-auto shrink-0 text-xs text-halide/45">
              {formatReviewDate(review.date)}
            </time>
          </div>

          <h3 className="mt-3 text-lg font-bold leading-snug tracking-tight text-overexpose">{review.title}</h3>

          <p
            className={cn(
              "mt-2 whitespace-pre-line text-[0.95rem] leading-relaxed text-halide/75",
              long && !expanded && "line-clamp-4",
            )}
          >
            {review.body}
          </p>
          {long && (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              aria-expanded={expanded}
              className="tap-target mt-1 text-sm font-semibold text-kodak underline-offset-4 hover:underline"
            >
              {expanded ? "Show less" : "Read more"}
            </button>
          )}

          {review.reply && (
            <div className="mt-4 rounded-2xl bg-halide/[0.06] p-4">
              <p className="eyebrow text-kodak">VHSMO replied</p>
              <p className="mt-1.5 text-sm leading-relaxed text-halide/75">{review.reply}</p>
            </div>
          )}

          <div className="mt-5 flex items-center gap-3">
            <span
              aria-hidden
              className="grid size-9 shrink-0 place-items-center rounded-full bg-kodak text-xs font-bold text-darkroom"
            >
              {initials(review.name)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-overexpose">
                {review.name}
                <span className="font-normal text-halide/50"> · {review.city}</span>
              </p>
              {review.verified ? (
                <p className="flex items-center gap-1 whitespace-nowrap text-xs font-medium text-bluehour">
                  <BadgeCheck className="size-3.5 shrink-0" aria-hidden /> Verified buyer
                </p>
              ) : (
                <p className="text-xs text-halide/45">Reviewer</p>
              )}
            </div>
            <Sticker size="sm" rotate={-3} className="shrink-0 !px-2.5 !py-0.5 text-xs">
              {review.finish}
            </Sticker>
          </div>

          <div className="mt-4 border-t border-halide/10 pt-3">
            <button
              type="button"
              onClick={onVote}
              aria-pressed={voted}
              className={cn(
                "tap-target -ml-2 inline-flex items-center gap-2 whitespace-nowrap rounded-full px-2 py-1 text-sm font-semibold transition-colors",
                voted ? "text-kodak" : "text-halide/55 hover:text-kodak",
              )}
            >
              <ThumbsUp className={cn("size-4", voted && "fill-kodak")} aria-hidden />
              Helpful · {review.helpful + (voted ? 1 : 0)}
            </button>
          </div>
        </div>
      </article>
    </Reveal>
  );
}

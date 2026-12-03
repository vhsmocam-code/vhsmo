"use client";

import Image from "next/image";
import { Sticker } from "@/components/brand/Sticker";
import type { WallReview } from "@/lib/review-wall";
import { cn } from "@/lib/utils";

/**
 * Bento tile kinds. The grid (see ReviewWall) is 3 columns on phones and
 * tablets and 6 on desktop, with `grid-flow-dense` packing the tiles:
 *  - note       2×2  a line with no media, big
 *  - note-wide  2×1  a very short line
 *  - clip       1×2  tall video poster with a play button
 *  - photo      1×1  photo with the @ and a round "+" (line shows in the lightbox)
 */
export type TileKind = "note" | "note-wide" | "clip" | "photo";

export const TILE_SPAN: Record<TileKind | "cta", string> = {
  note: "col-span-2 row-span-2",
  "note-wide": "col-span-2 row-span-1",
  clip: "col-span-1 row-span-2",
  photo: "col-span-1 row-span-1",
  cta: "col-span-2 row-span-1",
};

/** Lines this short read better on a wide, one-row note. */
const WIDE_NOTE_MAX = 24;

export function tileKind(review: WallReview): TileKind {
  const first = review.media[0];
  if (first) return first.type === "video" ? "clip" : "photo";
  return review.quote.length <= WIDE_NOTE_MAX ? "note-wide" : "note";
}

const tileBase =
  "relative h-full w-full overflow-hidden rounded-[1.1rem] shadow-[0.4rem_0.8rem_1.8rem_rgba(0,0,0,0.35)] ring-1 ring-halide/10 sm:rounded-[1.5rem]";

/**
 * One review in the bento grid. No stars, dates or counts - just what they
 * said, their @ and their finish. Media tiles are one big button that opens
 * the lightbox (where the full line always shows).
 */
export function ReviewTile({
  review,
  kind,
  tone = "dark",
  onOpenMedia,
}: {
  review: WallReview;
  kind: TileKind;
  /** Note colour, alternated by the wall so neighbouring notes differ. */
  tone?: "dark" | "kodak";
  onOpenMedia: (mediaIndex: number) => void;
}) {
  if (kind === "note" || kind === "note-wide") {
    const kodak = tone === "kodak";
    const wide = kind === "note-wide";
    return (
      <figure
        className={cn(
          tileBase,
          "flex flex-col justify-between p-4 sm:p-6",
          kodak ? "bg-kodak text-darkroom ring-0" : "bg-darkroom-deep text-overexpose",
        )}
      >
        {!wide && (
          <Sticker size="sm" rotate={-3} variant={kodak ? "darkroom" : "kodak"} className="self-start !px-2.5 !py-0.5 text-xs">
            {review.finish}
          </Sticker>
        )}
        <blockquote
          className={cn(
            "font-bold tracking-tight",
            wide
              ? "line-clamp-2 text-[1.05rem] leading-tight sm:text-[1.35rem] xl:text-[1.6rem]"
              : "mt-3 line-clamp-5 text-[1.15rem] leading-[1.12] sm:text-[1.6rem] lg:text-[1.45rem] xl:text-[1.8rem]",
          )}
        >
          {review.quote}
        </blockquote>
        <figcaption className="mt-3 flex min-w-0 items-center gap-2.5">
          <span
            aria-hidden
            className={cn(
              "grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold uppercase sm:size-9 sm:text-sm",
              kodak ? "bg-darkroom text-kodak" : "bg-kodak text-darkroom",
            )}
          >
            {review.handle[0]}
          </span>
          <span className={cn("min-w-0 truncate text-xs font-semibold sm:text-sm", kodak ? "text-darkroom/75" : "text-halide/65")}>
            @{review.handle}
          </span>
          {wide && (
            <Sticker
              size="sm"
              rotate={-3}
              variant={kodak ? "darkroom" : "kodak"}
              className="ml-auto hidden shrink-0 !px-2.5 !py-0.5 text-xs sm:inline-block"
            >
              {review.finish}
            </Sticker>
          )}
        </figcaption>
      </figure>
    );
  }

  const first = review.media[0];
  if (!first) return null;
  const isVideo = first.type === "video";
  const extra = review.media.length - 1;

  return (
    <button
      type="button"
      onClick={() => onOpenMedia(0)}
      aria-label={`Open ${isVideo ? "clip" : "photo"} from @${review.handle}: ${review.quote}`}
      className={cn(
        tileBase,
        "group block bg-black text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kodak",
      )}
    >
      <Image
        src={first.type === "video" ? first.poster : first.src}
        alt=""
        fill
        draggable={false}
        sizes="(min-width: 1280px) 220px, (min-width: 1024px) 160px, 33vw"
        className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.05]"
      />

      {/* Darkroom wash so the @ and the line stay readable on any photo */}
      <span
        aria-hidden
        className="absolute inset-0 bg-gradient-to-t from-darkroom-deep/90 via-darkroom-deep/15 to-transparent"
      />

      {isVideo && (
        <span
          aria-hidden
          className="absolute left-1/2 top-1/2 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-kodak text-darkroom shadow-[0_0.4rem_1.2rem_rgba(0,0,0,0.4)] transition-transform duration-300 motion-safe:group-hover:scale-110 sm:size-14"
        >
          <svg viewBox="0 0 24 24" className="ml-0.5 size-5 fill-current sm:size-6">
            <path d="M8 5.5v13l11-6.5z" />
          </svg>
        </span>
      )}

      {extra > 0 && (
        <span className="absolute right-2 top-2 rounded-full bg-darkroom-deep/70 px-2 py-0.5 text-[0.7rem] font-semibold text-overexpose backdrop-blur-sm sm:right-3 sm:top-3 sm:text-xs">
          +{extra}
        </span>
      )}

      <span className="absolute inset-x-0 bottom-0 flex items-end gap-2 p-2.5 sm:p-4">
        <span className="min-w-0 flex-1">
          {/* Only the tall clip has room for the line; photos keep it for the lightbox */}
          {isVideo && (
            <span className="mb-1 line-clamp-2 text-sm font-semibold leading-snug text-overexpose max-sm:hidden">
              {review.quote}
            </span>
          )}
          <span className="block truncate text-[0.7rem] font-semibold text-halide/80 sm:text-sm">@{review.handle}</span>
        </span>
        {!isVideo && (
          <span
            aria-hidden
            className="grid size-6 shrink-0 place-items-center rounded-full bg-overexpose text-darkroom transition-colors group-hover:bg-kodak sm:size-9"
          >
            <svg viewBox="0 0 24 24" className="size-3.5 sm:size-5" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </span>
        )}
      </span>
    </button>
  );
}

/** The last tile: an open slot asking for the next review. */
export function DropYoursTile({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex h-full w-full items-center justify-between gap-3 rounded-[1.1rem] border-2 border-dashed border-halide/25 p-4 text-left text-overexpose transition-colors hover:border-kodak hover:bg-kodak hover:text-darkroom focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kodak sm:rounded-[1.5rem] sm:p-6"
    >
      <span className="text-[1.05rem] font-bold leading-tight tracking-tight sm:text-[1.35rem] xl:text-[1.6rem]">{label}</span>
      <span
        aria-hidden
        className="grid size-9 shrink-0 place-items-center rounded-full bg-kodak text-darkroom transition-colors group-hover:bg-darkroom group-hover:text-kodak sm:size-12"
      >
        <svg viewBox="0 0 24 24" className="size-4 sm:size-5" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round">
          <path d="M12 5v14M5 12h14" />
        </svg>
      </span>
    </button>
  );
}

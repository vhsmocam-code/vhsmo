"use client";

import { useMemo, useState } from "react";
import { Reveal } from "@/components/brand/Reveal";
import { REVIEW_DATA_IS_DUMMY, reviewWallCopy, type WallReview } from "@/lib/review-wall";
import { cn } from "@/lib/utils";
import { flattenMedia } from "./media";
import { MediaLightbox } from "./MediaLightbox";
import { DropYoursTile, ReviewTile, TILE_SPAN, tileKind } from "./ReviewTile";
import { WriteReviewDialog } from "./WriteReviewDialog";

/**
 * Tiles shown on phones and tablets before "see more". 5 fills the first four
 * rows of the 3-column grid exactly (note + clip, then note + two photos).
 * Desktop always shows every tile.
 */
const COLLAPSED_TILES = 5;

/**
 * The second half of the Reviews chapter, under the story reel on the same
 * Darkroom band. A bento grid of what people said: big notes, tall clips,
 * photos with a "+". No scores, stars, dates, filters or counts.
 *
 * Takes `reviews` as a prop so Phase 2 (Supabase) only changes what the page
 * passes in. The dummy order is tuned so the grid packs with no holes; real
 * data will need the same care (see docs/review-wall-ui-plan.md).
 */
export function ReviewWall({ reviews }: { reviews: WallReview[] }) {
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [writing, setWriting] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const media = useMemo(() => flattenMedia(reviews), [reviews]);

  // Alternate note colours so two notes side by side never match.
  const tiles = useMemo(() => {
    let notes = 0;
    return reviews.map((review) => {
      const kind = tileKind(review);
      const isNote = kind === "note" || kind === "note-wide";
      const tone = isNote && notes++ % 2 === 1 ? ("kodak" as const) : ("dark" as const);
      return { review, kind, tone };
    });
  }, [reviews]);

  function openMedia(reviewId: string, mediaIndex: number) {
    const i = media.findIndex((m) => m.review.id === reviewId && m.mediaIndex === mediaIndex);
    if (i >= 0) setLightbox(i);
  }

  // Hidden below lg until "see more"; CSS-only so server and client agree.
  const collapse = (index: number) => !expanded && index >= COLLAPSED_TILES && "max-lg:hidden";
  const hasMore = tiles.length + 1 > COLLAPSED_TILES;

  return (
    <section
      id="review-wall"
      aria-label="What people said"
      className="scroll-mt-20 bg-darkroom pb-[clamp(4.5rem,8vw,7.5rem)] text-halide"
    >
      <div className="shell">
        <div className="hairline text-halide" />

        <Reveal className="mt-14 lg:mt-16">
          {REVIEW_DATA_IS_DUMMY && (
            <p className="mb-5 inline-flex rounded-full bg-red-500/15 px-3 py-1 text-xs font-semibold text-red-300">
              Preview · dummy data · not live
            </p>
          )}
          <h2 className="display text-[clamp(2.2rem,4.5vw,4rem)] leading-[0.92] text-overexpose">
            {reviewWallCopy.headline}{" "}
            <span className="font-marker inline-block -rotate-2 bg-kodak px-3 leading-none text-darkroom shadow-[0.15rem_0.25rem_0_rgba(0,0,0,0.35)]">
              {reviewWallCopy.highlight}
            </span>
          </h2>
          <p className="measure mt-5 text-[clamp(1rem,1.5vw,1.15rem)] leading-relaxed text-halide/70">
            {reviewWallCopy.sub}
          </p>
        </Reveal>

        <ul
          className="mt-10 grid grid-flow-dense auto-rows-[8.5rem] grid-cols-3 gap-2.5 sm:auto-rows-[10.5rem] sm:gap-3 lg:mt-12 lg:auto-rows-[10rem] lg:grid-cols-6 lg:gap-4 xl:auto-rows-[11.5rem]"
        >
          {tiles.map(({ review, kind, tone }, i) => (
            <li key={review.id} className={cn(TILE_SPAN[kind], collapse(i))}>
              <ReviewTile review={review} kind={kind} tone={tone} onOpenMedia={(mi) => openMedia(review.id, mi)} />
            </li>
          ))}
          <li className={cn(TILE_SPAN.cta, collapse(tiles.length))}>
            <DropYoursTile label={`${reviewWallCopy.cta} →`} onClick={() => setWriting(true)} />
          </li>
        </ul>

        {/* Phones and tablets, collapsed: more + a way to post without expanding */}
        {hasMore && !expanded && (
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:hidden">
            <button
              type="button"
              onClick={() => setExpanded(true)}
              className="rounded-full border-2 border-halide/30 px-6 py-2.5 text-sm font-bold tracking-tight text-overexpose transition-colors hover:border-overexpose"
            >
              see more
            </button>
            <button
              type="button"
              onClick={() => setWriting(true)}
              className="rounded-full bg-kodak px-6 py-3 text-sm font-bold tracking-tight text-darkroom transition hover:shadow-[0_0_0_5px_rgba(253,241,0,0.25)] active:scale-[0.98]"
            >
              {reviewWallCopy.cta} →
            </button>
          </div>
        )}
      </div>

      <MediaLightbox items={media} index={lightbox} onIndexChange={setLightbox} onClose={() => setLightbox(null)} />
      <WriteReviewDialog open={writing} onOpenChange={setWriting} />
    </section>
  );
}

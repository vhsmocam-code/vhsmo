"use client";

import { useMemo, useState } from "react";
import { DriftRow } from "@/components/brand/DriftRow";
import { Reveal } from "@/components/brand/Reveal";
import { REVIEW_DATA_IS_DUMMY, reviewWallCopy, type WallReview } from "@/lib/review-wall";
import { flattenMedia } from "./media";
import { MediaLightbox } from "./MediaLightbox";
import { ReviewCard } from "./ReviewCard";
import { WriteReviewDialog } from "./WriteReviewDialog";

/**
 * The second half of the Reviews chapter, under the story reel on the same
 * Darkroom band. Nonchalant: just what people said, drifting past in two rows
 * like the Shot On photos. No scores, stars, filters or counts.
 *
 * Takes `reviews` as a prop so Phase 2 (Supabase) only changes what the page
 * passes in.
 */
export function ReviewWall({ reviews }: { reviews: WallReview[] }) {
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [writing, setWriting] = useState(false);

  const media = useMemo(() => flattenMedia(reviews), [reviews]);
  // Alternate reviews between the rows so photos and notes mix in both.
  const rows = useMemo(
    () => [reviews.filter((_, i) => i % 2 === 0), reviews.filter((_, i) => i % 2 === 1)] as const,
    [reviews],
  );

  function openMedia(reviewId: string, mediaIndex: number) {
    const i = media.findIndex((m) => m.review.id === reviewId && m.mediaIndex === mediaIndex);
    if (i >= 0) setLightbox(i);
  }

  const row = (list: WallReview[], offset: number) =>
    // Repeat short rows so one half always overflows wide screens.
    [...list, ...list].map((review, i) => (
      <div key={`${review.id}-${i}`} className="shrink-0 px-2.5 sm:px-3">
        <ReviewCard review={review} index={i + offset} onOpenMedia={(mi) => openMedia(review.id, mi)} />
      </div>
    ));

  return (
    <section
      id="review-wall"
      aria-label="What people said"
      className="scroll-mt-20 overflow-hidden bg-darkroom pb-[clamp(4.5rem,8vw,7.5rem)] text-halide"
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
      </div>

      {/* Two rows drifting opposite ways, full bleed like Shot On */}
      <div className="relative mt-12 flex flex-col gap-5 lg:mt-14 sm:gap-6">
        <DriftRow direction="left" speed={36}>
          {row(rows[0], 0)}
        </DriftRow>
        <DriftRow direction="right" speed={30}>
          {row(rows[1], 1)}
        </DriftRow>

        {/* Soft edge fades so cards dissolve into the dark instead of clipping */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-darkroom to-transparent sm:w-28"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-darkroom to-transparent sm:w-28"
        />
      </div>

      <div className="shell mt-12 text-center">
        <button
          type="button"
          onClick={() => setWriting(true)}
          className="rounded-full border-2 border-halide/30 px-7 py-3 text-sm font-bold tracking-tight text-overexpose transition-colors hover:border-kodak hover:bg-kodak hover:text-darkroom"
        >
          {reviewWallCopy.cta} →
        </button>
      </div>

      <MediaLightbox items={media} index={lightbox} onIndexChange={setLightbox} onClose={() => setLightbox(null)} />
      <WriteReviewDialog open={writing} onOpenChange={setWriting} />
    </section>
  );
}

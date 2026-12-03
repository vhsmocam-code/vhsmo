"use client";

import { useMemo, useState } from "react";
import { Reveal } from "@/components/brand/Reveal";
import { REVIEW_DATA_IS_DUMMY, reviewWallCopy, type WallReview } from "@/lib/review-wall";
import { cn } from "@/lib/utils";
import { flattenMedia } from "./media";
import { MediaLightbox } from "./MediaLightbox";
import { ReviewCard } from "./ReviewCard";
import { WriteReviewDialog } from "./WriteReviewDialog";

/**
 * Before "see more": three cards per column - 6 on phones (2 cols), 9 on
 * tablets (3 cols), 12 on desktop (4 cols). CSS-only, so the server render and
 * the client agree.
 */
const DESKTOP_COLLAPSED = 12;
function collapsedClass(index: number) {
  if (index >= DESKTOP_COLLAPSED) return "hidden";
  if (index >= 9) return "max-lg:hidden";
  if (index >= 6) return "max-sm:hidden";
  return undefined;
}

/**
 * The second half of the Reviews chapter, under the story reel on the same
 * Darkroom band. Masonry columns of notes: the shot on top, the line in marker
 * underneath. No scores, stars, dates, filters or counts.
 *
 * Takes `reviews` as a prop so Phase 2 (Supabase) only changes what the page
 * passes in.
 */
export function ReviewWall({ reviews }: { reviews: WallReview[] }) {
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [writing, setWriting] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const media = useMemo(() => flattenMedia(reviews), [reviews]);

  // Notes alternate Darkroom / Kodak; photos alternate 4:3 / 4:5.
  const cards = useMemo(() => {
    let notes = 0;
    let photos = 0;
    return reviews.map((review) => {
      const first = review.media[0];
      const tone = !first && notes++ % 2 === 1 ? ("kodak" as const) : ("dark" as const);
      const tall = first?.type === "photo" && photos++ % 2 === 1;
      return { review, tone, tall };
    });
  }, [reviews]);

  function openMedia(reviewId: string, mediaIndex: number) {
    const i = media.findIndex((m) => m.review.id === reviewId && m.mediaIndex === mediaIndex);
    if (i >= 0) setLightbox(i);
  }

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

        <button
          type="button"
          onClick={() => setWriting(true)}
          className="mt-8 w-full rounded-full border-2 border-halide/25 px-6 py-3.5 text-sm font-bold tracking-tight text-overexpose transition-colors hover:border-kodak hover:bg-kodak hover:text-darkroom focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kodak sm:text-base lg:mt-10"
        >
          {reviewWallCopy.cta} →
        </button>

        <ul className="mt-6 columns-2 gap-3 sm:columns-3 sm:gap-4 lg:mt-8 lg:columns-4 lg:gap-5">
          {cards.map(({ review, tone, tall }, i) => (
            <li key={review.id} className={cn("mb-3 break-inside-avoid sm:mb-4 lg:mb-5", !expanded && collapsedClass(i))}>
              <ReviewCard review={review} tone={tone} tall={tall} onOpenMedia={(mi) => openMedia(review.id, mi)} />
            </li>
          ))}
        </ul>

        {!expanded && reviews.length > 6 && (
          <div className={cn("mt-6 text-center", reviews.length <= DESKTOP_COLLAPSED && "lg:hidden")}>
            <button
              type="button"
              onClick={() => setExpanded(true)}
              className="rounded-full border-2 border-halide/30 px-7 py-2.5 text-sm font-bold tracking-tight text-overexpose transition-colors hover:border-overexpose"
            >
              see more
            </button>
          </div>
        )}
      </div>

      <MediaLightbox items={media} index={lightbox} onIndexChange={setLightbox} onClose={() => setLightbox(null)} />
      <WriteReviewDialog open={writing} onOpenChange={setWriting} />
    </section>
  );
}

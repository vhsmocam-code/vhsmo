"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Reveal } from "@/components/brand/Reveal";
import { reviewWallCopy, type WallReview } from "@/lib/review-wall";
import { cn } from "@/lib/utils";
import { flattenMedia } from "./media";
import { LightboxPrefetch } from "./LightboxPrefetch";
import { MediaLightbox, useIsDesktop } from "./MediaLightbox";
import { ReviewCard } from "./ReviewCard";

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
 * The second half of the Reviews chapter, under the story reel, on its own
 * Blue Hour band. Masonry columns of uniform paper cards: the shot on top, then
 * the @, the reviewer's stars and their line in marker. Stars are per review
 * only - no averages, totals, dates, filters or counts.
 *
 * Takes `reviews` as a prop so Phase 2 (Supabase) only changes what the page
 * passes in.
 */
export function ReviewWall({ reviews, isDummy = false }: { reviews: WallReview[]; isDummy?: boolean }) {
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const isDesktop = useIsDesktop();

  const media = useMemo(() => flattenMedia(reviews), [reviews]);

  // Photos alternate 4:3 / 4:5 so the columns end up uneven.
  const cards = useMemo(() => {
    let photos = 0;
    return reviews.map((review) => ({
      review,
      tall: review.media[0]?.type === "photo" && photos++ % 2 === 1,
    }));
  }, [reviews]);

  function openMedia(reviewId: string, mediaIndex: number) {
    const i = media.findIndex((m) => m.review.id === reviewId && m.mediaIndex === mediaIndex);
    if (i >= 0) setLightbox(i);
  }

  return (
    <section
      ref={sectionRef}
      id="review-wall"
      aria-label="What people said"
      className="scroll-mt-20 bg-bluehour py-[clamp(4.5rem,8vw,7.5rem)] text-overexpose"
    >
      <div className="shell">
        <Reveal>
          {isDummy && (
            <p className="mb-5 inline-flex rounded-full bg-darkroom/25 px-3 py-1 text-xs font-semibold text-overexpose">
              Preview · dummy data · not live
            </p>
          )}
          <h2 className="display text-[clamp(2.2rem,4.5vw,4rem)] leading-[0.92] text-overexpose">
            {reviewWallCopy.headline}{" "}
            <span className="font-marker inline-block -rotate-2 bg-kodak px-3 leading-none text-darkroom shadow-[0.15rem_0.25rem_0_rgba(0,0,0,0.35)]">
              {reviewWallCopy.highlight}
            </span>
          </h2>
          <p className="measure mt-5 text-[clamp(1rem,1.5vw,1.15rem)] leading-relaxed text-overexpose/90">
            {reviewWallCopy.sub}
          </p>
        </Reveal>

        <Link
          href="/write-review"
          className="mt-8 block w-full rounded-full border-2 border-overexpose/45 px-6 py-3.5 text-center text-sm font-bold tracking-tight text-overexpose transition-colors hover:border-kodak hover:bg-kodak hover:text-darkroom focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kodak sm:text-base lg:mt-10"
        >
          {reviewWallCopy.cta} →
        </Link>

        <ul className="mt-6 columns-2 gap-3 sm:columns-3 sm:gap-4 lg:mt-8 lg:columns-4 lg:gap-5">
          {cards.map(({ review, tall }, i) => (
            <li key={review.id} className={cn("mb-3 break-inside-avoid sm:mb-4 lg:mb-5", !expanded && collapsedClass(i))}>
              <ReviewCard review={review} tall={tall} onOpenMedia={(mi) => openMedia(review.id, mi)} />
            </li>
          ))}
        </ul>

        {!expanded && reviews.length > 6 && (
          <div className={cn("mt-6 text-center", reviews.length <= DESKTOP_COLLAPSED && "lg:hidden")}>
            <button
              type="button"
              onClick={() => setExpanded(true)}
              className="rounded-full border-2 border-overexpose/45 px-7 py-2.5 text-sm font-bold tracking-tight text-overexpose transition-colors hover:border-overexpose hover:bg-overexpose hover:text-bluehour"
            >
              see more
            </button>
          </div>
        )}
      </div>

      <LightboxPrefetch items={media} isDesktop={isDesktop} watch={sectionRef} />
      <MediaLightbox items={media} index={lightbox} onIndexChange={setLightbox} onClose={() => setLightbox(null)} />
    </section>
  );
}

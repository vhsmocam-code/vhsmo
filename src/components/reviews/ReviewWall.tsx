"use client";

import { useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import { Reveal } from "@/components/brand/Reveal";
import {
  FINISHES,
  REVIEW_DATA_IS_DUMMY,
  reviewWallCopy,
  summarize,
  type WallReview,
} from "@/lib/review-wall";
import { cn } from "@/lib/utils";
import { flattenMedia } from "./media";
import { MediaLightbox } from "./MediaLightbox";
import { RatingSummary } from "./RatingSummary";
import { ReviewCard } from "./ReviewCard";
import { WriteReviewDialog } from "./WriteReviewDialog";

type Filter = "all" | "photos" | "video" | (typeof FINISHES)[number];
type Sort = "helpful" | "newest" | "high" | "low";

const PAGE = 6;

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "photos", label: "With photos" },
  { id: "video", label: "With video" },
  ...FINISHES.map((f) => ({ id: f, label: f })),
];

const SORTS: { id: Sort; label: string }[] = [
  { id: "helpful", label: "Most helpful" },
  { id: "newest", label: "Newest" },
  { id: "high", label: "Highest rated" },
  { id: "low", label: "Lowest rated" },
];

function matches(r: WallReview, f: Filter) {
  if (f === "all") return true;
  if (f === "photos") return r.media.some((m) => m.type === "photo");
  if (f === "video") return r.media.some((m) => m.type === "video");
  return r.finish === f;
}

function sortReviews(list: WallReview[], sort: Sort) {
  const by: Record<Sort, (a: WallReview, b: WallReview) => number> = {
    helpful: (a, b) => b.helpful - a.helpful,
    newest: (a, b) => b.date.localeCompare(a.date),
    high: (a, b) => b.rating - a.rating || b.helpful - a.helpful,
    low: (a, b) => a.rating - b.rating || b.helpful - a.helpful,
  };
  // Featured review always leads under the default sort.
  return [...list].sort((a, b) =>
    sort === "helpful" && a.featured !== b.featured ? (a.featured ? -1 : 1) : by[sort](a, b),
  );
}

/**
 * The second half of the Reviews chapter. The story reel above is the feeling
 * ("Unboxed. Unfiltered."); this is the proof: the score, filterable reviews
 * with photos and clips, a lightbox and the write-a-review form. Same Darkroom
 * band as the reel, split from it by a hairline, so the two read as one.
 *
 * Takes `reviews` as a prop so Phase 2 (Supabase) only changes what the page
 * passes in.
 */
export function ReviewWall({ reviews }: { reviews: WallReview[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("helpful");
  const [shown, setShown] = useState(PAGE);
  const [voted, setVoted] = useState<Set<string>>(() => new Set());
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [writing, setWriting] = useState(false);

  const summary = useMemo(() => summarize(reviews), [reviews]);
  const media = useMemo(() => flattenMedia(reviews), [reviews]);
  const visible = useMemo(
    () => sortReviews(reviews.filter((r) => matches(r, filter)), sort),
    [reviews, filter, sort],
  );

  function openMedia(reviewId: string, mediaIndex: number) {
    const i = media.findIndex((m) => m.review.id === reviewId && m.mediaIndex === mediaIndex);
    if (i >= 0) setLightbox(i);
  }

  function toggleVote(id: string) {
    setVoted((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <section
      id="review-wall"
      aria-label="Customer reviews"
      className="scroll-mt-20 bg-darkroom pb-[clamp(4.5rem,8vw,7.5rem)] text-halide"
    >
      <div className="shell">
        <div className="hairline text-halide" />

        <div className="mt-14 grid gap-10 lg:mt-16 lg:grid-cols-12 lg:items-end lg:gap-x-10">
          <Reveal className="lg:col-span-5">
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

          <Reveal delay={0.08} className="lg:col-span-7">
            <RatingSummary summary={summary} aside={reviewWallCopy.aside} onWrite={() => setWriting(true)} />
          </Reveal>
        </div>

        {/* Filters + sort */}
        <div className="mt-12 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between lg:mt-14">
          <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 py-1" role="group" aria-label="Filter reviews">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={filter === f.id}
                onClick={() => {
                  setFilter(f.id);
                  setShown(PAGE);
                }}
                className={cn(
                  "shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
                  filter === f.id
                    ? "border-kodak bg-kodak text-darkroom"
                    : "border-halide/20 text-halide/80 hover:border-halide/50 hover:text-overexpose",
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
          <label className="relative flex shrink-0 items-center gap-2 text-sm text-halide/60">
            Sort
            <span className="relative">
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as Sort)}
                className="appearance-none rounded-full border border-halide/20 bg-darkroom py-2 pl-4 pr-9 text-sm font-semibold text-overexpose outline-none transition-colors hover:border-halide/50 focus:border-kodak"
              >
                {SORTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                aria-hidden
                className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-halide/60"
              />
            </span>
          </label>
        </div>

        <p className="mt-4 text-sm text-halide/50" aria-live="polite">
          Showing {Math.min(shown, visible.length)} of {visible.length} review{visible.length === 1 ? "" : "s"}
        </p>

        {visible.length === 0 ? (
          <div className="mt-8 rounded-[1.5rem] border border-halide/15 px-6 py-14 text-center">
            <p className="text-xl font-bold text-overexpose">Nothing here yet.</p>
            <p className="mt-2 text-halide/60">Be the first to post one for this filter.</p>
            <button
              type="button"
              onClick={() => setFilter("all")}
              className="mt-6 rounded-full bg-kodak px-7 py-3 text-sm font-bold tracking-tight text-darkroom transition-all duration-300 hover:shadow-[0_0_0_5px_rgba(253,241,0,0.25)] active:scale-[0.98]"
            >
              Show all reviews
            </button>
          </div>
        ) : (
          <div className="mt-8 columns-1 gap-5 sm:columns-2 lg:columns-3">
            {visible.slice(0, shown).map((review) => (
              <ReviewCard
                key={review.id}
                review={review}
                voted={voted.has(review.id)}
                onVote={() => toggleVote(review.id)}
                onOpenMedia={(mi) => openMedia(review.id, mi)}
              />
            ))}
          </div>
        )}

        {shown < visible.length && (
          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={() => setShown((n) => n + PAGE)}
              className="rounded-full border-2 border-halide/30 px-8 py-3 text-sm font-bold tracking-tight text-overexpose transition-colors hover:border-kodak hover:bg-kodak hover:text-darkroom"
            >
              Show more reviews ({visible.length - shown})
            </button>
          </div>
        )}
      </div>

      <MediaLightbox items={media} index={lightbox} onIndexChange={setLightbox} onClose={() => setLightbox(null)} />
      <WriteReviewDialog open={writing} onOpenChange={setWriting} />
    </section>
  );
}

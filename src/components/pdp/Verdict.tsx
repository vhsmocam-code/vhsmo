"use client";

import { Instagram } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { StoryPreload, StoryViewer } from "@/components/landing/StoryViewer";
import { flattenMedia } from "@/components/reviews/media";
import { MediaLightbox } from "@/components/reviews/MediaLightbox";
import { Stars } from "@/components/reviews/Stars";
import { reviews as reel } from "@/lib/landing";
import type { WallReview } from "@/lib/review-wall";
import { cn } from "@/lib/utils";
import type { ReviewSummary } from "./BuyHero";
import s from "./pdp.module.css";

const { stories } = reel;
/** Longer than this and a card starts folded. */
const LONG = 110;

/** Reviews in one screen: the score, buyers' stories, and what they wrote. Real approved reviews only. On the product page and the homepage. */
export function Verdict({ reviews, rating, id = "reviews" }: { reviews: WallReview[]; rating?: ReviewSummary; id?: string }) {
  const [all, setAll] = useState(false);
  const [story, setStory] = useState<number | null>(null);
  const [warm, setWarm] = useState<number | null>(null);
  const [photo, setPhoto] = useState<number | null>(null);
  const row = useRef<HTMLUListElement>(null);
  const section = useRef<HTMLElement>(null);
  const media = useMemo(() => flattenMedia(reviews), [reviews]);

  const scroll = (dir: 1 | -1) => {
    const el = row.current;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el?.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: calm ? "auto" : "smooth" });
  };

  const toggleAll = () => {
    // Folding a long list would leave you far down the page, so go back to its top first.
    if (all) section.current?.scrollIntoView({ behavior: "instant" });
    setAll(!all);
  };

  return (
    <section ref={section} id={id} aria-labelledby="reviews-title" className={cn("scroll-mt-16 overflow-hidden bg-overexpose py-12 text-darkroom sm:py-16 lg:py-20", s.light)}>
      <div className="shell">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-7">
          <div>
            <h2 id="reviews-title" className="display text-[clamp(1.75rem,3vw,2.5rem)] leading-none">
              Loved <span className="font-marker inline-block -rotate-2 font-normal">by the community.</span>
            </h2>
            {rating && (
              <div className="mt-4 flex items-center gap-4">
                <p className="display text-[clamp(4.5rem,8vw,6.5rem)] leading-[0.8]">
                  <span className="sr-only">Rated </span>
                  {rating.average.toFixed(1)}
                  <span className="sr-only"> out of 5</span>
                </p>
                <div>
                  <Score average={rating.average} />
                  <p className="mt-1 text-[1.0625rem] font-semibold">{rating.count} {rating.count === 1 ? "review" : "reviews"}</p>
                </div>
              </div>
            )}
          </div>

          <ul aria-label="Unboxing stories" className="no-scrollbar -mx-[1.375rem] flex max-w-[calc(100%+2.75rem)] gap-3 overflow-x-auto px-[1.375rem] py-1 lg:mx-0 lg:max-w-[34rem] lg:px-1">
            {stories.map((st, i) => (
              <li key={st.src} className="shrink-0">
                <button
                  type="button"
                  onClick={() => setStory(i)}
                  onPointerEnter={() => setWarm(i)}
                  onFocus={() => setWarm(i)}
                  aria-label={`Open ${st.handle ? `@${st.handle}'s` : "a buyer's"} unboxing story (${st.finish})`}
                  className="group block rounded-full bg-darkroom p-[3px]"
                >
                  <span className="relative block size-[4.25rem] overflow-hidden rounded-full border-[3px] border-kodak">
                    <Image
                      src={st.type === "video" ? st.poster ?? st.src : st.src}
                      alt=""
                      fill
                      sizes="80px"
                      className="object-cover transition-transform duration-300 group-hover:scale-110"
                      style={{ objectPosition: st.focus }}
                    />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        {reviews.length > 0 && (
          <>
            <ul
              ref={row}
              className={
                all
                  ? "mt-8 columns-2 gap-3 sm:columns-3 sm:gap-4 lg:columns-4"
                  : "no-scrollbar -mx-[1.375rem] mt-8 flex snap-x snap-mandatory gap-3 overflow-x-auto px-[1.375rem] [scroll-padding-inline:1.375rem] sm:gap-4"
              }
            >
              {reviews.map((r) => (
                <li key={r.id} className={all ? "mb-3 break-inside-avoid sm:mb-4" : "w-[min(74vw,17rem)] shrink-0 snap-start"}>
                  <Card review={r} fill={!all} onPhoto={() => setPhoto(media.findIndex((m) => m.review.id === r.id))} />
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button type="button" onClick={toggleAll} aria-expanded={all} className="min-h-12 rounded-full bg-darkroom px-6 font-bold text-overexpose transition-colors hover:bg-darkroom-deep">
                {all ? "Show less" : `See all ${reviews.length}`}
              </button>
              <Link href="/write-review" className="inline-flex min-h-12 items-center rounded-full border-2 border-darkroom px-6 font-bold transition-colors hover:bg-kodak">
                Write a review
              </Link>
              {!all && (
                <div className="ml-auto hidden gap-2 md:flex">
                  {([-1, 1] as const).map((dir) => (
                    <button key={dir} type="button" onClick={() => scroll(dir)} aria-label={dir < 0 ? "Previous reviews" : "Next reviews"} className="grid size-12 place-items-center rounded-full bg-darkroom/[0.08] text-2xl leading-none transition-colors hover:bg-kodak">
                      <span aria-hidden className="-mt-1">{dir < 0 ? "‹" : "›"}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {story === null && warm !== null && <StoryPreload stories={stories.slice(warm, warm + 2)} />}
      <StoryViewer stories={stories} index={story} onIndexChange={setStory} onClose={() => setStory(null)} />
      <MediaLightbox items={media} index={photo} onIndexChange={setPhoto} onClose={() => setPhoto(null)} />
    </section>
  );
}

/** Five stars filled to the real average. */
function Score({ average }: { average: number }) {
  return (
    <span aria-hidden className="relative block w-max">
      <Stars rating={0} starClassName="size-6 sm:size-7" />
      <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${(average / 5) * 100}%` }}>
        <Stars rating={5} className="w-max" starClassName="size-6 shrink-0 sm:size-7" />
      </span>
    </span>
  );
}

function Card({ review: r, fill, onPhoto }: { review: WallReview; fill: boolean; onPhoto: () => void }) {
  const [open, setOpen] = useState(false);
  const first = r.media[0];
  const long = r.quote.length > LONG;
  return (
    <figure className={cn("flex flex-col overflow-hidden rounded-[1rem] bg-[#f1f0ed]", fill && "h-full")}>
      {first && (
        <button type="button" onClick={onPhoto} aria-label={`Open ${first.type === "video" ? "clip" : "photo"} from @${r.handle}`} className="group relative block aspect-[3/2] w-full shrink-0 overflow-hidden bg-darkroom focus-visible:-outline-offset-4">
          <Image src={first.type === "video" ? first.poster : first.src} alt={first.alt} fill sizes="(min-width: 480px) 300px, 90vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
          {r.media.length > 1 && <span className="absolute bottom-2 right-2 rounded-full bg-overexpose px-2 py-0.5 text-[0.8125rem] font-bold">+{r.media.length - 1}</span>}
        </button>
      )}
      <figcaption className={cn("flex grow flex-col", fill ? "p-4" : "p-3 sm:p-4")}>
        <Stars rating={r.rating} starClassName="size-[1.1rem]" />
        <blockquote className={cn("mt-2 font-medium", (open || !long) && "whitespace-pre-line", first ? "text-base leading-snug" : "leading-snug sm:text-[1.1875rem]", long && !open && (first ? "line-clamp-3" : "line-clamp-6"))}>{r.quote}</blockquote>
        {long && (
          <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="-mb-2 min-h-11 self-start text-[0.9375rem] font-bold underline underline-offset-4">
            {open ? "Less" : "Read more"}
          </button>
        )}
        <p className="mt-auto flex min-w-0 items-center gap-x-1.5 pt-3 text-[0.875rem] text-darkroom/80">
          <Instagram aria-hidden className="size-3.5 shrink-0" />
          <span className="min-w-0 truncate font-semibold">{r.handle}</span>
          <span className={cn("ml-auto shrink-0", !fill && "max-sm:hidden")}>{r.finish}</span>
        </p>
      </figcaption>
    </figure>
  );
}

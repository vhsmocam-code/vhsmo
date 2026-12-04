/**
 * Review wall - types, copy and DUMMY data.
 *
 * Nonchalant on purpose: a review is what someone said, their stars, their @,
 * their finish and maybe a photo or clip. Stars sit on each review only - no
 * averages, totals, dates or counts. This is a camera brand, not an app store.
 *
 * Phase 1: everything in `reviewWallData` is fake, written to exercise the UI.
 * Phase 2 swaps it for approved rows from Supabase - the component only ever
 * sees `WallReview[]`, so nothing else changes. See docs/review-wall-ui-plan.md.
 */

export const FINISHES = ["Baby Pink", "Cosmic Black", "Cherry Red"] as const;
export type WallFinish = (typeof FINISHES)[number];

export type ReviewMedia =
  | { type: "photo"; src: string; alt: string; w: number; h: number }
  | { type: "video"; src: string; poster: string; alt: string; w: number; h: number };

export type Rating = 1 | 2 | 3 | 4 | 5;

export type WallReview = {
  id: string;
  /** What they said, as they said it (lowercase is fine, that's the vibe). */
  quote: string;
  /** Instagram-style handle without the @, or a first name. */
  handle: string;
  /** Their star rating, 1-5. Shown per review only - never averaged or counted. */
  rating: Rating;
  finish: WallFinish;
  media: ReviewMedia[];
};

/**
 * Two switches, both build-time:
 *  - SHOW_REVIEW_WALL: whether the wall section renders on the landing page at
 *    all. OFF everywhere (dev, staging, production) until
 *    NEXT_PUBLIC_SHOW_REVIEW_WALL=1 is set - that is the go-live flag.
 *  - SHOW_DUMMY_REVIEWS: whether the fake cards below may fill an empty wall.
 *    Only when the wall is on AND it's dev or a preview deploy with
 *    NEXT_PUBLIC_SHOW_DUMMY_REVIEWS=1 - fake reviews must never reach customers.
 * Real approved reviews (lib/approved-reviews.ts) show whenever the wall does.
 * The review form (/write-review) and admin (/admin/reviews) work regardless.
 */
export const SHOW_REVIEW_WALL = process.env.NEXT_PUBLIC_SHOW_REVIEW_WALL === "1";
export const SHOW_DUMMY_REVIEWS =
  SHOW_REVIEW_WALL && (process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_SHOW_DUMMY_REVIEWS === "1");

export const reviewWallCopy = {
  headline: "they said it,",
  highlight: "not us.",
  sub: "real notes from people who carry one. we just pinned them up.",
  cta: "got one? drop yours",
};

/**
 * Lines longer than this are clamped on the wall (with "read more") and set
 * smaller in the lightbox. Long reviews may keep their own line breaks.
 */
export const LONG_QUOTE = 140;
export const isLongQuote = (quote: string) => quote.length > LONG_QUOTE;

/** Sample frames shot on the camera (4:3). Stand-ins until real uploads exist. */
const shot = (file: string, alt = "A photo shot on the VHSMO, shared by a reviewer"): ReviewMedia => ({
  type: "photo",
  src: `/vhsmoclicks/${file}`,
  alt,
  w: 1280,
  h: 960,
});

const product = (file: string, alt: string): ReviewMedia => ({
  type: "photo",
  src: `/buyproduct/${file}`,
  alt,
  w: 1448,
  h: 1086,
});

/** Placeholder clip (9:16). Replace with the reviewer's own upload in Phase 2. */
const clip: ReviewMedia = {
  type: "video",
  src: "/reviews/review-video.mp4",
  poster: "/reviews/review-video-poster.jpg",
  alt: "Unboxing clip from a reviewer",
  w: 720,
  h: 1280,
};

/**
 * Shown as masonry columns (CSS columns fill top-to-bottom, column by column),
 * so mix photos, the clip and plain notes rather than grouping them.
 */
export const reviewWallData: WallReview[] = [
  { id: "r02", rating: 5, quote: "no screen was scary for like a day. now it's the best part", handle: "kabir.s", finish: "Cosmic Black", media: [] },
  {
    id: "r15", rating: 5,
    quote: [
      "the camera is worth every penny!!",
      "this is my first experience with a digicam and I am so glad that I have it with vhsmo",
      "the photos give such aesthetic vibes that it does not even matter how it turns out because the memory of that moment is seen through this camera",
      "the feature of saving the photos indirectly and that too within seconds is amazing",
      "whoever has not purchased this camera is missing out so do purchase it!!!",
    ].join("\n"),
    handle: "riya.m",
    finish: "Baby Pink",
    media: [shot("twenty.jpg"), shot("twentyone.jpg")],
  },
  { id: "r03", rating: 5, quote: "the pink is even cuter irl", handle: "ishita.r", finish: "Baby Pink", media: [clip] },
  {
    id: "r16", rating: 5,
    quote:
      "okay so i was lowkey skeptical about a camera with no screen. like how do you even know if the shot is good?? turns out you don't, and that's the whole fun. you shoot and move on and actually stay in the moment. by the time we got back to the car the photos were already on my phone and everyone was crowding around to see them",
    handle: "vedant.k",
    finish: "Cosmic Black",
    media: [],
  },
  { id: "r05", rating: 4, quote: "actually fits in my jeans pocket", handle: "arjun.t", finish: "Cosmic Black", media: [] },
  {
    id: "r01", rating: 5,
    quote: "ngl i haven't opened my phone camera since",
    handle: "aarav.clicks",
    finish: "Cherry Red",
    media: [shot("one.jpg"), shot("two.JPEG"), shot("three.jpg")],
  },
  {
    id: "r04", rating: 5,
    quote: "flash at night = unreal. charge it before you go out tho",
    handle: "meher.k",
    finish: "Cherry Red",
    media: [shot("six.jpg")],
  },
  {
    id: "r06", rating: 5,
    quote: "got it for my sister. haven't seen it since",
    handle: "rohan.d",
    finish: "Baby Pink",
    media: [product("pinkFront.webp", "The pink VHSMO as it arrived")],
  },
  { id: "r08", rating: 4, quote: "took a day to stop checking. worth it", handle: "dev.p", finish: "Cosmic Black", media: [] },
  {
    id: "r07", rating: 5,
    quote: "photos were on my phone before i'd even put it down",
    handle: "sana.f",
    finish: "Cosmic Black",
    media: [shot("seven.jpg"), shot("eight.jpg")],
  },
  { id: "r10", rating: 5, quote: "pair once and forget about it", handle: "priya.n", finish: "Cosmic Black", media: [] },
  {
    id: "r09", rating: 5,
    quote: "fest. 200 shots. zero retakes",
    handle: "nikita.j",
    finish: "Cherry Red",
    media: [shot("nine.jpg"), shot("ten.jpg")],
  },
  {
    id: "r17", rating: 5,
    quote:
      "took it on our college trip to manali and it became the main character of the whole trip. everyone wanted to hold it. the flash shots at the bonfire look straight out of 2007 and the snow pics have this soft grainy look i can't get anywhere else. only regret is not buying two so my friends would stop stealing mine",
    handle: "khushi.v",
    finish: "Cherry Red",
    media: [shot("twentytwo.jpg"), shot("twentythree.jpg"), shot("twentyfour.jpg")],
  },
  { id: "r11", rating: 4, quote: "the grain is the whole point", handle: "tanvi.b", finish: "Baby Pink", media: [shot("eleven.jpg")] },
  {
    id: "r18", rating: 5,
    quote:
      "gifted myself this after a really rough semester and it genuinely changed how i spend my weekends. i go on little photo walks now. no notifications, no scrolling, just me and whatever looks pretty. the photos make even my messy room look like a movie still. not me getting emotional over a camera review but here we are",
    handle: "aditi.s",
    finish: "Baby Pink",
    media: [],
  },
  { id: "r12", rating: 5, quote: "worth the wait fr", handle: "zoya.q", finish: "Cherry Red", media: [] },
  {
    id: "r13", rating: 5,
    quote: "goa trip, one camera, all keepers",
    handle: "yash.g",
    finish: "Cherry Red",
    media: [shot("twelve.jpg"), shot("thirteen.JPEG"), shot("fourteen.JPEG")],
  },
  { id: "r14", rating: 5, quote: "my dad stole it at a wedding", handle: "mihir.a", finish: "Baby Pink", media: [shot("fifteen.jpg")] },
];

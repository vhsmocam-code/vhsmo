/**
 * Review wall - types, copy and DUMMY data.
 *
 * Nonchalant on purpose: a review is just what someone said, their @, their
 * finish and maybe a photo or clip. No stars, scores, dates or counts - this
 * is a camera brand, not an app store.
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

export type WallReview = {
  id: string;
  /** What they said, as they said it (lowercase is fine, that's the vibe). */
  quote: string;
  /** Instagram-style handle without the @, or a first name. */
  handle: string;
  finish: WallFinish;
  media: ReviewMedia[];
};

/**
 * STAGING ONLY: the wall always renders here, because staging exists to test
 * it. The data is still fake, so the "dummy data" tag stays on screen.
 *
 * Fake reviews must never reach customers. Before this branch is merged into
 * main, either wire real reviews (and drop both flags) or restore the gate:
 *   process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_SHOW_DUMMY_REVIEWS === "1"
 */
export const REVIEW_DATA_IS_DUMMY = true;
export const SHOW_REVIEW_WALL = true;

export const reviewWallCopy = {
  headline: "they said it,",
  highlight: "not us.",
  sub: "real notes from people who carry one. we just pinned them up.",
  cta: "got one? drop yours",
};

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
 * Ordered for the bento grid (grid-flow-dense, 3 cols on phones, 6 on desktop):
 * note, clip, note, then photos and notes in a rhythm that packs with no holes
 * in both layouts. The one-row "wide" note (<= 24 chars) and the drop-yours
 * tile close the last row. Change the order and re-check both widths.
 */
export const reviewWallData: WallReview[] = [
  { id: "r02", quote: "no screen was scary for like a day. now it's the best part", handle: "kabir.s", finish: "Cosmic Black", media: [] },
  { id: "r03", quote: "the pink is even cuter irl", handle: "ishita.r", finish: "Baby Pink", media: [clip] },
  { id: "r05", quote: "actually fits in my jeans pocket", handle: "arjun.t", finish: "Cosmic Black", media: [] },
  {
    id: "r01",
    quote: "ngl i haven't opened my phone camera since",
    handle: "aarav.clicks",
    finish: "Cherry Red",
    media: [shot("one.jpg"), shot("two.JPEG"), shot("three.jpg")],
  },
  {
    id: "r04",
    quote: "flash at night = unreal. charge it before you go out tho",
    handle: "meher.k",
    finish: "Cherry Red",
    media: [shot("six.jpg")],
  },
  {
    id: "r06",
    quote: "got it for my sister. haven't seen it since",
    handle: "rohan.d",
    finish: "Baby Pink",
    media: [product("pinkFront.webp", "The pink VHSMO as it arrived")],
  },
  { id: "r08", quote: "took a day to stop checking. worth it", handle: "dev.p", finish: "Cosmic Black", media: [] },
  {
    id: "r07",
    quote: "photos were on my phone before i'd even put it down",
    handle: "sana.f",
    finish: "Cosmic Black",
    media: [shot("seven.jpg"), shot("eight.jpg")],
  },
  { id: "r10", quote: "pair once and forget about it", handle: "priya.n", finish: "Cosmic Black", media: [] },
  {
    id: "r09",
    quote: "fest. 200 shots. zero retakes",
    handle: "nikita.j",
    finish: "Cherry Red",
    media: [shot("nine.jpg"), shot("ten.jpg")],
  },
  { id: "r11", quote: "the grain is the whole point", handle: "tanvi.b", finish: "Baby Pink", media: [shot("eleven.jpg")] },
  { id: "r12", quote: "worth the wait fr", handle: "zoya.q", finish: "Cherry Red", media: [] },
  {
    id: "r13",
    quote: "goa trip, one camera, all keepers",
    handle: "yash.g",
    finish: "Cherry Red",
    media: [shot("twelve.jpg"), shot("thirteen.JPEG"), shot("fourteen.JPEG")],
  },
  { id: "r14", quote: "my dad stole it at a wedding", handle: "mihir.a", finish: "Baby Pink", media: [shot("fifteen.jpg")] },
];

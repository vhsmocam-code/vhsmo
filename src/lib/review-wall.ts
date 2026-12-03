/**
 * Review Wall - types, DUMMY data and the maths behind the summary card.
 *
 * Phase 1: everything below `reviewWallData` is fake, written to exercise the UI
 * (ratings spread, photos, a video, a critical review with a brand reply).
 * Phase 2 swaps `reviewWallData` for approved rows from Supabase - the
 * component only ever sees `WallReview[]`, so nothing else changes.
 * See docs/review-wall-ui-plan.md.
 */

export const FINISHES = ["Baby Pink", "Cosmic Black", "Cherry Red"] as const;
export type WallFinish = (typeof FINISHES)[number];

export type ReviewMedia =
  | { type: "photo"; src: string; alt: string; w: number; h: number }
  | { type: "video"; src: string; poster: string; alt: string; w: number; h: number };

export type WallReview = {
  id: string;
  rating: 1 | 2 | 3 | 4 | 5;
  title: string;
  body: string;
  name: string;
  city: string;
  finish: WallFinish;
  /** True only when the submit email matched an order (Phase 2). */
  verified: boolean;
  /** ISO date (YYYY-MM-DD). */
  date: string;
  helpful: number;
  media: ReviewMedia[];
  /** Pinned first + "Top review" sticker. */
  featured?: boolean;
  /** Public answer from the VHSMO team. */
  reply?: string;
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
  headline: "In their",
  highlight: "words.",
  sub: "Ratings, photos and honest notes from buyers. The blurry ones included.",
  aside: "got one? we'd love yours",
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

export const reviewWallData: WallReview[] = [
  {
    id: "r01",
    rating: 5,
    title: "Everyone at the party asked what it was",
    body: "Pulled it out at a house party and within ten minutes three people wanted to hold it. There's no screen, so nobody poses, they just laugh and I click. Got home, opened the app, and the photos were already on my phone. The grain, the flash falloff, the slightly-off colours. It looks like 2004 in the best way. I haven't picked up my phone camera for a night out since.",
    name: "Aarav M.",
    city: "Mumbai",
    finish: "Cherry Red",
    verified: true,
    date: "2026-11-18",
    helpful: 48,
    media: [shot("one.jpg"), shot("two.JPEG"), shot("three.jpg")],
    featured: true,
  },
  {
    id: "r02",
    rating: 5,
    title: "Unboxing + the first roll",
    body: "Packaging is cute, the pink is exactly like the photos. Took it out for a walk and shot 60 frames without once checking them. That's the whole magic.",
    name: "Ishita R.",
    city: "Pune",
    finish: "Baby Pink",
    verified: true,
    date: "2026-11-24",
    helpful: 31,
    media: [clip],
  },
  {
    id: "r03",
    rating: 5,
    title: "Screen-free is the whole point",
    body: "I was nervous about not having a screen. Day two I stopped caring. You aim, you press, you stay in the conversation. The surprise of seeing the shots later is better than any preview.",
    name: "Kabir S.",
    city: "New Delhi",
    finish: "Cosmic Black",
    verified: true,
    date: "2026-11-20",
    helpful: 27,
    media: [],
  },
  {
    id: "r04",
    rating: 4,
    title: "Flash eats battery, but I'd do it again",
    body: "If you use the flash all night the battery goes faster than on a casual day out. Easy fix, charge it over USB-C before you go. Photos are gorgeous either way.",
    name: "Meher K.",
    city: "Bengaluru",
    finish: "Cherry Red",
    verified: true,
    date: "2026-11-12",
    helpful: 12,
    media: [shot("six.jpg")],
  },
  {
    id: "r05",
    rating: 5,
    title: "Gifted it to my sister. She hasn't put it down",
    body: "Bought the pink one for her birthday. She's taken it to college, to cafés, to family dinners. The photos land on her phone before she's even sat down.",
    name: "Rohan D.",
    city: "Jaipur",
    finish: "Baby Pink",
    verified: true,
    date: "2026-11-27",
    helpful: 19,
    media: [product("pinkFront.webp", "The pink VHSMO as it arrived")],
  },
  {
    id: "r06",
    rating: 5,
    title: "On my phone before I'd put it down",
    body: "Wi-Fi transfer is stupidly quick. Shot a whole evening, opened the app on the way home, everything was there. No cables, no cloud, no fuss.",
    name: "Sana F.",
    city: "Hyderabad",
    finish: "Cosmic Black",
    verified: true,
    date: "2026-11-22",
    helpful: 22,
    media: [shot("seven.jpg"), shot("eight.jpg")],
  },
  {
    id: "r07",
    rating: 3,
    title: "Took me a day to trust it",
    body: "Honest review: I kept wanting to check the shot and couldn't. First day felt strange. By the second day I'd stopped, and the pictures from that day are my favourites. Three stars because I wish the first-use guide explained the flash range better.",
    name: "Dev P.",
    city: "Ahmedabad",
    finish: "Cosmic Black",
    verified: true,
    date: "2026-11-09",
    helpful: 9,
    media: [],
    reply:
      "Thanks for being straight with us, Dev. You're right, the flash range deserves a proper line in the setup guide. We're adding it.",
  },
  {
    id: "r08",
    rating: 5,
    title: "College fest: 200 photos, zero retakes",
    body: "Handed it around our whole group at the fest. Nobody could 'check' anything so everyone just shot. Best group photos we've ever had, and they're all slightly chaotic. Perfect.",
    name: "Nikita J.",
    city: "Chandigarh",
    finish: "Cherry Red",
    verified: true,
    date: "2026-11-15",
    helpful: 17,
    media: [shot("nine.jpg"), shot("ten.jpg")],
  },
  {
    id: "r09",
    rating: 5,
    title: "Pocket-sized, finally",
    body: "It actually fits in a jeans pocket. I carry it every day now, which is the point. Best camera is the one you have with you.",
    name: "Arjun T.",
    city: "Chennai",
    finish: "Cosmic Black",
    verified: true,
    date: "2026-11-05",
    helpful: 14,
    media: [],
  },
  {
    id: "r10",
    rating: 4,
    title: "The grain is real and I love it",
    body: "Don't buy this expecting phone-sharp photos. Buy it for the colours and the mood. Lost one star only because I wanted it to come in more finishes.",
    name: "Tanvi B.",
    city: "Kolkata",
    finish: "Baby Pink",
    verified: false,
    date: "2026-11-29",
    helpful: 8,
    media: [shot("eleven.jpg")],
  },
  {
    id: "r11",
    rating: 5,
    title: "Goa trip, one roll, all keepers",
    body: "Took it on a four-day trip with friends. The beach shots with flash at dusk are unreal. Everyone's asking where to get one.",
    name: "Yash G.",
    city: "Panaji",
    finish: "Cherry Red",
    verified: true,
    date: "2026-11-30",
    helpful: 21,
    media: [shot("twelve.jpg"), shot("thirteen.JPEG"), shot("fourteen.JPEG")],
  },
  {
    id: "r12",
    rating: 5,
    title: "Transfer over Wi-Fi just works",
    body: "Pair once, press the button, photos appear. I've used a lot of 'wireless' cameras and this is the first one I don't think about.",
    name: "Priya N.",
    city: "Kochi",
    finish: "Cosmic Black",
    verified: true,
    date: "2026-11-17",
    helpful: 11,
    media: [],
  },
  {
    id: "r13",
    rating: 5,
    title: "My dad asked to borrow it",
    body: "My dad hasn't been excited about a gadget since 2008. He took it to a wedding and came back with the best candid photos of the whole family. I'm not getting it back.",
    name: "Mihir A.",
    city: "Indore",
    finish: "Baby Pink",
    verified: true,
    date: "2026-12-01",
    helpful: 15,
    media: [shot("fifteen.jpg")],
  },
  {
    id: "r14",
    rating: 5,
    title: "Worth the wait",
    body: "Pre-ordered and waited a while. Opened the box and instantly forgave everything. It feels well built, heavier than I expected in a good way.",
    name: "Zoya Q.",
    city: "Lucknow",
    finish: "Cherry Red",
    verified: true,
    date: "2026-11-26",
    helpful: 6,
    media: [],
  },
];

/* -------------------------------------------------------------------------- */
/*  Summary maths - always computed from the reviews on screen                */
/* -------------------------------------------------------------------------- */

export type ReviewSummary = {
  count: number;
  average: number;
  /** Index 0 = 5 stars … index 4 = 1 star. */
  distribution: { stars: 5 | 4 | 3 | 2 | 1; count: number; pct: number }[];
  recommendPct: number;
  photoCount: number;
  videoCount: number;
  byFinish: { finish: WallFinish; count: number; average: number }[];
};

export function summarize(reviews: WallReview[]): ReviewSummary {
  const count = reviews.length;
  const total = reviews.reduce((n, r) => n + r.rating, 0);
  const stars = [5, 4, 3, 2, 1] as const;
  return {
    count,
    average: count ? Math.round((total / count) * 10) / 10 : 0,
    distribution: stars.map((s) => {
      const c = reviews.filter((r) => r.rating === s).length;
      return { stars: s, count: c, pct: count ? Math.round((c / count) * 100) : 0 };
    }),
    recommendPct: count ? Math.round((reviews.filter((r) => r.rating >= 4).length / count) * 100) : 0,
    photoCount: reviews.reduce((n, r) => n + r.media.filter((m) => m.type === "photo").length, 0),
    videoCount: reviews.reduce((n, r) => n + r.media.filter((m) => m.type === "video").length, 0),
    byFinish: FINISHES.map((finish) => {
      const rs = reviews.filter((r) => r.finish === finish);
      const sum = rs.reduce((n, r) => n + r.rating, 0);
      return { finish, count: rs.length, average: rs.length ? Math.round((sum / rs.length) * 10) / 10 : 0 };
    }),
  };
}

/** "18 Nov 2026" - pinned to UTC so server and browser always agree. */
export function formatReviewDate(iso: string): string {
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${iso}T00:00:00Z`),
  );
}

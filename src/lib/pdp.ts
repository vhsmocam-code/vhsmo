import { specifications, type ProductVariant } from "@/lib/products";

/**
 * The product page's own artwork and copy. Prices, names and stock come from
 * Supabase (lib/get-products.ts); facts restate lib/products.ts, lib/shipping.ts
 * and the legal policies.
 */

export type View = "front" | "back" | "side";

export interface Stage {
  /** Backdrop, and the lighter spot behind the camera. */
  bg: string;
  glow: string;
  /** The big handwritten finish name behind the camera, one line each. */
  words: [string, string];
  word: string;
  /** "light" text or "dark" text reads on this backdrop. */
  tone: "light" | "dark";
  /** Transparent cut-outs, all 1060 x 820 and framed alike. */
  cut: Record<View, string>;
}

const cuts = (c: string): Stage["cut"] => ({
  front: `/pdp/cam-${c}-front.webp`,
  back: `/pdp/cam-${c}-back.webp`,
  side: `/pdp/cam-${c}-side.webp`,
});

const RED: Stage = { bg: "#c4152b", glow: "#e0293f", words: ["cherry", "red"], word: "#e8475a", tone: "light", cut: cuts("red") };
const PINK: Stage = { bg: "#ff8db4", glow: "#ffb3cd", words: ["baby", "pink"], word: "#ffd3e2", tone: "dark", cut: cuts("pink") };
const BLACK: Stage = { bg: "#3b3532", glow: "#6f6762", words: ["cosmic", "black"], word: "#8a817b", tone: "light", cut: cuts("black") };

const stages: Record<string, Stage> = {
  "VHSMO-CHR": RED,
  "VHSMO-BPK": PINK,
  "VHSMO-BLK": BLACK,
};

/** A finish with no artwork yet borrows the default's, like its photos do. */
export function stageFor(variant: Pick<ProductVariant, "sku"> | undefined): Stage {
  return (variant && stages[variant.sku]) || RED;
}

/** Buyers' own photos, credited. Cropped from the stories in lib/landing.ts. */
export interface BuyerPhoto {
  src: string;
  alt: string;
  handle: string;
  finish: string;
}

const buyerPhotos: BuyerPhoto[] = [
  { src: "/pdp/hand-red.webp", alt: "A Cherry Red VHSMO held in one hand", handle: "photamora.frames", finish: "Cherry Red" },
  { src: "/pdp/hand-pink.webp", alt: "A Baby Pink VHSMO held in one hand, in front of its box", handle: "shubhkarman._kaur", finish: "Baby Pink" },
  { src: "/pdp/box-black.webp", alt: "A Cosmic Black VHSMO beside its open box", handle: "zahrabeingher", finish: "Cosmic Black" },
  { src: "/pdp/box-red.webp", alt: "A Cherry Red VHSMO in its open box", handle: "chaitalkswithyou", finish: "Cherry Red" },
  { src: "/pdp/strap-red.webp", alt: "A Cherry Red VHSMO on its wrist strap, next to the box", handle: "two.seats.left", finish: "Cherry Red" },
];

/** Three photos for the gallery, the picked finish's own first. */
export function buyerPhotosFor(finish: string): BuyerPhoto[] {
  const mine = buyerPhotos.filter((p) => p.finish === finish);
  return [...mine, ...buyerPhotos.filter((p) => p.finish !== finish)].slice(0, 3);
}

/**
 * Real photos taken on the camera, all 4:3. Phones and tablets show them whole;
 * on wide screens they fill the section, and `at` (object-position) keeps faces in.
 */
export const moments: { src: string; alt: string; at: string }[] = [
  { src: "/vhsmoclicks/new-04.jpg", alt: "Fireworks bursting behind a woman in a crowd", at: "53% 78%" },
  { src: "/vhsmoclicks/new-05.jpg", alt: "Five friends in costume squeezed into one frame", at: "53% 60%" },
  { src: "/vhsmoclicks/new-12.jpg", alt: "Palm trees against a pink sunset by the sea", at: "44% 50%" },
  { src: "/vhsmoclicks/twentyfive.jpg", alt: "Two friends posing under blue club lights", at: "68% 50%" },
  { src: "/vhsmoclicks/nineteen.jpg", alt: "A woman in sunglasses in a crowd full of pink powder", at: "44% 75%" },
  { src: "/vhsmoclicks/new-03.jpg", alt: "Two friends in jerseys, peace signs up, late at night", at: "47% 65%" },
  { src: "/vhsmoclicks/eighteen.jpg", alt: "Two friends dressed up against a warm wall", at: "53% 45%" },
];

/** The camera's two filters, on the app's own sample photos (real camera output). */
export const looks = [
  { name: "VHSMO Classic", src: "/pdp/look-classic.webp", alt: "A woman on a city crossing at night, in the colours of VHSMO Classic" },
  { name: "B&W", src: "/pdp/look-bw.webp", alt: "The same woman on the same crossing, in black and white" },
] as const;

/** Digicam vs VHSMO, a round at a time. */
export const rounds = [
  { label: "Getting your pics", old: "“wait, where's the cable”", ours: "On your phone in seconds. No internet." },
  { label: "Filters", old: "Lost in a menu", ours: "Classic or B&W, live from the app." },
  { label: "Screen", old: "“wait, let me see it”", ours: "None. Stay in the moment." },
  { label: "Battery", old: "“who has the charger??”", ours: "USB-C. 1,000+ pics on a single charge." },
  { label: "Buying one", old: "Second-hand and a gamble", ours: "Brand new. A year of warranty." },
];

/** The spec sheet as this page words it; the homepage keeps lib/products.ts as is. */
const reworded: Record<string, string> = {
  Lens: "Fixed-focus retro lens",
  Viewfinder: "Classic VHSMO viewfinder",
  Storage: "4GB microSD included",
  Battery: "1000mAh, 1,000+ photos on a full charge",
};
export const pdpSpecs = specifications.map((g) => ({
  ...g,
  items: [
    ...g.items.map((it) => ({ ...it, value: reworded[it.label] ?? it.value })),
    ...(g.group === "Image" ? [{ label: "Filters", value: "VHSMO Classic and B&W" }] : []),
  ],
}));

/**
 * The score to show. Rounded down, so a single four-star review can never
 * read as a perfect 5.0.
 */
export function averageOf(ratings: number[]): number {
  return Math.floor((ratings.reduce((sum, r) => sum + r, 0) * 10) / ratings.length) / 10;
}

/** What people check first. The battery's photo count is the section's headline. */
export const keySpecs = [
  { label: "Battery", value: "1000mAh" },
  { label: "Charging", value: "USB-C" },
  { label: "Sensor", value: "5MP" },
  { label: "Viewfinder", value: "Classic VHSMO" },
  { label: "Filters", value: "Classic and B&W" },
];

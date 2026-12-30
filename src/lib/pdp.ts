import { comparison, type ProductVariant } from "@/lib/products";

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
 * Real photos taken on the camera, shown edge to edge. `at` is the CSS
 * object-position that keeps faces in frame: the first number matters on tall
 * phones, the second on wide screens.
 */
export const moments: { src: string; alt: string; at: string }[] = [
  { src: "/vhsmoclicks/new-04.jpg", alt: "Fireworks bursting behind a woman in a crowd", at: "53% 78%" },
  { src: "/vhsmoclicks/new-05.jpg", alt: "Five friends in costume squeezed into one frame", at: "53% 60%" },
  { src: "/vhsmoclicks/new-12.jpg", alt: "Palm trees against a pink sunset by the sea", at: "44% 50%" },
  { src: "/vhsmoclicks/twentyfive.jpg", alt: "Two friends posing under blue club lights", at: "68% 50%" },
  { src: "/vhsmoclicks/new-08.jpg", alt: "A woman on a crossing in front of city billboards at night", at: "67% 100%" },
  { src: "/vhsmoclicks/nineteen.jpg", alt: "A woman in sunglasses in a crowd full of pink powder", at: "44% 75%" },
  { src: "/vhsmoclicks/new-03.jpg", alt: "Two friends in jerseys, peace signs up, late at night", at: "47% 65%" },
  { src: "/vhsmoclicks/eighteen.jpg", alt: "Two friends dressed up against a warm wall", at: "53% 45%" },
];

/** The rows of the full comparison that decide it, in order. */
export const compareRows = [0, 1, 4, 3, 6].map((i) => comparison.rows[i]!);

export const keyNumbers = [
  { value: "5MP", label: "sensor" },
  { value: "71°", label: "field of view" },
  { value: "3,000+", label: "photos on the card" },
  { value: "1000mAh", label: "rechargeable battery" },
  { value: "USB-C", label: "to charge and copy photos" },
];

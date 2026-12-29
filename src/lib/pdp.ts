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

/** Real photos taken on the camera, by the kind of day they came from. */
export const moments: { title: string; line: string; photos: { src: string; alt: string }[] }[] = [
  {
    title: "Nights out",
    line: "Direct flash, real faces, zero retakes.",
    photos: [
      { src: "/vhsmoclicks/twentyfive.jpg", alt: "Two friends posing under blue club lights" },
      { src: "/vhsmoclicks/new-03.jpg", alt: "Two friends in jerseys, peace signs up, late at night" },
      { src: "/vhsmoclicks/seven.jpg", alt: "Two friends grinning in direct flash at a bar" },
      { src: "/vhsmoclicks/new-13.jpg", alt: "A woman smiling in a brightly lit hall at night" },
    ],
  },
  {
    title: "Trips",
    line: "3,000+ photos on the card. Your phone stays in your bag.",
    photos: [
      { src: "/vhsmoclicks/new-12.jpg", alt: "Palm trees against a pink sunset by the sea" },
      { src: "/vhsmoclicks/new-08.jpg", alt: "A woman on a crossing in front of city billboards at night" },
      { src: "/vhsmoclicks/new-09.jpg", alt: "A woman under an autumn tree on a brick street" },
      { src: "/vhsmoclicks/twentythree.jpg", alt: "A selfie in the front seat of a car" },
    ],
  },
  {
    title: "Gigs and festivals",
    line: "Small enough for the crowd, no screen to glow.",
    photos: [
      { src: "/vhsmoclicks/twentysix.JPEG", alt: "A woman covered in Holi colours in a crowd" },
      { src: "/vhsmoclicks/new-04.jpg", alt: "Fireworks bursting behind a woman in a crowd" },
      { src: "/vhsmoclicks/twentyfour.jpg", alt: "A woman dancing in purple light at a gig" },
      { src: "/vhsmoclicks/nineteen.jpg", alt: "A woman in sunglasses in a crowd full of pink powder" },
    ],
  },
  {
    title: "Get-togethers",
    line: "Pass it around. Everyone's photos, one roll.",
    photos: [
      { src: "/vhsmoclicks/new-05.jpg", alt: "Five friends in costume squeezed into one frame" },
      { src: "/vhsmoclicks/eighteen.jpg", alt: "Two friends dressed up against a warm wall" },
      { src: "/vhsmoclicks/seventeen.jpg", alt: "Two friends on a sofa with game controllers" },
      { src: "/vhsmoclicks/new-11.jpg", alt: "Two friends leaning together at a cafe table" },
    ],
  },
];

/** What the arrows point at on the yellow section. */
export const parts = [
  { name: "Shutter", line: "One press, one photo." },
  { name: "Viewfinder", line: "Look through it, like a film camera." },
  { name: "Flash", line: "Built in. Slide the switch to Flash when it gets dark." },
  { name: "Lens", line: "Fixed focus. There's nothing to adjust." },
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

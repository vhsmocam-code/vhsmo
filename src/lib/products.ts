export interface ProductImage {
  src: string;
  alt: string;
}

/**
 * Everything sellable - name, colour, price, stock - comes from the Supabase
 * `products` table. Nothing about a buyable product is hardcoded here.
 *
 * The only thing that stays local is the artwork: the studio renders in
 * /public and the hex the swatch row needs, keyed by SKU. A row whose SKU has no entry here still sells - it just falls back
 * to the default finish's photos.
 */
export interface VariantAssets {
  /** The finish's product page: /products/<slug>. Stable - shared links,
   *  ads and the sitemap point here, so never rename one in place. */
  slug: string;
  /** Hex shown in the swatch row on the purchase panel. */
  swatch: string;
  images: ProductImage[];
}

/** A row of `products` joined to its local artwork - what the UI renders. */
export interface ProductVariant {
  /** The Supabase row id; the cart and orders key off this. */
  id: string;
  sku: string;
  name: string;
  color: string;
  description: string;
  /** `selling_price` - what is actually charged. */
  price: number;
  /** `mrp` - struck through next to the price when it is higher. */
  mrp: number;
  stock: number;
  /** URL segment of this finish's product page. */
  slug: string;
  swatch: string;
  images: ProductImage[];
}

/** Local artwork per SKU. Order here is the order the swatches render in. */
export const variantAssets: Record<string, VariantAssets> = {
  "VHSMO-CHR": {
    slug: "vhsmo-cherry-red",
    swatch: "#c02b25",
    images: [
      {
        src: "/buyproduct/redFront.webp",
        alt: "VHSMO Camera in Cherry Red, front view",
      },
      {
        src: "/buyproduct/redBack.webp",
        alt: "VHSMO Camera in Cherry Red, back view",
      },
      {
        src: "/buyproduct/redSide.webp",
        alt: "VHSMO Camera in Cherry Red, three-quarter side view",
      },
    ],
  },
  "VHSMO-BPK": {
    slug: "vhsmo-baby-pink",
    swatch: "#f2a8bd",
    images: [
      {
        src: "/buyproduct/pinkFront.webp",
        alt: "VHSMO Camera in Baby Pink, front view",
      },
      {
        src: "/buyproduct/pinkBack.webp",
        alt: "VHSMO Camera in Baby Pink, back view",
      },
      {
        src: "/buyproduct/pinkSide.webp",
        alt: "VHSMO Camera in Baby Pink, three-quarter side view",
      },
    ],
  },
  "VHSMO-BLK": {
    slug: "vhsmo-cosmic-black",
    swatch: "#1c1a19",
    images: [
      {
        src: "/buyproduct/blackFront.webp",
        alt: "VHSMO Camera in Black, front view",
      },
      {
        src: "/buyproduct/blackBack.webp",
        alt: "VHSMO Camera in Black, back view",
      },
      {
        src: "/buyproduct/blackSide.webp",
        alt: "VHSMO Camera in Black, three-quarter side view",
      },
    ],
  },
};

/** The shot used wherever the product stands in for itself outside the
 *  gallery (open graph, the in-the-box grid, the fly-to-cart ghost). */
export const DEFAULT_PRODUCT_IMAGE = variantAssets["VHSMO-CHR"]!.images[0]!;

/** Copy that belongs to the product but has no column in the table. */
export const productCopy = {
  tagline: "A pocket camera with instant wireless transfer.",
  currency: "INR",
  estimatedShipping: "First batch · ships 2026",
  highlights: [
    "Real 2000s-style photos. No filters. No overlays.",
    "Screen-free. No menus. Stay in the moment.",
    "Wireless to the VHSMO app in seconds.",
    "Palm-sized. Cloud-free. Ready to go.",
  ],
  /** Below this, the panel starts saying how few are left. */
  lowStockThreshold: 20,
};

/** Look up a variant by row id, falling back to the first one on offer. */
export function variantFor(
  variants: ProductVariant[],
  id: string,
): ProductVariant | undefined {
  return variants.find((v) => v.id === id) ?? variants[0];
}

/** The product-level page - opens on the first finish still in stock. */
export const PRODUCT_SLUG = "vhsmo-camera";

/** Every slug that has a product page, the product-level one first. */
export const productSlugs = [
  PRODUCT_SLUG,
  ...Object.values(variantAssets).map((a) => a.slug),
];

/** A finish's page, or the product-level page when no finish is given. */
export function productHref(variant?: Pick<ProductVariant, "slug">): string {
  return `/products/${variant?.slug ?? PRODUCT_SLUG}`;
}

/** Slug for a finish name as the shop lists it ("Cherry Red" -> the Cherry
 *  Red page). Falls back to the product page for names it doesn't know. */
export function productHrefForColor(
  variants: ProductVariant[],
  color: string,
): string {
  return productHref(
    variants.find((v) => v.color.toLowerCase() === color.toLowerCase()),
  );
}

/** "Cherry Red" -> "vhsmo-cherry-red" - only for rows with no artwork entry. */
export function slugForColor(color: string): string {
  const s = color
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `vhsmo-${s || "camera"}`;
}

export interface SpecGroup {
  group: string;
  items: { label: string; value: string }[];
}

export interface Accessory {
  id: string;
  name: string;
  description: string;
  price: number;
  /** Named icon rendered on a kodak disc - no stock photography. */
  icon: "strap" | "skin" | "battery" | "looks";
  comingSoon?: boolean;
}

/** The camera's real specifications. The homepage accordion and the product
 *  page's spec sheet both render this list, so they can't drift apart. */
export const specifications: SpecGroup[] = [
  {
    group: "Image",
    items: [
      { label: "Sensor", value: "5MP CMOS sensor" },
      { label: "Lens", value: "Fixed-focus retro lens, 71° field of view" },
      { label: "Shooting", value: "Automatic exposure and white balance" },
      { label: "Flash", value: "Built-in 2W LED flash" },
    ],
  },
  {
    group: "Design",
    items: [
      { label: "Viewfinder", value: "Classic 35mm optical viewfinder" },
      { label: "Screen", value: "None - by design" },
      { label: "Controls", value: "One shutter button, one Wi-Fi button" },
      { label: "Mode", value: "Stills only - no video" },
    ],
  },
  {
    group: "Transfer & storage",
    items: [
      { label: "Wireless", value: "Direct Wi-Fi transfer to the VHSMO app" },
      { label: "Internet", value: "Not needed - local, cloud-free" },
      { label: "Wired", value: "USB-C photo transfer to a computer" },
      { label: "Storage", value: "4GB microSD included, 3,000+ photos" },
    ],
  },
  {
    group: "Power",
    items: [
      { label: "Battery", value: "1000mAh rechargeable" },
      { label: "Charging", value: "USB-C, up to 8 hours for a full charge" },
      { label: "App", value: "VHSMO for iOS and Android" },
      { label: "Warranty", value: "12-month limited warranty" },
    ],
  },
];

/** The short spec list the homepage accordion shows. */
export const keySpecs: { label: string; value: string }[] = [
  { label: "Sensor", value: "5MP CMOS sensor" },
  { label: "Lens", value: "Fixed-focus retro lens with a 71° field of view" },
  { label: "Shooting", value: "Automatic exposure and white balance" },
  { label: "Transfer", value: "Direct wireless transfer through the VHSMO app" },
  { label: "USB-C", value: "Rechargeable battery and wired photo transfer" },
  { label: "Viewfinder", value: "Classic 35MM optical viewfinder" },
  { label: "Flash", value: "Built-in 2W LED flash" },
  { label: "Storage", value: "4GB microSD card included" },
];

/** What ships in every box. `icon` is a lucide name the UI maps to a glyph. */
export const boxContents: {
  item: string;
  detail: string;
  icon: "camera" | "cable" | "card" | "lanyard";
}[] = [
  { item: "VHSMO Camera", detail: "In the finish you picked", icon: "camera" },
  { item: "USB-C cable", detail: "Charging and photo transfer", icon: "cable" },
  { item: "4GB microSD card", detail: "Pre-installed, 3,000+ photos", icon: "card" },
  { item: "VHSMO lanyard", detail: "Keeps it on you, not in a drawer", icon: "lanyard" },
];

/** The three steps on the product page's How it works section. */
export const howItWorks: {
  step: string;
  title: string;
  detail: string;
  illustration: "ready-to-shoot" | "wifi-on" | "app-connect";
}[] = [
  {
    step: "01",
    title: "Point & shoot",
    detail:
      "Frame it through the viewfinder and press the shutter. No menus, no modes, no screen to check.",
    illustration: "ready-to-shoot",
  },
  {
    step: "02",
    title: "Press the Wi-Fi button",
    detail:
      "When you're ready to see them, press the Wi-Fi button on the back. The camera makes its own direct connection - no internet needed.",
    illustration: "wifi-on",
  },
  {
    step: "03",
    title: "In your app in seconds",
    detail:
      "Open the VHSMO app and your photos land on your phone, ready to keep or share. Nothing goes through a cloud.",
    illustration: "app-connect",
  },
];

export const accessories: Accessory[] = [
  {
    id: "acc-strap",
    name: "Wrist Strap",
    description: "A woven cord that keeps VHSMO on you - not in a drawer.",
    price: 299,
    icon: "strap",
  },
  {
    id: "acc-skin",
    name: "Pocket Skin",
    description: "A grippy silicone skin. Blush, cream or charcoal.",
    price: 499,
    icon: "skin",
  },
  {
    id: "acc-battery",
    name: "Day-Two Battery",
    description: "A second charge for the nights that keep going.",
    price: 899,
    icon: "battery",
  },
  {
    id: "acc-looks",
    name: "Film-Look Pack",
    description: "Extra in-app looks, straight from the darkroom.",
    price: 0,
    icon: "looks",
    comingSoon: true,
  },
];

/* ------------------------------------------------------------------------ */
/* Product page (PDP) copy. Every claim here is backed by the specs above,   */
/* lib/shipping.ts or the legal policies - no invented numbers.             */
/* ------------------------------------------------------------------------ */

/**
 * Photos the product page wants but we don't have yet. Each renders as a
 * labelled placeholder until a file exists at `src` - drop the image in
 * /public at that path and set `ready: true`.
 */
export interface PlannedShot {
  src: string;
  alt: string;
  /** What the photographer should capture - shown on the placeholder. */
  brief: string;
  ready?: boolean;
}

/** Extra gallery frames after each finish's studio renders. */
export const galleryLifestyleShots: PlannedShot[] = [
  {
    src: "/pdp/in-hand.jpg",
    alt: "VHSMO held in one hand",
    brief: "Camera held in one hand - shows true size",
  },
  {
    src: "/pdp/in-pocket.jpg",
    alt: "VHSMO sliding into a jeans pocket",
    brief: "Half in a jeans pocket / on the lanyard",
  },
  {
    src: "/pdp/shutter-detail.jpg",
    alt: "Close-up of the VHSMO shutter and Wi-Fi buttons",
    brief: "Close-up: shutter, Wi-Fi button, viewfinder",
  },
];

/** The trust strip that runs under the hero. */
export const trustStrip = [
  "Free shipping across India",
  "Cash on delivery",
  "1-year warranty",
  "No subscription. No cloud.",
  "Photos on your phone in seconds",
];

/** "Made for…" use cases. */
export const useCases: { title: string; line: string; shot: PlannedShot }[] = [
  {
    title: "Nights out",
    line: "Direct flash, real faces, zero retakes.",
    shot: { src: "/pdp/use-nights.jpg", alt: "Friends on a night out", brief: "Night out, direct flash, 2-3 people" },
  },
  {
    title: "Trips",
    line: "3,000+ photos on the card. Phone stays in your bag.",
    shot: { src: "/pdp/use-trips.jpg", alt: "VHSMO on a road trip", brief: "Road trip / travel - camera in use" },
  },
  {
    title: "Gigs & festivals",
    line: "Small enough for the crowd, no screen to glow.",
    shot: { src: "/pdp/use-gigs.jpg", alt: "VHSMO at a concert", brief: "Concert / festival crowd" },
  },
  {
    title: "Weddings & get-togethers",
    line: "Pass it around. Everyone's photos, one roll.",
    shot: { src: "/pdp/use-weddings.jpg", alt: "VHSMO passed around at a party", brief: "Wedding / house party - camera passed around" },
  },
];

/** VHSMO vs the two things buyers actually weigh it against. */
export const comparison: {
  columns: [string, string, string];
  rows: { label: string; values: [string | boolean, string | boolean, string | boolean] }[];
} = {
  columns: ["VHSMO", "Phone camera", "Film / disposable"],
  rows: [
    { label: "2000s digicam look, no filters", values: [true, false, true] },
    { label: "No screen pulling you out of the moment", values: [true, false, true] },
    { label: "No notifications mid-moment", values: [true, false, true] },
    { label: "Cost per photo", values: ["₹0", "₹0", "₹40–₹80+"] },
    { label: "See your photos", values: ["In seconds", "Instantly", "Days later"] },
    { label: "Photos on your phone", values: ["Wireless, no internet", "Already there", "Scan required"] },
    { label: "Shots before you run out", values: ["3,000+", "Storage-bound", "24–36"] },
    { label: "Reusable & rechargeable", values: [true, true, false] },
  ],
};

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
  swatch: string;
  images: ProductImage[];
}

/** Local artwork per SKU. Order here is the order the swatches render in. */
export const variantAssets: Record<string, VariantAssets> = {
  "VHSMO-CHR": {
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

export const specifications: SpecGroup[] = [
  {
    group: "Sensor & Image",
    items: [
      { label: "Sensor", value: "61MP full-frame BSI CMOS" },
      { label: "ISO range", value: "64 – 102,400" },
      { label: "Dynamic range", value: "15 stops" },
      { label: "Colour science", value: "Aperture Warm Profile" },
    ],
  },
  {
    group: "Body & Controls",
    items: [
      { label: "Construction", value: "CNC aluminium, full-grain leather" },
      { label: "Weight", value: "498 g (body only)" },
      { label: "Controls", value: "Mechanical shutter, ISO & aperture dials" },
      { label: "Weather sealing", value: "IP53 dust & splash resistant" },
    ],
  },
  {
    group: "Performance",
    items: [
      { label: "Stabilisation", value: "8-stop 5-axis in-body" },
      { label: "Shutter", value: "1/8000s – 60s, silent electronic" },
      { label: "Viewfinder", value: "5.76M-dot OLED, 0.9× magnification" },
      { label: "Storage", value: "Dual UHS-II SD" },
    ],
  },
  {
    group: "Connectivity & Power",
    items: [
      { label: "Battery", value: "Up to 540 frames per charge" },
      { label: "Charging", value: "USB-C PD, full charge in 90 min" },
      { label: "Wireless", value: "Wi-Fi 6 + Bluetooth 5.2" },
      { label: "Ports", value: "USB-C, micro-HDMI, 3.5mm" },
    ],
  },
];

export const boxContents: { item: string; detail: string }[] = [
  { item: "Aperture Field One body", detail: "In Graphite or Sand finish" },
  { item: "USB-C charging cable", detail: "Braided, 1.5m" },
  { item: "Leather wrist strap", detail: "Full-grain, hand-stitched" },
  { item: "Lens cap & body cap", detail: "Machined aluminium" },
  { item: "Quick-start guide", detail: "Letterpress printed" },
  { item: "Lifetime membership", detail: "Aperture Field Notes community" },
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

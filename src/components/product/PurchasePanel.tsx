"use client";

import { useState } from "react";
import Image from "next/image";
import { Bell, Check, ShieldCheck, Truck } from "lucide-react";
import { productCopy } from "@/lib/products";
import { useColor } from "@/lib/color-context";
import { formatCurrency } from "@/lib/utils";
import { useOrderNow } from "@/components/product/useOrderNow";
import { Scribble } from "@/components/brand/Scribble";
import { Stars } from "@/components/reviews/Stars";
import dynamic from "next/dynamic";
import { instantTransfer } from "@/lib/landing";
import { ANDROID_STORE_URL, IOS_STORE_URL } from "@/lib/app-links";
import { DELIVERY_ETA, DISPATCH_ETA } from "@/lib/shipping";
import { TrustGrid } from "@/components/product/TrustGrid";

// Only loaded when someone opens it (it carries the country list).
const NotifyMeModal = dynamic(
  () => import("@/components/product/NotifyMeModal").then((m) => m.NotifyMeModal),
  { ssr: false },
);
import { track } from "@vercel/analytics";

/** Apple logo, for the App Store badge. */
function AppleLogo() {
  return (
    <svg aria-hidden viewBox="0 0 384 512" className="h-5 w-5 fill-current">
      <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z" />
    </svg>
  );
}

/** Google Play glyph, for the Play Store badge. */
function PlayLogo() {
  return (
    <svg aria-hidden viewBox="0 0 512 512" className="h-5 w-5">
      <path fill="#2196F3" d="M99.6 32.7 325 258.1 99.6 483.5c-9.9-5.2-16.6-15.6-16.6-27.6V60.3c0-12 6.7-22.4 16.6-27.6z" />
      <path fill="#FFC107" d="m396.7 186.6 65.9 38.1c20.5 11.8 20.5 41.5 0 53.3l-65.9 38.1-71.7-58 71.7-71.5z" />
      <path fill="#4CAF50" d="M99.6 32.7c3.8-2 8.1-3.2 12.9-3.2 5.5 0 11.1 1.5 16.3 4.5l267.9 152.6-71.7 71.5L99.6 32.7z" />
      <path fill="#F44336" d="M325 258.1 396.7 316 128.8 468.6c-5.2 3-10.8 4.5-16.3 4.5-4.8 0-9.1-1.2-12.9-3.2L325 258.1z" />
    </svg>
  );
}

/** Real approved reviews, summarised server-side. */
export type ReviewSummary = { average: number; count: number; href: string };

export function PurchasePanel({
  source = "product_page",
  specsHref,
  pdp = false,
  rating,
}: {
  /** Stars by the title - only passed when real approved reviews exist. */
  rating?: ReviewSummary;
  /** Product page extras: reviews link, delivery promise, trust grid. */
  pdp?: boolean;
  /** Analytics `source` on the panel's events. The homepage keeps the
   *  historical "product_page" value so its event series stays continuous. */
  source?: string;
  /** When set, a "See full specs" link under the highlights points here. */
  specsHref?: string;
} = {}) {
  const { color, setColor, variants, variant } = useColor();
  const { orderNow, adding } = useOrderNow(variant, source);
  const [notifyOpen, setNotifyOpen] = useState(false);
  // Stays true once opened, so the modal can animate out when closed.
  const [notifyUsed, setNotifyUsed] = useState(false);

  // Nothing active in the products table - say so rather than render a
  // buy button that can't be honoured.
  if (!variant) {
    return (
      <div className="lg:sticky lg:top-28">
        <h1 className="display mt-6 text-[clamp(2.2rem,4vw,3.25rem)] text-darkroom">
          VHSMO
        </h1>
        <p className="font-marker mt-2 text-xl text-darkroom/70">
          Orders are closed right now - check back shortly.
        </p>
      </div>
    );
  }

  const soldOut = variant.stock <= 0;
  const lowStock = !soldOut && variant.stock <= productCopy.lowStockThreshold;

  return (
    <div className="lg:sticky lg:top-28">
      {/* Running head */}
      {/* <div className="eyebrow flex items-center justify-between border-b border-darkroom/15 pb-3 text-darkroom/50">
        <span>The object</span>
        <span className="flex items-center gap-1.5">
          <span className="flex">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className="size-3.5 fill-kodak text-kodak" />
            ))}
          </span>
          4.9 · 1,248
        </span>
      </div> */}

      <h1 className="display mt-6 text-[clamp(2.2rem,4vw,3.25rem)] text-darkroom">
        {variant.name}
      </h1>
      <p className="font-marker mt-2 text-xl text-darkroom/70 sm:text-2xl">
        {variant.description || productCopy.tagline}
      </p>
      {pdp && rating && (
        <a
          href={rating.href}
          aria-label={`Rated ${rating.average} out of 5 from ${rating.count} reviews - read them`}
          className="group mt-3 inline-flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-darkroom/75"
        >
          <Stars rating={Math.round(rating.average)} starClassName="size-[1.1rem]" />
          <span className="font-bold text-darkroom">{rating.average.toFixed(1)}</span>
          <span className="underline decoration-darkroom/25 underline-offset-4 group-hover:text-bluehour">
            {rating.count} {rating.count === 1 ? "review" : "reviews"} · real unboxings &amp; photos
          </span>
        </a>
      )}
      {pdp && !rating && (
        <a
          href="#reviews"
          className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-darkroom/75 underline decoration-darkroom/25 underline-offset-4 hover:text-bluehour"
        >
          <span className="flex -space-x-1.5" aria-hidden>
            {["bg-[#f4b6c2]", "bg-[#c02b25]", "bg-darkroom"].map((c) => (
              <span key={c} className={`size-4 rounded-full ring-2 ring-halide ${c}`} />
            ))}
          </span>
          See real unboxings &amp; photos from buyers
        </a>
      )}

      {/* Price */}
      <div className="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="relative inline-block">
          <span className="display text-4xl text-darkroom">
            {formatCurrency(variant.price)}
          </span>
          <Scribble className="absolute -bottom-2 left-0 h-2.5 w-full" />
        </span>
        {variant.mrp > variant.price && (
          <span className="text-lg text-darkroom/45 line-through">
            {formatCurrency(variant.mrp)}
          </span>
        )}
        {variant.mrp > variant.price && (
          <span className="font-marker -rotate-2 bg-kodak px-2 py-0.5 text-sm text-darkroom">
            {formatCurrency(variant.mrp - variant.price)} off
          </span>
        )}
      </div>

      {/* Free shipping / returns - the product page shows the fuller trust grid instead */}
      <div className={pdp ? "hidden" : undefined}>
      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-darkroom/70">
        <span className="flex items-center gap-2">
          <Truck className="size-4" /> Free shipping
        </span>
        <span className="flex items-center gap-2">
          <ShieldCheck className="size-4" /> 12-month defect warranty
        </span>
      </div>

      </div>

      {/* What it is */}
      <ul className="mt-6 space-y-2.5">
        {productCopy.highlights.map((h) => (
          <li key={h} className="flex items-start gap-2.5 text-[0.95rem] text-darkroom/85">
            <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-bluehour">
              <Check className="size-3 text-overexpose" strokeWidth={3} />
            </span>
            {h}
          </li>
        ))}
      </ul>
      {specsHref && (
        <a
          href={specsHref}
          className="mt-4 inline-block text-sm font-semibold text-bluehour underline underline-offset-4 hover:text-darkroom"
        >
          See full specs ↓
        </a>
      )}

      <div className="my-6 h-px bg-darkroom/15" />

      {/* Color */}
      <div>
        <p className="text-sm font-semibold text-darkroom">
          Finish:{" "}
          <span className="font-normal text-darkroom/60">{variant.color}</span>
        </p>
        <div className="mt-3 flex flex-wrap gap-3">
          {variants.map((c) => {
            const isActive = color === c.id;
            const cSoldOut = c.stock <= 0;
            return (
              <button
                key={c.id}
                onClick={() => setColor(c.id)}
                aria-pressed={isActive}
                aria-label={cSoldOut ? `${c.color} - out of stock` : c.color}
                title={cSoldOut ? `${c.color} - out of stock` : c.color}
                className={`relative flex size-11 items-center justify-center rounded-full border-2 p-1 transition-all duration-200 ${
                  isActive
                    ? "border-darkroom scale-105"
                    : "border-transparent hover:border-darkroom/25"
                } ${cSoldOut ? "opacity-50" : ""}`}
              >
                <span
                  className="size-full rounded-full ring-1 ring-inset ring-darkroom/10"
                  style={{ background: c.swatch }}
                />
                {/* Sold-out finishes stay pickable - the panel explains why */}
                {cSoldOut && (
                  <span className="pointer-events-none absolute h-px w-8 rotate-45 bg-darkroom/70" />
                )}
              </button>
            );
          })}
        </div>

        {/* Stock status - backed by the Supabase product row. */}
        <div className="mt-4 flex items-center gap-2 text-sm">
          {soldOut ? (
            <>
              <span className="size-2.5 shrink-0 rounded-full bg-darkroom/40" />
              <span className="font-semibold text-darkroom/60">
                {variant.color} is sold out — pick another finish.
              </span>
            </>
          ) : lowStock ? (
            <>
              <span className="relative flex size-2.5 shrink-0">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-amber-500/70" />
                <span className="relative inline-flex size-2.5 rounded-full bg-amber-500" />
              </span>
              <span className="font-semibold text-amber-700">
                Selling fast - only {variant.stock}{" "}
                {variant.stock === 1 ? "unit" : "units"} left in{" "}
                {variant.color}.
              </span>
            </>
          ) : (
            <>
              <span className="size-2.5 shrink-0 rounded-full bg-green-600" />
              <span className="font-medium text-darkroom/70">
                In stock — ready to ship.
              </span>
            </>
          )}
        </div>
      </div>

      {pdp && !soldOut && (
        <p className="mt-5 flex items-start gap-2.5 rounded-xl bg-bluehour/[0.08] px-4 py-3 text-sm leading-snug text-darkroom/80">
          <Truck className="mt-0.5 size-4 shrink-0 text-bluehour" />
          <span>
            <span className="font-semibold text-darkroom">Order today</span> - ships in{" "}
            {DISPATCH_ETA}, delivered in {DELIVERY_ETA}. Free across India.
          </span>
        </p>
      )}

      {/* Actions */}
      <div className={pdp ? "mt-5" : "mt-7"}>
        {soldOut ? (
          <div className="flex flex-col gap-3">
            <button
              disabled
              data-order-now
              className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-full bg-darkroom/15 px-8 py-4 text-base font-bold tracking-tight text-darkroom/50"
            >
              Sold out
            </button>
            <button
              onClick={() => {
                track("notify_me_clicked", { source });
                setNotifyUsed(true);
                setNotifyOpen(true);
              }}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-darkroom px-8 py-4 text-base font-bold tracking-tight text-overexpose transition-all duration-300 ease-[var(--ease-out-expo)] hover:shadow-[0_0_0_5px_rgba(31,26,24,0.18)] active:scale-[0.98]"
            >
              <Bell className="size-5" />
              Notify me
            </button>
          </div>
        ) : (
          <button
            data-order-now
            onClick={(e) => void orderNow(e.currentTarget)}
            disabled={adding}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-kodak px-8 py-4 text-base font-bold tracking-tight text-darkroom transition-all duration-300 ease-[var(--ease-out-expo)] hover:shadow-[0_0_0_5px_rgba(253,241,0,0.25)] active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-darkroom/15 disabled:text-darkroom/50 disabled:shadow-none"
          >
            {adding ? "Adding…" : "Order Now"}
          </button>
        )}
      </div>

      {pdp && <TrustGrid />}

      {/* Restock signup - only meaningful for the sold-out finish */}
      {notifyUsed && (
        <NotifyMeModal
          variant={variant}
          open={notifyOpen}
          onClose={() => setNotifyOpen(false)}
        />
      )}

      {/* The app, in one breath - pairs with the camera instead of its own section */}
      <div className="mt-8 rounded-2xl bg-darkroom/[0.06] p-5">
        <div className="flex items-start gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[22%] bg-darkroom-deep p-1.5 shadow-[0.15rem_0.3rem_0.6rem_rgba(31,26,24,0.35)]">
            <Image
              src="/yellowLogoIconBrown.png"
              alt="VHSMO app icon"
              width={48}
              height={48}
              className="h-full w-full"
            />
          </span>
          <div>
            <h3 className="font-bold text-darkroom">{instantTransfer.app.name}</h3>
            <p className="mt-0.5 text-sm leading-snug text-darkroom/75">
              {instantTransfer.app.description}
            </p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <a
            href={IOS_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Download VHSMO on the App Store"
            className="flex items-center gap-2 rounded-lg bg-darkroom-deep px-3 py-3 text-overexpose transition-transform hover:scale-[1.03]"
          >
            <AppleLogo />
            <span className="leading-tight">
              <span className="block text-sm font-semibold">App Store</span>
            </span>
          </a>
          <a
            href={ANDROID_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Get VHSMO on Google Play"
            className="flex items-center gap-2 rounded-lg bg-darkroom-deep px-3 py-3 text-overexpose transition-transform hover:scale-[1.03]"
          >
            <PlayLogo />
            <span className="leading-tight">
              <span className="block text-sm font-semibold">Google Play</span>
            </span>
          </a>
        </div>
      </div>
    </div>
  );
}

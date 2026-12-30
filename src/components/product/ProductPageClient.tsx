"use client";

import { BuyHero, type ReviewSummary } from "@/components/pdp/BuyHero";
import { Compare } from "@/components/pdp/Compare";
import { InTheBox } from "@/components/pdp/InTheBox";
import { Specs } from "@/components/pdp/Specs";
import { JustShoot } from "@/components/pdp/JustShoot";
import { LastCall } from "@/components/pdp/LastCall";
import { Looks } from "@/components/pdp/Looks";
import { MarkedUp } from "@/components/pdp/MarkedUp";
import { Moments } from "@/components/pdp/Moments";
import { Questions } from "@/components/pdp/Questions";
import { ShutterToPhone } from "@/components/pdp/ShutterToPhone";
import { Verdict } from "@/components/pdp/Verdict";
import { StickyBuyBar } from "@/components/product/StickyBuyBar";
import { ColorProvider } from "@/lib/color-context";
import { productHref } from "@/lib/products";
import type { WallReview } from "@/lib/review-wall";

/** Analytics source for everything bought from this page. */
const SOURCE = "pdp";

/**
 * The client half of /products/[slug]: one ColorProvider around the whole
 * page, so the swatches, gallery, box photo and sticky bar all follow the
 * same finish. Picking a swatch rewrites the URL to that finish's page in
 * place - shareable, refresh-safe, and no server round trip.
 */
export function ProductPageClient({
  initialId,
  reviews,
  rating,
}: {
  /** Average and count of real approved reviews, for the stars by the title. */
  rating?: ReviewSummary;
  initialId?: string;
  /** Approved reviews, newest first. */
  reviews: WallReview[];
}) {
  return (
    <ColorProvider
      initialId={initialId}
      onChange={(v) => {
        window.history.replaceState(null, "", productHref(v));
        // Keep the tab title in step with the URL (matches generateMetadata)
        document.title = `VHSMO Camera — ${v.color} · VHSMO`;
      }}
    >
      <BuyHero source={SOURCE} rating={rating} />

      {/* Order of persuasion: proof it's good, what it is, that it
          works alone, how to share later, its filters,
          what buyers say, why not a digicam, what arrives,
          last doubts, the ask */}
      <Moments />
      <MarkedUp />
      <JustShoot />
      <ShutterToPhone />
      <Looks />
      <Verdict reviews={reviews} rating={rating} />
      <Compare />
      <InTheBox />
      <Specs />
      <Questions />
      <LastCall source={SOURCE} />

      <StickyBuyBar source={SOURCE} />
    </ColorProvider>
  );
}

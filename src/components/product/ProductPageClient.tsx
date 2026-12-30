"use client";

import type { ReactNode } from "react";
import { Reviews } from "@/components/landing/Reviews";
import { BuyHero, type ReviewSummary } from "@/components/pdp/BuyHero";
import { Compare } from "@/components/pdp/Compare";
import { InTheBox } from "@/components/pdp/InTheBox";
import { JustShoot } from "@/components/pdp/JustShoot";
import { LastCall } from "@/components/pdp/LastCall";
import { MarkedUp } from "@/components/pdp/MarkedUp";
import { Moments } from "@/components/pdp/Moments";
import { Questions } from "@/components/pdp/Questions";
import { ShutterToPhone } from "@/components/pdp/ShutterToPhone";
import { StickyBuyBar } from "@/components/product/StickyBuyBar";
import { ColorProvider } from "@/lib/color-context";
import { productHref } from "@/lib/products";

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
  reviewWall,
  rating,
}: {
  /** Average and count of real approved reviews, for the stars by the title. */
  rating?: ReviewSummary;
  initialId?: string;
  /** The server-rendered review wall, when it's switched on. */
  reviewWall?: ReactNode;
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
          works alone, how to share later, what buyers say, why not the alternatives, what arrives,
          last doubts, the ask */}
      <Moments />
      <MarkedUp />
      <JustShoot />
      <ShutterToPhone />
      <Reviews />
      {reviewWall}
      <Compare />
      <InTheBox />
      <Questions />
      <LastCall source={SOURCE} />

      <StickyBuyBar source={SOURCE} />
    </ColorProvider>
  );
}

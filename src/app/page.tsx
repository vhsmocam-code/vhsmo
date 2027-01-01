import { SoulHero } from "@/components/landing/SoulHero";
import { Story } from "@/components/landing/Story";
import { Showcase } from "@/components/landing/Showcase";
import { InstantTransfer } from "@/components/landing/InstantTransfer";
import { ShotOn } from "@/components/landing/ShotOn";
import { LandingFaq } from "@/components/landing/Faq";
import { FinalCta } from "@/components/landing/FinalCta";
import { Gallery } from "@/components/product/Gallery";
import { ColorProvider } from "@/lib/color-context";
import { StickyBuyBar } from "@/components/product/StickyBuyBar";
import { PurchasePanel } from "@/components/product/PurchasePanel";
import { ProductAccordion } from "@/components/product/ProductAccordion";
import AnalyticsTracker from "@/components/layout/AnalyticsTracker";
import { OfferPopup } from "@/components/promo/OfferPopup";
import { getProducts } from "@/lib/get-products";
import { productCopy } from "@/lib/products";
import { averageOf } from "@/lib/pdp";
import { SITE_URL } from "@/lib/site";
import { SHOP_HREF } from "@/lib/landing";
import { ReviewWall } from "@/components/reviews/ReviewWall";
import { reviewWallData, SHOW_DUMMY_REVIEWS, SHOW_REVIEW_WALL } from "@/lib/review-wall";
import { getApprovedReviews } from "@/lib/approved-reviews";

/** Re-read approved reviews at most every 5 minutes. */
export const revalidate = 300;



export default async function HomePage() {
  // Live price and stock for the search snippet; each finish's own page
  // carries a per-finish Product schema of its own.
  const products = await getProducts();
  const lead = products.find((p) => p.stock > 0) ?? products[0];
  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: "VHSMO Pocket Camera",
    description:
      "VHSMO is a screen-free pocket retro camera built to keep you in the moment. No screen. No filters. Just real authentic memories -transferred wirelessly to your phone in seconds, completely offline.",
    brand: { "@type": "Brand", name: "VHSMO" },
    ...(lead && {
      offers: {
        "@type": "Offer",
        availability: products.some((p) => p.stock > 0)
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
        url: `${SITE_URL}${SHOP_HREF}`,
        priceCurrency: productCopy.currency,
        price: String(lead.price),
      },
    }),
  };

  // The wall is hidden in production until NEXT_PUBLIC_SHOW_REVIEW_WALL=1 (see
  // lib/review-wall.ts). When it shows, real approved reviews win; with none,
  // dev / preview deploys fall back to dummy cards and production shows nothing.
  const reviews = await getApprovedReviews();
  const approved = SHOW_REVIEW_WALL ? reviews : [];
  const wall = approved.length ? approved : SHOW_DUMMY_REVIEWS ? reviewWallData : null;

  // The same real score the product page shows, linking to the reviews there.
  const rating = reviews.length
    ? { average: averageOf(reviews.map((r) => r.rating)), count: reviews.length, href: `${SHOP_HREF}#reviews` }
    : undefined;

  return (
    // One finish for the whole page: the hero, the shop section and the bar.
    <ColorProvider>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <AnalyticsTracker />
      <SoulHero rating={rating} />
      <Story />
      {/* <Showcase /> */}
      {/* <InstantTransfer /> */}
      <ShotOn />

      {/* Reserve - the object itself (photos or the 3D model, same stage) +
          price, then the feature strip */}
      <div id="reserve" className="paper scroll-mt-20">
        <section className="shell section">
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
            <div>
              {/* Wrapper bounds the gallery's sticky box so it can't slide
                  over the accordion sharing its column */}
              <div className="relative">
                <Gallery />
              </div>
              {/* The fine print fills the column's dead space on laptops */}
              <div className="mt-14 hidden lg:block">
                <ProductAccordion />
              </div>
            </div>
            <PurchasePanel />
          </div>

          {/* On smaller screens the fine print stays below everything */}
          <div className="mt-16 lg:hidden">
            <ProductAccordion />
          </div>
        </section>
      </div>
      {/* Review wall: approved rows from Supabase (see lib/approved-reviews.ts). */}
      {wall && <ReviewWall reviews={wall} isDummy={!approved.length} />}

      <LandingFaq />
      <FinalCta />

      {/* Promo popup + side tab — landing page only */}
      <OfferPopup />
      <StickyBuyBar source="home_bar" />
    </ColorProvider>
  );
}

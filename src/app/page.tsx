import { Hero } from "@/components/landing/Hero";
import { Story } from "@/components/landing/Story";
import { Showcase } from "@/components/landing/Showcase";
import { InstantTransfer } from "@/components/landing/InstantTransfer";
import { ShotOn } from "@/components/landing/ShotOn";
import { Reviews } from "@/components/landing/Reviews";
import { LandingFaq } from "@/components/landing/Faq";
import { FinalCta } from "@/components/landing/FinalCta";
import { Gallery } from "@/components/product/Gallery";
import { ColorProvider } from "@/lib/color-context";
import { PurchasePanel } from "@/components/product/PurchasePanel";
import { ProductFeatures } from "@/components/product/ProductFeatures";
import { ProductAccordion } from "@/components/product/ProductAccordion";
import AnalyticsTracker from "@/components/layout/AnalyticsTracker";
import { CouponPopup } from "@/components/promo/CouponPopup";
import { ReviewWall } from "@/components/reviews/ReviewWall";
import { reviewWallData, SHOW_DUMMY_REVIEWS, SHOW_REVIEW_WALL } from "@/lib/review-wall";
import { getApprovedReviews } from "@/lib/approved-reviews";

/** Re-read approved reviews at most every 5 minutes. */
export const revalidate = 300;



export default async function HomePage() {
  // The wall is hidden in production until NEXT_PUBLIC_SHOW_REVIEW_WALL=1 (see
  // lib/review-wall.ts). When it shows, real approved reviews win; with none,
  // dev / preview deploys fall back to dummy cards and production shows nothing.
  const approved = SHOW_REVIEW_WALL ? await getApprovedReviews() : [];
  const wall = approved.length ? approved : SHOW_DUMMY_REVIEWS ? reviewWallData : null;

  return (
    <>
      <AnalyticsTracker />
      <Hero />
      <Story />
      {/* <Showcase /> */}
      {/* <InstantTransfer /> */}
      <ShotOn />

      {/* Reserve - the object itself (photos or the 3D model, same stage) +
          price, then the feature strip */}
      <div id="reserve" className="paper scroll-mt-20">
        <section className="shell section">
          {/* The swatches live in the panel but drive the gallery's photos,
              so both columns read the finish from one provider */}
          <ColorProvider>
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
          </ColorProvider>

          {/* On smaller screens the fine print stays below everything */}
          <div className="mt-16 lg:hidden">
            <ProductAccordion />
          </div>
        </section>
        <ProductFeatures />
      </div>
      <Reviews />

      {/* Review wall: approved rows from Supabase (see lib/approved-reviews.ts). */}
      {wall && <ReviewWall reviews={wall} isDummy={!approved.length} />}

      <LandingFaq />
      <FinalCta />

      {/* Promo popup + side tab — landing page only */}
      <CouponPopup />
    </>
  );
}

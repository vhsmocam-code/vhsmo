"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Stars } from "@/components/reviews/Stars";
import { COD_FEE_DISPLAY } from "@/lib/cod/fee";
import { useColor } from "@/lib/color-context";
import { stageFor } from "@/lib/pdp";
import { productCopy } from "@/lib/products";
import { DELIVERY_ETA, DELIVERY_NOTE, DISPATCH_ETA, estimateDeliveryWindow, formatDeliveryDate } from "@/lib/shipping";
import { cn, formatCurrency } from "@/lib/utils";
import { Backdrop } from "./Backdrop";
import { FinishPicker } from "./FinishPicker";
import { OrderButton } from "./OrderButton";
import { PaymentRow } from "./PaymentRow";
import { Row } from "./Row";
import { Stage } from "./Stage";

/** Real approved reviews, summarised on the server. */
export type ReviewSummary = { average: number; count: number; href: string };

/** Price, the regular price and the saving. */
export function Price({ className, onDark = false }: { className?: string; onDark?: boolean }) {
  const { variant } = useColor();
  if (!variant) return null;
  const off = variant.mrp - variant.price;
  return (
    <p className={cn("flex flex-wrap items-baseline gap-x-2 min-[360px]:gap-x-3", className)}>
      <span className="display text-[1.75rem] min-[360px]:text-[2.25rem] lg:text-5xl">{formatCurrency(variant.price)}</span>
      {off > 0 && (
        <>
          <s className={cn("text-lg", !onDark && "text-darkroom/65")}>
            <span className="sr-only">Regular price </span>
            {formatCurrency(variant.mrp)}
          </s>
          <span className="font-marker -translate-y-0.5 -rotate-2 bg-kodak px-2 py-0.5 text-base leading-tight text-darkroom">{formatCurrency(off)} off</span>
        </>
      )}
    </p>
  );
}

function Stock() {
  const { variant } = useColor();
  if (!variant) return null;
  const { stock } = variant;
  const [dot, text] =
    stock <= 0
      ? ["bg-darkroom/45", "Sold out"]
      : stock <= productCopy.lowStockThreshold
        ? ["bg-[#d9480f]", `Only ${stock} left`]
        : ["bg-[#1a8f3c]", "In stock"];
  return (
    <span className="flex items-center gap-1.5 font-semibold">
      <span aria-hidden className={cn("size-2.5 rounded-full", dot)} />
      {text}
    </span>
  );
}

/** Dates need today's date, so they fill in after load; the page itself is prebuilt. */
function DeliveryDates() {
  const [when, setWhen] = useState<string>();
  useEffect(() => {
    const { from, to } = estimateDeliveryWindow(Date.now());
    setWhen(`${formatDeliveryDate(from)} to ${formatDeliveryDate(to)}`);
  }, []);
  return (
    <p className="text-[1.0625rem] leading-snug">
      Order today, get it <strong>{when ?? `in ${DELIVERY_ETA}`}</strong>.
    </p>
  );
}

/**
 * The first screen: the camera on a backdrop in its own colour, and
 * everything needed to buy it. On phones the two share one screen; on
 * laptops the details sit on a print beside the camera.
 */
export function BuyHero({ source, rating }: { source: string; rating?: ReviewSummary }) {
  const { variant } = useColor();
  const stage = stageFor(variant);

  return (
    <section aria-label="Buy VHSMO" className="relative bg-overexpose text-darkroom">
      <div className="absolute inset-x-0 top-0 bottom-0 hidden lg:block">
        <Backdrop stage={stage} />
      </div>
      <div className="relative mx-auto grid max-w-[90rem] grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_27rem] lg:gap-4 lg:pr-[clamp(1.375rem,4vw,5rem)]">
        <div className="relative">
          <div className="absolute inset-0 lg:hidden">
            <Backdrop stage={stage} />
          </div>
          <div className="lg:sticky lg:top-0">
            <Stage />
          </div>
        </div>

        <div className="relative lg:pb-14 lg:pt-24">
          <div className="bg-overexpose px-[clamp(1.375rem,4vw,5rem)] pb-10 pt-4 lg:p-7 lg:shadow-[0.35rem_0.7rem_1.4rem_rgba(31,26,24,0.28)]">
            {variant ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                  <h1 className="display text-[1.75rem] leading-none lg:text-[2.5rem]">{variant.name}</h1>
                  {rating && (
                    <a
                      href={rating.href}
                      aria-label={`Rated ${rating.average} out of 5 from ${rating.count} reviews. Read them`}
                      className="flex min-h-6 items-center gap-1.5 text-sm font-semibold underline decoration-darkroom/30 underline-offset-4 hover:decoration-darkroom"
                    >
                      <Stars rating={1} starClassName="size-4 [&:not(:first-child)]:hidden" />
                      {rating.average.toFixed(1)} ({rating.count} {rating.count === 1 ? "review" : "reviews"})
                    </a>
                  )}
                </div>
                <p className="mt-1.5 text-[0.9375rem] leading-snug text-darkroom/80 lg:text-[1.0625rem]">{variant.description || productCopy.tagline}</p>
                <Price className="mt-2 lg:mt-5" />

                <p className="mt-2.5 flex items-center justify-between gap-4 text-sm lg:mt-6">
                  <span className="font-semibold">Pick your finish</span>
                  <Stock />
                </p>
                <div className="mt-1.5">
                  <FinishPicker />
                </div>

                <OrderButton source={source} className="mt-3 lg:mt-5" />
                <p className="mt-3 text-center text-sm font-medium text-darkroom/80">Free shipping · COD · 1-year warranty</p>

                <div className="mt-8 flex flex-col gap-4 lg:mt-6">
                  {variant.stock > 0 && <DeliveryDates />}
                  <PaymentRow />
                </div>
                <div className="mt-5 border-b border-darkroom/20">
                  <Row title="Shipping">
                    Free across India. Ships within {DISPATCH_ETA}, delivered in {DELIVERY_NOTE}. We email you the tracking link.
                    {"\n"}
                    <Link href="/legal/shipping" className="inline-block py-1 font-semibold text-darkroom underline underline-offset-4">Shipping policy</Link>
                  </Row>
                  <Row title="Cash on delivery">
                    Choose it at checkout and confirm with a code sent to your email. It adds ₹{COD_FEE_DISPLAY}. Paying online has no extra fee.
                  </Row>
                  <Row title="Warranty and returns">
                    One year, covering manufacturing defects and hardware faults. If it arrives damaged or faulty, we repair or replace it for free. We don&apos;t take change-of-mind returns.
                    {"\n"}
                    <Link href="/legal/refund" className="inline-block py-1 font-semibold text-darkroom underline underline-offset-4">Refund policy</Link>
                  </Row>
                </div>
              </>
            ) : (
              <>
                <h1 className="display text-[2.25rem]">VHSMO</h1>
                <p className="mt-3 text-lg">Orders are closed right now. Check back shortly.</p>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

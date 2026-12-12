"use client";

import Image from "next/image";
import { track } from "@vercel/analytics";
import { useColor } from "@/lib/color-context";
import { formatCurrency } from "@/lib/utils";
import { useOrderNow } from "@/components/product/useOrderNow";
import { Reveal } from "@/components/brand/Reveal";
import { Scribble } from "@/components/brand/Scribble";
import { COD_FEE_DISPLAY } from "@/lib/cod/fee";

/**
 * The closing ask, after the FAQ has answered the last objection: the
 * finish they picked, the price, one button, and the three promises.
 */
export function FinalBuy({ source }: { source: string }) {
  const { variant, variants, color, setColor } = useColor();
  const { orderNow, adding } = useOrderNow(variant, source);
  if (!variant) return null;
  const soldOut = variant.stock <= 0;
  const image = variant.images[0]!;

  return (
    <section aria-label="Order VHSMO" className="section relative overflow-hidden bg-darkroom text-halide">
      <div className="shell grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <Reveal>
          <div className="relative mx-auto aspect-[4/3] w-full max-w-xl -rotate-2 bg-overexpose p-3 pb-6 shadow-[0.4rem_0.8rem_1.6rem_rgba(0,0,0,0.45)]">
            <div className="relative size-full">
              <Image src={image.src} alt={image.alt} fill sizes="(max-width: 1024px) 100vw, 40vw" className="object-contain" />
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <p className="eyebrow text-halide/55">Still thinking?</p>
          <h2 className="display mt-4 text-[clamp(2.2rem,4.5vw,4rem)] leading-[0.95] text-overexpose">
            Stop filming the night.{" "}
            <span className="relative inline-block text-kodak">
              Be in it.
              <Scribble className="absolute -bottom-1 left-0 h-2.5 w-full" />
            </span>
          </h2>

          <div className="mt-8 flex flex-wrap gap-3" role="group" aria-label="Finish">
            {variants.map((v) => (
              <button
                key={v.id}
                onClick={() => setColor(v.id)}
                aria-pressed={color === v.id}
                className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition ${
                  color === v.id ? "border-kodak text-overexpose" : "border-halide/20 text-halide/70 hover:border-halide/50"
                } ${v.stock <= 0 ? "opacity-50" : ""}`}
              >
                <span className="size-3.5 rounded-full ring-1 ring-halide/30" style={{ background: v.swatch }} />
                {v.color}
              </button>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-baseline gap-x-3">
            <span className="display text-4xl text-overexpose">{formatCurrency(variant.price)}</span>
            {variant.mrp > variant.price && (
              <>
                <span className="text-lg text-halide/45 line-through">{formatCurrency(variant.mrp)}</span>
                <span className="font-marker -rotate-2 bg-kodak px-2 py-0.5 text-sm text-darkroom">
                  {formatCurrency(variant.mrp - variant.price)} off
                </span>
              </>
            )}
          </div>

          {soldOut ? (
            <button
              data-order-now
              onClick={() =>
                document.querySelector("[data-order-now]")?.scrollIntoView({ behavior: "smooth", block: "center" })
              }
              className="mt-6 w-full rounded-full bg-overexpose px-8 py-4 text-base font-bold text-darkroom sm:w-auto"
            >
              {variant.color} is sold out - pick another finish
            </button>
          ) : (
            <button
              data-order-now
              onClick={(e) => {
                track("pdp_final_cta_clicked", { finish: variant.color });
                void orderNow(e.currentTarget);
              }}
              disabled={adding}
              className="mt-6 w-full rounded-full bg-kodak px-12 py-4 text-base font-bold tracking-tight text-darkroom transition-all duration-300 hover:shadow-[0_0_0_5px_rgba(253,241,0,0.25)] active:scale-[0.98] disabled:bg-halide/20 disabled:text-halide/50 sm:w-auto"
            >
              {adding ? "Adding…" : `Order Now - ${formatCurrency(variant.price)}`}
            </button>
          )}

          <p className="mt-5 text-sm text-halide/65">
            Free shipping across India · Cash on delivery (₹{COD_FEE_DISPLAY} fee) · 1-year warranty
          </p>
        </Reveal>
      </div>
    </section>
  );
}

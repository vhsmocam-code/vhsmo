"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { useColor } from "@/lib/color-context";
import { DEFAULT_PRODUCT_IMAGE, galleryLifestyleShots } from "@/lib/products";
import { ImagePlaceholder } from "@/components/product/ImagePlaceholder";
import { Camera, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * The product gallery: photo thumbs in the rail, the selected shot on the
 * stage, like a print in the darkroom.
 */
export function Gallery({ lifestyle = false }: { lifestyle?: boolean } = {}) {
  const { color, variant } = useColor();
  // The photos are local artwork; only which set to show comes from the row.
  const images = variant?.images ?? [DEFAULT_PRODUCT_IMAGE];
  // The product page adds in-hand / in-pocket frames after the studio
  // renders; until they're shot they show as labelled placeholders.
  const extras = lifestyle ? galleryLifestyleShots : [];
  const total = images.length + extras.length;
  const [active, setActive] = useState(0);

  // Picking a new finish shows that body from the front again.
  useEffect(() => {
    setActive(0);
  }, [color]);

  const reduceMotion = useReducedMotion();

  return (
    <div className="flex flex-col gap-4 lg:sticky lg:top-28">
      <div className="flex flex-col gap-4 lg:flex-row">
        {/* Thumbnails */}
        <div className="order-2 -mx-1.5 flex gap-3 overflow-x-auto px-1.5 py-1.5 lg:order-1 lg:mx-0 lg:flex-col lg:overflow-visible lg:p-0">
          {images.map((image, i) => (
            <button
              key={image.src}
              onClick={() => setActive(i)}
              aria-label={`View image ${i + 1}`}
              aria-current={i === active}
              className={cn(
                "relative size-16 shrink-0 overflow-hidden rounded-lg bg-overexpose p-1 transition-all lg:size-[72px]",
                i === active
                  ? "ring-2 ring-kodak ring-offset-2 ring-offset-halide"
                  : "opacity-70 hover:opacity-100",
              )}
            >
              <Image
                src={image.src}
                alt=""
                fill
                sizes="72px"
                className="object-contain"
              />
            </button>
          ))}
          {extras.map((shot, j) => {
            const i = images.length + j;
            return (
              <button
                key={shot.src}
                onClick={() => setActive(i)}
                aria-label={`View image ${i + 1}: ${shot.alt}`}
                aria-current={i === active}
                className={cn(
                  "relative size-16 shrink-0 overflow-hidden rounded-lg bg-overexpose p-1 transition-all lg:size-[72px]",
                  i === active
                    ? "ring-2 ring-kodak ring-offset-2 ring-offset-halide"
                    : "opacity-70 hover:opacity-100",
                )}
              >
                {shot.ready ? (
                  <Image src={shot.src} alt="" fill sizes="72px" className="object-cover" />
                ) : (
                  <span className="flex size-full items-center justify-center rounded border border-dashed border-darkroom/25 text-darkroom/40">
                    <Camera className="size-5" strokeWidth={1.5} />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* The stage - a print in the darkroom */}
        <div className="relative order-1 flex-1 lg:order-2">
          <div
            className={cn(
              // Same plate as the pinned prints in the story spread: white
              // border with a deeper lip along the bottom, one soft shadow.
              "relative overflow-hidden bg-overexpose p-2.5 pb-4 shadow-[0.25rem_0.5rem_1.1rem_rgba(31,26,24,0.22)] sm:p-3 sm:pb-5",
            )}
          >
            {/* The aspect lives on the window, not the plate, so the border
                can be uneven without squashing the 4:3 renders */}
            <div className="relative aspect-[4/3] w-full touch-pan-y overflow-hidden">
              {images.map((image, i) => (
                <Image
                  key={image.src}
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className={cn(
                    // The renders are 4:3 studio shots on white - cropping
                    // them to the square stage clipped the body, so fit the
                    // whole frame instead - the white letterbox is the same
                    // white as the plate, so the bands don't read as bands
                    "object-contain",
                    // Swapping angles cross-dissolves, the incoming shot
                    // easing down from a hair oversized - enough to feel
                    // like a change, not enough to notice as an effect
                    reduceMotion
                      ? "transition-opacity duration-200"
                      : // Tailwind v4 scales via the standalone `scale`
                        // property, so `transform` here would never animate
                        "transition-[opacity,scale] duration-500 ease-[var(--ease-out-expo)]",
                    i === active
                      ? "scale-100 opacity-100"
                      : "scale-[1.04] opacity-0",
                  )}
                />
              ))}
              {extras.map((shot, j) => (
                <div
                  key={shot.src}
                  aria-hidden={images.length + j !== active}
                  className={cn(
                    "absolute inset-0 transition-opacity duration-300",
                    images.length + j === active ? "opacity-100" : "pointer-events-none opacity-0",
                  )}
                >
                  <ImagePlaceholder shot={shot} className="size-full" />
                </div>
              ))}

              {/* Step through every frame without hunting for thumbs */}
              {lifestyle && total > 1 && (
                <>
                  <button
                    onClick={() => setActive((a) => (a - 1 + total) % total)}
                    aria-label="Previous image"
                    className="absolute left-2 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-overexpose/85 text-darkroom shadow-sm transition hover:bg-kodak"
                  >
                    <ChevronLeft className="size-5" />
                  </button>
                  <button
                    onClick={() => setActive((a) => (a + 1) % total)}
                    aria-label="Next image"
                    className="absolute right-2 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-overexpose/85 text-darkroom shadow-sm transition hover:bg-kodak"
                  >
                    <ChevronRight className="size-5" />
                  </button>
                  <span className="eyebrow absolute bottom-2 right-3 rounded-full bg-darkroom/70 px-2 py-0.5 text-[0.65rem] text-overexpose">
                    {active + 1} / {total}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

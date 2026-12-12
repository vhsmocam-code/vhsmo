"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";
import * as Dialog from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Sticker } from "@/components/brand/Sticker";
import { RESERVE_HREF } from "@/lib/landing";
import { isLongQuote } from "@/lib/review-wall";
import { cn } from "@/lib/utils";
import type { MediaItem } from "./media";
import { Stars } from "./Stars";

const DESKTOP_QUERY = "(min-width: 1024px)";

function subscribeDesktop(cb: () => void) {
  const mq = window.matchMedia(DESKTOP_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

/** True from Tailwind's `lg` up. The dialog only mounts after a click, so the
 *  server snapshot is never what the user sees. */
export function useIsDesktop() {
  return useSyncExternalStore(
    subscribeDesktop,
    () => window.matchMedia(DESKTOP_QUERY).matches,
    () => false,
  );
}

/** How many items either side of the open one a phone fetches ahead. */
const PRELOAD_AHEAD = 4;

const arrowBtn =
  "absolute top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-darkroom-deep/70 text-overexpose backdrop-blur-sm transition-colors hover:bg-kodak hover:text-darkroom";

/**
 * Viewer for review media. Phones: full-screen, media on top, review below,
 * arrows step through every photo and clip on the wall. Desktop: a compact
 * centred card - the photo at (at most) its natural size, a thumbnail strip
 * for that review's other photos, and the review text beside it - so small
 * phone photos are never blown up to fill the screen.
 */
export function MediaLightbox({
  items,
  index,
  onIndexChange,
  onClose,
}: {
  items: MediaItem[];
  index: number | null;
  onIndexChange: (i: number) => void;
  onClose: () => void;
}) {
  const isDesktop = useIsDesktop();
  const open = index !== null && items[index] !== undefined;
  const item = open ? items[index] : undefined;

  // Phones: step through the whole wall.
  const go = (dir: 1 | -1) => {
    if (index === null) return;
    onIndexChange((index + dir + items.length) % items.length);
  };

  // Desktop: step through the photos of the review that is open.
  const reviewMedia = item?.review.media ?? [];
  const goToMedia = (n: number) => {
    if (!item) return;
    const target = items.findIndex((i) => i.review.id === item.review.id && i.mediaIndex === n);
    if (target >= 0) onIndexChange(target);
  };
  const stepMedia = (dir: 1 | -1) => {
    if (!item || reviewMedia.length < 2) return;
    goToMedia((item.mediaIndex + dir + reviewMedia.length) % reviewMedia.length);
  };
  const step = (dir: 1 | -1) => (isDesktop ? stepMedia(dir) : go(dir));

  const media = item?.media;

  // Items to fetch ahead of the click, nearest first. Phones step through the
  // whole wall (wrapping), desktop only through the open review's own media.
  const preload: MediaItem[] = [];
  if (item && index !== null) {
    if (isDesktop) {
      for (const other of items) {
        if (other.review.id === item.review.id && other !== item) preload.push(other);
      }
    } else {
      const seen = new Set<number>([index]);
      for (let d = 1; d <= PRELOAD_AHEAD; d++) {
        for (const dir of [1, -1]) {
          const n = (index + dir * d + items.length * PRELOAD_AHEAD) % items.length;
          if (!seen.has(n)) {
            seen.add(n);
            preload.push(items[n]!);
          }
        }
      }
    }
  }

  const showThumbs = isDesktop && reviewMedia.length > 1;

  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="wall-fade fixed inset-0 z-[90] bg-darkroom-deep/95 lg:bg-black/75" />
        <Dialog.Content
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") step(1);
            if (e.key === "ArrowLeft") step(-1);
          }}
          aria-describedby={undefined}
          className={cn(
            "wall-rise fixed z-[91] bg-darkroom-deep outline-none",
            isDesktop
              ? // inset-0 + m-auto centres a fixed-size box without a transform,
                // which the wall-rise animation would otherwise fight.
                "inset-0 m-auto grid h-[min(44rem,88vh)] w-[min(66rem,92vw)] grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] overflow-hidden rounded-2xl border border-halide/10 shadow-2xl"
              : "inset-0 flex flex-col overflow-y-auto",
          )}
        >
          {item && media && (
            <>
              <Dialog.Title className="sr-only">
                {media.type === "video" ? "Clip" : "Photo"} from @{item.review.handle}
              </Dialog.Title>

              {/* Media pane */}
              <div className={cn("flex min-h-0 flex-col bg-black", isDesktop ? "h-full" : "h-[58dvh] shrink-0")}>
                <div className="relative flex min-h-0 flex-1 items-center justify-center">
                  {media.type === "video" ? (
                    <video
                      key={media.src}
                      src={media.src}
                      poster={media.poster}
                      controls
                      autoPlay
                      muted
                      loop
                      playsInline
                      className="absolute inset-0 h-full w-full object-contain"
                    />
                  ) : isDesktop ? (
                    <Image
                      key={media.src}
                      src={media.src}
                      alt={media.alt}
                      width={media.w || 1200}
                      height={media.h || 1600}
                      sizes="(min-width: 1024px) 45vw, 100vw"
                      // Natural size, shrunk to fit: never stretched past its pixels.
                      className="h-auto max-h-full w-auto max-w-full object-contain"
                      priority
                    />
                  ) : (
                    <Image
                      key={media.src}
                      src={media.src}
                      alt={media.alt}
                      fill
                      sizes="100vw"
                      className="object-contain"
                      priority
                    />
                  )}

                  {(isDesktop ? reviewMedia.length > 1 : items.length > 1) && (
                    <>
                      <button
                        type="button"
                        onClick={() => step(-1)}
                        aria-label="Previous"
                        className={cn(arrowBtn, "left-3")}
                      >
                        <ChevronLeft className="size-6" />
                      </button>
                      <button
                        type="button"
                        onClick={() => step(1)}
                        aria-label="Next"
                        className={cn(arrowBtn, "right-3")}
                      >
                        <ChevronRight className="size-6" />
                      </button>
                    </>
                  )}

                  {!isDesktop && (
                    <p className="absolute left-3 top-3 rounded-full bg-darkroom-deep/70 px-3 py-1 text-xs font-semibold tabular-nums text-overexpose backdrop-blur-sm">
                      {(index ?? 0) + 1} / {items.length}
                    </p>
                  )}
                </div>

                {showThumbs && (
                  <div className="flex shrink-0 justify-center gap-2 px-4 pb-4 pt-3">
                    {reviewMedia.map((m, n) => (
                      <button
                        key={m.src}
                        type="button"
                        onClick={() => goToMedia(n)}
                        aria-label={`Show ${m.type === "video" ? "clip" : "photo"} ${n + 1} of ${reviewMedia.length}`}
                        aria-current={n === item.mediaIndex}
                        className={cn(
                          "relative size-14 overflow-hidden rounded-lg bg-darkroom transition-all",
                          n === item.mediaIndex
                            ? "ring-2 ring-kodak"
                            : "opacity-60 ring-1 ring-halide/20 hover:opacity-100",
                        )}
                      >
                        <Image
                          src={m.type === "video" ? m.poster : m.src}
                          alt=""
                          fill
                          sizes="56px"
                          className="object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Review */}
              <aside
                className={cn(
                  "relative flex flex-col bg-darkroom p-6 text-halide sm:p-8",
                  isDesktop ? "min-h-0 overflow-y-auto border-l border-halide/10 pt-16" : "justify-center border-t border-halide/10",
                )}
              >
                <Stars rating={item.review.rating} onDark className="mb-4" starClassName="size-5" />
                <blockquote
                  className={cn(
                    "whitespace-pre-line tracking-tight text-overexpose",
                    isLongQuote(item.review.quote)
                      ? "text-[1.1rem] font-semibold leading-relaxed sm:text-[1.25rem]"
                      : isDesktop
                        ? "text-[clamp(1.5rem,2.2vw,1.9rem)] font-bold leading-[1.15]"
                        : "text-[clamp(1.6rem,3vw,2.2rem)] font-bold leading-[1.15]",
                  )}
                >
                  {item.review.quote}
                </blockquote>
                <div className="mt-6 flex items-center gap-3">
                  <span className="text-sm font-semibold text-halide/60">@{item.review.handle}</span>
                  <Sticker size="sm" rotate={-3} className="!px-2.5 !py-0.5 text-xs">
                    {item.review.finish}
                  </Sticker>
                </div>

                <a
                  href={RESERVE_HREF}
                  onClick={onClose}
                  className={cn(
                    "flex w-full items-center justify-center gap-2 rounded-full bg-kodak px-8 py-4 text-base font-bold tracking-tight text-darkroom transition-all duration-300 hover:shadow-[0_0_0_5px_rgba(253,241,0,0.25)] active:scale-[0.98]",
                    isDesktop ? "mt-8" : "mt-10",
                  )}
                >
                  get yours →
                </a>
              </aside>

              {/* Off-screen copies of the neighbouring items. They request the exact
                  same /_next/image URLs the visible <Image> will, so stepping
                  to them is a cache hit. Keyed by src, so they persist as you step. */}
              <div
                aria-hidden
                className="pointer-events-none fixed -left-[200vw] top-0 size-px overflow-hidden opacity-0"
              >
                {preload.map((p) =>
                  p.media.type === "video" ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={p.media.src} src={p.media.poster} alt="" loading="eager" decoding="async" />
                  ) : isDesktop ? (
                    <Image
                      key={p.media.src}
                      src={p.media.src}
                      alt=""
                      width={p.media.w || 1200}
                      height={p.media.h || 1600}
                      sizes="(min-width: 1024px) 45vw, 100vw"
                      loading="eager"
                    />
                  ) : (
                    <div key={p.media.src} className="relative size-px">
                      <Image src={p.media.src} alt="" fill sizes="100vw" loading="eager" />
                    </div>
                  ),
                )}
              </div>

              <Dialog.Close
                aria-label="Close"
                className="absolute right-3 top-3 z-10 grid size-11 place-items-center rounded-full bg-darkroom-deep/75 text-overexpose backdrop-blur-sm transition-colors hover:bg-kodak hover:text-darkroom"
              >
                <X className="size-5" />
              </Dialog.Close>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

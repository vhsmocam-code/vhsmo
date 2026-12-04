"use client";

import Image from "next/image";
import * as Dialog from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Sticker } from "@/components/brand/Sticker";
import { RESERVE_HREF } from "@/lib/landing";
import { isLongQuote } from "@/lib/review-wall";
import { cn } from "@/lib/utils";
import type { MediaItem } from "./media";
import { Stars } from "./Stars";

/**
 * Full-screen viewer for review media. Media on the left (or top on phones),
 * the review it came from on the right so the photo never loses its story.
 * Arrow buttons and ←/→ move through every photo and clip on the wall.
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
  const open = index !== null && items[index] !== undefined;
  const item = open ? items[index] : undefined;
  const go = (dir: 1 | -1) => {
    if (index === null) return;
    onIndexChange((index + dir + items.length) % items.length);
  };

  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="wall-fade fixed inset-0 z-[90] bg-darkroom-deep/95" />
        <Dialog.Content
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") go(1);
            if (e.key === "ArrowLeft") go(-1);
          }}
          aria-describedby={undefined}
          className="wall-rise fixed inset-0 z-[91] flex flex-col overflow-y-auto bg-darkroom-deep outline-none lg:grid lg:grid-cols-[1fr_26rem] lg:overflow-hidden"
        >
          {item && (
            <>
              <Dialog.Title className="sr-only">
                {item.media.type === "video" ? "Clip" : "Photo"} from @{item.review.handle}
              </Dialog.Title>

              <div className="relative h-[58dvh] shrink-0 bg-black lg:h-auto">
                {item.media.type === "video" ? (
                  <video
                    key={item.media.src}
                    src={item.media.src}
                    poster={item.media.poster}
                    controls
                    autoPlay
                    muted
                    loop
                    playsInline
                    className="absolute inset-0 h-full w-full object-contain"
                  />
                ) : (
                  <Image
                    key={item.media.src}
                    src={item.media.src}
                    unoptimized={item.media.src.startsWith("/api/")}
                    alt={item.media.alt}
                    fill
                    sizes="(min-width: 1024px) 70vw, 100vw"
                    className="object-contain"
                    priority
                  />
                )}

                {items.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => go(-1)}
                      aria-label="Previous"
                      className="absolute left-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-darkroom-deep/70 text-overexpose backdrop-blur-sm transition-colors hover:bg-kodak hover:text-darkroom"
                    >
                      <ChevronLeft className="size-6" />
                    </button>
                    <button
                      type="button"
                      onClick={() => go(1)}
                      aria-label="Next"
                      className="absolute right-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-darkroom-deep/70 text-overexpose backdrop-blur-sm transition-colors hover:bg-kodak hover:text-darkroom"
                    >
                      <ChevronRight className="size-6" />
                    </button>
                  </>
                )}

                <p className="absolute left-3 top-3 rounded-full bg-darkroom-deep/70 px-3 py-1 text-xs font-semibold tabular-nums text-overexpose backdrop-blur-sm">
                  {(index ?? 0) + 1} / {items.length}
                </p>
              </div>

              <aside className="relative flex flex-col justify-center border-t border-halide/10 bg-darkroom p-6 text-halide sm:p-8 lg:overflow-y-auto lg:border-l lg:border-t-0">
                <Stars rating={item.review.rating} onDark className="mb-4" starClassName="size-5" />
                <blockquote
                  className={cn(
                    "whitespace-pre-line tracking-tight text-overexpose",
                    isLongQuote(item.review.quote)
                      ? "text-[1.1rem] font-semibold leading-relaxed sm:text-[1.25rem]"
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
                  className="mt-10 flex w-full items-center justify-center gap-2 rounded-full bg-kodak px-8 py-4 text-base font-bold tracking-tight text-darkroom transition-all duration-300 hover:shadow-[0_0_0_5px_rgba(253,241,0,0.25)] active:scale-[0.98]"
                >
                  get yours →
                </a>
              </aside>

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

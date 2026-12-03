"use client";

import Image from "next/image";
import * as Dialog from "@radix-ui/react-dialog";
import { BadgeCheck, ChevronLeft, ChevronRight, X } from "lucide-react";
import { RESERVE_HREF } from "@/lib/landing";
import { formatReviewDate } from "@/lib/review-wall";
import { Stars } from "./Stars";
import type { MediaItem } from "./media";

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
                {item.media.type === "video" ? "Video" : "Photo"} from {item.review.name}&apos;s review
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

              <aside className="relative border-t border-halide/10 bg-darkroom p-6 text-halide sm:p-8 lg:overflow-y-auto lg:border-l lg:border-t-0">
                <Stars value={item.review.rating} />
                <h3 className="mt-3 text-2xl font-bold leading-snug tracking-tight text-overexpose">{item.review.title}</h3>
                <p className="mt-3 whitespace-pre-line leading-relaxed text-halide/75">{item.review.body}</p>

                <div className="mt-6 flex items-center gap-3">
                  <span
                    aria-hidden
                    className="grid size-10 shrink-0 place-items-center rounded-full bg-kodak text-sm font-bold text-darkroom"
                  >
                    {item.review.name
                      .replace(/\./g, "")
                      .split(/\s+/)
                      .map((p) => p[0])
                      .slice(0, 2)
                      .join("")
                      .toUpperCase()}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-overexpose">
                      {item.review.name}
                      <span className="font-normal text-halide/50"> · {item.review.city}</span>
                    </p>
                    <p className="flex flex-wrap items-center gap-1 text-xs text-halide/55">
                      {item.review.verified && (
                        <>
                          <BadgeCheck className="size-3.5 text-bluehour" aria-hidden />
                          <span className="font-medium text-bluehour">Verified buyer</span>
                          <span aria-hidden>·</span>
                        </>
                      )}
                      {item.review.finish} · {formatReviewDate(item.review.date)}
                    </p>
                  </div>
                </div>

                <a
                  href={RESERVE_HREF}
                  onClick={onClose}
                  className="mt-8 flex w-full items-center justify-center gap-2 rounded-full bg-kodak px-8 py-4 text-base font-bold tracking-tight text-darkroom transition-all duration-300 hover:shadow-[0_0_0_5px_rgba(253,241,0,0.25)] active:scale-[0.98]"
                >
                  Get yours →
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

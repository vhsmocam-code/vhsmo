"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { MediaItem } from "./media";

/** How many full-size images may be in flight at once. */
const CONCURRENCY = 3;

/**
 * Warms the browser cache with the full-size image each wall card opens in the
 * lightbox. The cards themselves only load ~300px thumbnails, so without this the
 * big image is first requested on click. These copies use the exact props the
 * lightbox's <Image> does (so the same /_next/image URL), are hidden, and load a
 * few at a time once the wall is near the viewport.
 *
 * Each review's cover shot (the one a card click opens) goes first.
 */
export function LightboxPrefetch({
  items,
  isDesktop,
  watch,
}: {
  items: MediaItem[];
  isDesktop: boolean;
  /** Element whose approach to the viewport starts the prefetching. */
  watch: React.RefObject<HTMLElement | null>;
}) {
  const [started, setStarted] = useState(false);
  const [done, setDone] = useState(0);
  const doneIds = useRef(new Set<string>());

  useEffect(() => {
    const el = watch.current;
    if (!el || started) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setStarted(true);
          io.disconnect();
        }
      },
      { rootMargin: "800px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [watch, started]);

  if (!started) return null;

  const ordered = [...items].sort((a, b) => Number(a.mediaIndex !== 0) - Number(b.mediaIndex !== 0));
  const visible = ordered.slice(0, done + CONCURRENCY);

  const finish = (src: string) => {
    if (doneIds.current.has(src)) return;
    doneIds.current.add(src);
    setDone((n) => n + 1);
  };

  return (
    <div aria-hidden className="pointer-events-none fixed -left-[200vw] top-0 size-px overflow-hidden opacity-0">
      {visible.map(({ media }) => {
        const src = media.type === "video" ? media.poster : media.src;
        // Video: the lightbox shows the raw poster, so fetch exactly that.
        if (media.type === "video") {
          // eslint-disable-next-line @next/next/no-img-element
          return <img key={src} src={src} alt="" decoding="async" onLoad={() => finish(src)} onError={() => finish(src)} />;
        }
        return isDesktop ? (
          <Image
            key={src}
            src={src}
            alt=""
            width={media.w || 1200}
            height={media.h || 1600}
            sizes="(min-width: 1024px) 45vw, 100vw"
            loading="eager"
            onLoad={() => finish(src)}
            onError={() => finish(src)}
          />
        ) : (
          <div key={src} className="relative size-px">
            <Image
              src={src}
              alt=""
              fill
              sizes="100vw"
              loading="eager"
              onLoad={() => finish(src)}
              onError={() => finish(src)}
            />
          </div>
        );
      })}
    </div>
  );
}

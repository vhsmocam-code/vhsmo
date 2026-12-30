"use client";

import Image from "next/image";
import { Play } from "lucide-react";
import { useState } from "react";
import { setupVideo } from "@/lib/setup";

/**
 * The walkthrough, hosted on YouTube. Only our own thumbnail loads until the
 * visitor presses play; then the privacy-enhanced player replaces it.
 */
export function HeroVideo() {
  const [playing, setPlaying] = useState(false);

  return (
    <div
      id="video"
      className="group relative aspect-video w-full scroll-mt-24 overflow-hidden bg-darkroom-deep"
    >
      {playing ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${setupVideo.youtubeId}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
          title={setupVideo.alt}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          className="absolute inset-0 h-full w-full border-0"
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label="Play the setup walkthrough video"
          className="absolute inset-0 h-full w-full focus-visible:outline-offset-[-6px]"
        >
          <Image
            src={setupVideo.thumbnail}
            alt=""
            fill
            priority
            sizes="(min-width: 1024px) 24rem, 28rem"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
          <span className="absolute inset-0 grid place-items-center">
            <span className="grid size-14 place-items-center rounded-full bg-kodak text-darkroom shadow-[0.2rem_0.35rem_0_rgba(31,26,24,0.45)] transition-transform duration-300 group-hover:scale-110">
              <Play className="ml-1 size-6 fill-current" aria-hidden />
            </span>
          </span>
        </button>
      )}
    </div>
  );
}

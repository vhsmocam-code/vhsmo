import Image from "next/image";
import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import type { useClip } from "./useClip";
import s from "./setup.module.css";

type Clip = { alt: string; poster: string; sources: readonly { src: string; type: string }[] };

/** The phone that plays a `useClip` recording, with its pause button. `screen` sits on the glass, children around the phone. */
export function ClipPhone({ clip, player, name, screen, children }: {
  clip: Clip;
  player: ReturnType<typeof useClip>;
  /** "Pause the {name} clip" */
  name: string;
  screen?: React.ReactNode;
  children?: React.ReactNode;
}) {
  const { video, near, calm, paused, toggle } = player;
  return (
    <div className={cn("relative rounded-[1.9rem] bg-[#0b0a09] p-1.5 shadow-[0.35rem_0.7rem_1.4rem_rgba(31,26,24,0.4)] lg:rotate-2 lg:rounded-[2.4rem] lg:p-2", s.pullPhone)}>
      <div className="relative aspect-[480/1044] overflow-hidden rounded-[1.55rem] bg-darkroom lg:rounded-[1.95rem]">
        <Image src={clip.poster} alt="" fill sizes="20rem" className="object-cover" />
        {near && (
          <video
            ref={video}
            muted
            loop
            playsInline
            controls={calm}
            preload={calm ? "none" : "auto"}
            poster={clip.poster}
            aria-label={clip.alt}
            className="absolute inset-0 h-full w-full object-cover"
          >
            {clip.sources.map((x) => (
              <source key={x.src} src={x.src} type={x.type} />
            ))}
          </video>
        )}
        {screen}
      </div>
      {children}
      {!calm && (
        <button
          type="button"
          onClick={toggle}
          aria-label={`${paused ? "Play" : "Pause"} the ${name} clip`}
          className="absolute -bottom-3 -right-3 grid size-12 place-items-center rounded-full bg-darkroom text-kodak shadow-[0.15rem_0.25rem_0_rgba(31,26,24,0.35)] transition-transform duration-200 active:scale-95"
        >
          {paused ? <Play aria-hidden className="size-5 fill-current" /> : <Pause aria-hidden className="size-5 fill-current" />}
        </button>
      )}
    </div>
  );
}

/** The fingertip both clips use. Move it with style.top, show it with style.opacity. */
export function Fingertip({ ref, className }: { ref: React.Ref<HTMLSpanElement>; className?: string }) {
  return (
    <span
      ref={ref}
      aria-hidden
      className={cn("pointer-events-none absolute left-1/2 top-[30%] aspect-square w-[17%] -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-darkroom bg-kodak/85 opacity-0 transition-opacity duration-150", className)}
    />
  );
}

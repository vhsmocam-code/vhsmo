"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from "lucide-react";
import { Marquee } from "@/components/brand/Marquee";
import { Scribble } from "@/components/brand/Scribble";
import { player, type PhoneNote, type PlayerStep } from "@/lib/setup";
import { cn } from "@/lib/utils";
import { ANCHOR } from "./anchors";
import { Ink, Note } from "./Ink";
import { ANCHOR_EVENT } from "./SetupAnchors";
import s from "./setup.module.css";

const steps = player.steps;
const n = steps.length;
/** How long a still stays up while the player runs by itself. */
const STILL_MS = 4000;
/** Links elsewhere on the page that open a given step. */
const LINKS: Record<string, number> = {
  "see-update": steps.findIndex((x) => x.id === "update"),
  "see-offload": steps.findIndex((x) => x.id === "offload"),
};

/**
 * auto: running by itself. step: the visitor chose this step, so stay on it
 * (a clip keeps looping). paused: everything holds still. done: ran to the end.
 */
type Mode = "auto" | "step" | "paused" | "done";

/** Which notes apply `t` seconds into a step. */
const notesAt = (step: PlayerStep, t: number) =>
  step.notes.filter((x) => t >= (x.from ?? 0) && t < (x.to ?? Infinity));

/**
 * One phone that walks through the app like a story. It runs only while on
 * screen, stops for good the moment someone takes over, and is never driven
 * by the page's scroll. Laptops list the steps beside the phone; on phones
 * the same buttons become the row of bars above it.
 */
export function PhonePlayer() {
  const [{ index, prev }, setPos] = useState({ index: 0, prev: -1 });
  const [mode, setMode] = useState<Mode>("auto");
  const [reduced, setReduced] = useState(false);
  const [near, setNear] = useState(false);
  const [inView, setInView] = useState(false);
  /** The browser refused to play clips (e.g. iPhone Low Power Mode). */
  const [blocked, setBlocked] = useState(false);
  /** Notes showing now, as indexes into the step's own list. */
  const [cue, setCue] = useState("start");
  const [announce, setAnnounce] = useState("");

  const root = useRef<HTMLDivElement>(null);
  const phone = useRef<HTMLDivElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);

  const show = useCallback((i: number) => {
    root.current?.style.setProperty("--clip", "0");
    setCue("start");
    setPos((p) => (p.index === i ? p : { index: i, prev: p.index }));
  }, []);

  /** The visitor picked a step: go there and stop advancing. */
  const go = useCallback(
    (i: number, say = true) => {
      const to = Math.min(n - 1, Math.max(0, i));
      show(to);
      setMode("step");
      if (say) setAnnounce(`Step ${to + 1} of ${n}: ${steps[to]!.title}. ${steps[to]!.caption} ${steps[to]!.warning ?? ""}`);
    },
    [show],
  );

  const advance = () => {
    if (mode !== "auto") return;
    if (index === n - 1) setMode("done");
    else show(index + 1);
  };

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setReduced(mq.matches);
      if (mq.matches) setMode("step");
    };
    sync();
    mq.addEventListener("change", sync);

    const onAnchor = (e: Event) => {
      const i = LINKS[(e as CustomEvent<string>).detail];
      if (i !== undefined) go(i, false);
    };
    window.addEventListener(ANCHOR_EVENT, onAnchor);

    const el = phone.current;
    const nearIO = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setNear(true);
        nearIO.disconnect();
      },
      { rootMargin: "80% 0px" },
    );
    const viewIO = new IntersectionObserver(([entry]) => setInView(Boolean(entry?.isIntersecting)), {
      threshold: 0.5,
    });
    if (el) {
      nearIO.observe(el);
      viewIO.observe(el);
    }
    return () => {
      mq.removeEventListener("change", sync);
      window.removeEventListener(ANCHOR_EVENT, onAnchor);
      nearIO.disconnect();
      viewIO.disconnect();
    };
  }, [go]);

  const step = steps[index]!;
  const cueOf = (t: number) => notesAt(step, t).map((x) => step.notes.indexOf(x)).join();
  const showing: PhoneNote[] =
    cue === "start" ? notesAt(step, 0) : cue.split(",").filter(Boolean).map((i) => step.notes[Number(i)]!);
  const clipRuns = step.kind === "clip" && !blocked;
  const moving = mode === "auto" || (mode === "step" && clipRuns);
  const running = moving && inView && !reduced;

  const toggle = () => {
    if (moving) {
      setMode("paused");
      return;
    }
    if (mode === "done" || (mode === "step" && index === n - 1)) show(0);
    setMode("auto");
  };
  const replay = !moving && (mode === "done" || (mode === "step" && index === n - 1));
  const ToggleIcon = moving ? Pause : replay ? RotateCcw : Play;

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    if (e.target instanceof HTMLVideoElement) return;
    e.preventDefault();
    go(index + (e.key === "ArrowRight" ? 1 : -1));
  };

  const progress = (sc: PlayerStep, i: number) => {
    const timed = sc.kind === "still" || blocked;
    if (i !== index) return i < index ? <span className="block h-full bg-kodak lg:hidden" /> : null;
    if (mode === "done" || (mode === "step" && timed) || reduced) return <span className="block h-full bg-kodak" />;
    if (!timed) return <span className={cn("block h-full bg-kodak", s.fillClip)} />;
    return (
      <span
        className={cn("block h-full bg-kodak", s.fillTimer)}
        style={{ animationDuration: `${STILL_MS}ms`, animationPlayState: running ? "running" : "paused" }}
        onAnimationEnd={advance}
      />
    );
  };

  const controls = (
    <>
      <button type="button" onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous step" className={cn(round, "max-lg:hidden")}>
        <ChevronLeft aria-hidden className="size-6" />
      </button>
      {!reduced && (
        <button
          type="button"
          onClick={toggle}
          aria-label={moving ? "Pause walkthrough" : replay ? "Replay walkthrough" : "Play walkthrough"}
          className="grid size-12 shrink-0 place-items-center rounded-full bg-kodak text-darkroom shadow-[0.15rem_0.25rem_0_#000] transition-transform duration-200 active:translate-x-[0.1rem] active:translate-y-[0.18rem] lg:size-14"
        >
          <ToggleIcon aria-hidden className={cn("size-5", !replay && "fill-current")} />
        </button>
      )}
      <button type="button" onClick={() => go(index + 1)} disabled={index === n - 1} aria-label="Next step" className={round}>
        <ChevronRight aria-hidden className="size-6" />
      </button>
    </>
  );

  return (
    <section aria-labelledby="player-title" className="overflow-x-clip bg-darkroom-deep text-halide">
      <Marquee text="in the app ✶" />
      <div
        ref={root}
        role="group"
        aria-labelledby="player-title"
        onKeyDown={onKeyDown}
        className="shell relative grid gap-x-12 pb-14 pt-12 sm:pb-20 sm:pt-20 lg:grid-cols-12 lg:grid-rows-[1fr_auto_auto_auto_auto_1fr] lg:pb-10 lg:pt-8"
      >
        <h2 id="player-title" className="display mb-5 text-[2.4rem] leading-[0.92] sm:text-[clamp(2.4rem,5vw,3.4rem)] lg:col-span-6 lg:row-start-2 lg:mb-6 lg:whitespace-nowrap lg:text-[clamp(2.2rem,3.6vw,3rem)]">
          Your camera, in your{" "}
          <span className="relative inline-block">
            <span className="font-marker font-normal text-kodak">pocket.</span>
            <Scribble className="absolute -bottom-1.5 left-0 h-2 w-full" />
          </span>
        </h2>

        {/* Steps: frames of film on phones, a list in large type on laptops */}
        <div className="lg:col-span-6 lg:row-start-3">
          <span id="see-update" className={cn("block lg:absolute lg:top-0", ANCHOR)} />
          <span id="see-offload" className={cn("block lg:absolute lg:top-0", ANCHOR)} />
          <ol className="flex gap-1 lg:flex-col lg:gap-0">
            {steps.map((sc, i) => {
              const on = i === index;
              return (
                <li key={sc.id} className="flex-1">
                  <button
                    type="button"
                    onClick={() => go(i)}
                    aria-current={on ? "step" : undefined}
                    className="group relative flex h-9 w-full items-center text-left lg:h-[2.65rem]"
                  >
                    <span className="sr-only lg:not-sr-only lg:flex lg:items-center lg:gap-4">
                      <span
                        className={cn(
                          "font-marker grid size-9 shrink-0 -rotate-6 place-items-center text-xl leading-none transition-colors duration-200",
                          on ? "bg-kodak text-darkroom" : "bg-halide/10 text-halide/80 group-hover:bg-halide/20",
                        )}
                      >
                        {i + 1}
                      </span>
                      <span
                        className={cn(
                          "display text-[1.6rem] leading-none transition-colors duration-200",
                          on ? "text-overexpose" : "text-halide/60 group-hover:text-halide",
                        )}
                      >
                        {sc.title}
                      </span>
                      {sc.tag && <Tag>{sc.tag}</Tag>}
                    </span>
                    <span
                      aria-hidden
                      className={cn(
                        "absolute inset-x-0 top-1/2 h-2.5 -translate-y-1/2 overflow-hidden bg-halide/20 lg:bottom-0 lg:left-[3.25rem] lg:top-auto lg:h-[3px] lg:w-44 lg:translate-y-0",
                        !on && "lg:hidden",
                      )}
                    >
                      {progress(sc, i)}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        {/* The phone, in front of real shots, with someone's notes around it */}
        <div className="flex w-full items-center justify-center lg:col-span-6 lg:col-start-7 lg:row-span-6 lg:row-start-1 lg:pl-6">
          <div
            ref={phone}
            className={cn("@container relative my-2 touch-pan-y select-none lg:rotate-2", s.phone)}
            onPointerDown={(e) => {
              swipe.current = e.isPrimary ? { x: e.clientX, y: e.clientY } : null;
            }}
            onPointerCancel={() => {
              swipe.current = null;
            }}
            onPointerUp={(e) => {
              const from = swipe.current;
              swipe.current = null;
              if (!from) return;
              const dx = e.clientX - from.x;
              if (Math.abs(dx) < 36 || Math.abs(dx) < Math.abs(e.clientY - from.y) * 1.4) return;
              go(index + (dx < 0 ? 1 : -1));
            }}
          >
            <Peek src="/vhsmoclicks/new-04.jpg" className="-left-[44%] top-[4%] -rotate-[9deg]" />
            <Peek src="/vhsmoclicks/new-11.jpg" className="-right-[46%] bottom-[5%] rotate-[8deg]" />
            <div className="relative rounded-[15cqw] bg-[#0b0a09] p-[2.7cqw] shadow-[0_1.4rem_2.2rem_-0.6rem_rgba(0,0,0,0.8)] ring-1 ring-white/15">
              <div className="relative">
                <div className="relative aspect-[900/1958] overflow-hidden rounded-[12.5cqw] bg-darkroom">
                  {steps.map((sc, i) => (
                    <div
                      key={sc.id}
                      className={s.screen}
                      data-on={i === index}
                      aria-hidden={i !== index}
                      style={{ "--side": i < index ? -1 : 1 } as React.CSSProperties}
                    >
                      <Image
                        src={sc.kind === "still" ? sc.src : sc.poster}
                        alt={sc.alt}
                        fill
                        draggable={false}
                        // The first screen, then one ahead, so a change never waits.
                        loading={near && Math.abs(i - index) <= 1 ? "eager" : "lazy"}
                        sizes="20rem"
                        className="object-cover"
                      />
                      {sc.kind === "clip" && near && (i === index || i === prev) && (
                        <Clip
                          step={sc}
                          active={i === index}
                          play={i === index && running}
                          loop={mode === "step"}
                          controls={reduced}
                          onTime={(t, p) => {
                            root.current?.style.setProperty("--clip", String(p));
                            setCue(cueOf(t));
                          }}
                          onEnded={advance}
                          onBlocked={() => setBlocked(true)}
                        />
                      )}
                    </div>
                  ))}
                </div>
                <svg
                  aria-hidden
                  viewBox="0 0 480 1044"
                  className="pointer-events-none absolute inset-0 h-full w-full overflow-visible text-kodak"
                >
                  {showing.map((x) => (
                    <g key={`${step.id}-${step.notes.indexOf(x)}`}>
                      {x.lines.map((line, k) => (
                        <Note key={line} x={x.x} y={x.y + k * 48} r={x.r} size={54} delay={cue === "start" ? 250 : 0}>
                          {line}
                        </Note>
                      ))}
                      <Ink d={x.arrow} over delay={cue === "start" ? 400 : 60} />
                    </g>
                  ))}
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* What to do on this step */}
        <div className="relative mt-3 grid lg:col-span-6 lg:row-start-4 lg:mt-5">
          {steps.map((sc, i) => (
            <div key={sc.id} className={s.caption} data-on={i === index} aria-hidden={i !== index}>
              <h3 className="display flex min-h-12 items-center gap-2.5 pr-28 text-[1.7rem] leading-[0.95] text-overexpose lg:hidden">
                <span aria-hidden className="font-marker font-normal text-kodak">{i + 1}</span>
                {sc.title}
              </h3>
              <p className="mt-1.5 max-w-[30rem] text-[1.0625rem] leading-normal text-halide lg:mt-0 lg:text-lg">{sc.caption}</p>
              {sc.warning && (
                <p className="edge-torn mt-2.5 w-fit bg-kodak px-3 py-1.5 text-[0.95rem] font-bold leading-snug text-darkroom lg:text-base">
                  {sc.warning}
                </p>
              )}
            </div>
          ))}
          <div className="absolute right-0 top-0 flex items-center gap-2 lg:hidden">{controls}</div>
        </div>

        <div className="mt-5 hidden items-center gap-3 lg:col-span-6 lg:row-start-5 lg:flex">{controls}</div>

        <p aria-live="polite" className="sr-only">
          {announce}
        </p>
      </div>
    </section>
  );
}

const round =
  "grid size-12 shrink-0 place-items-center rounded-full bg-halide/15 text-overexpose transition-[opacity,background-color] hover:bg-halide/25 disabled:pointer-events-none disabled:opacity-30 lg:size-14";

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="font-marker -rotate-2 whitespace-nowrap text-base leading-none text-kodak">{children}</span>
  );
}

/** A real shot peeking out from behind the phone. */
function Peek({ src, className }: { src: string; className: string }) {
  return (
    <div aria-hidden className={cn("absolute w-[78%] bg-overexpose p-[2.4%] pb-[9%] shadow-[0_0.6rem_1.2rem_rgba(0,0,0,0.45)]", className)}>
      <div className="relative aspect-[4/3]">
        <Image src={src} alt="" fill sizes="16rem" draggable={false} className="object-cover" />
      </div>
    </div>
  );
}

/** A clip recorded in the app, sitting over its own poster. */
function Clip({
  step,
  active,
  play,
  loop,
  controls,
  onTime,
  onEnded,
  onBlocked,
}: {
  step: Extract<PlayerStep, { kind: "clip" }>;
  active: boolean;
  play: boolean;
  loop: boolean;
  controls: boolean;
  onTime: (seconds: number, fraction: number) => void;
  onEnded: () => void;
  onBlocked: () => void;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const blockedRef = useRef(onBlocked);
  blockedRef.current = onBlocked;

  // Coming back to a clip starts it from the top.
  useEffect(() => {
    const el = ref.current;
    if (active && el && el.currentTime > 0) el.currentTime = 0;
  }, [active]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!play) {
      el.pause();
      return;
    }
    el.play().catch((err: unknown) => {
      // AbortError only means we paused it again before it started.
      if (err instanceof DOMException && err.name === "NotAllowedError") blockedRef.current();
    });
  }, [play]);

  return (
    <video
      ref={ref}
      muted
      playsInline
      loop={loop}
      controls={controls}
      preload={controls ? "none" : "auto"}
      poster={step.poster}
      aria-label={step.alt}
      onTimeUpdate={(e) => {
        const v = e.currentTarget;
        if (active && v.duration) onTime(v.currentTime, v.currentTime / v.duration);
      }}
      onEnded={onEnded}
      className="absolute inset-0 h-full w-full object-cover"
    >
      {step.sources.map((src) => (
        <source key={src.src} src={src.src} type={src.type} />
      ))}
    </video>
  );
}

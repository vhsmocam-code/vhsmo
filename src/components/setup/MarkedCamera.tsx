"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { shootSteps } from "@/lib/setup";
import { cn } from "@/lib/utils";
import { ANCHOR } from "./anchors";
import { ANCHOR_EVENT } from "./SetupAnchors";
import { Ink, Note } from "./Ink";
import m from "./marked.module.css";

/** How long each step's little scene runs before the next one. */
const SCENE_MS = [3600, 3600, 4600, 4200, 4200];

/**
 * The stage is 1080 x 900 units with the camera (960 x 720) at 60,150, so
 * every arrow and moving part below is placed on the photo itself and stays
 * put at any size.
 */
const pct = (x: number, y: number, w: number, h: number): React.CSSProperties => ({
  left: `${(x / 1080) * 100}%`,
  top: `${(y / 900) * 100}%`,
  width: `${(w / 1080) * 100}%`,
  height: `${(h / 900) * 100}%`,
});

/**
 * The back of a real camera with someone's handwriting all over it. Each
 * step moves in on its part, circles it and acts it out: the slider slides,
 * the light goes out, the shutter clicks. It plays through once on its own;
 * after that, tapping a step plays that step again.
 */
export function MarkedCamera({ heading }: { heading: React.ReactNode }) {
  const [step, setStep] = useState(0);
  /** Changes on every play, so a step can be replayed. */
  const [run, setRun] = useState(0);
  const [live, setLive] = useState(false);
  const [auto, setAuto] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  const introDone = useRef(false);
  const play = useCallback((i: number) => {
    started.current = true;
    introDone.current = true;
    setAuto(false);
    setLive(true);
    setStep(i);
    setRun((r) => r + 1);
  }, []);

  useEffect(() => {
    const onAnchor = (e: Event) => {
      const i = shootSteps.findIndex((s) => s.id === (e as CustomEvent<string>).detail);
      if (i >= 0) play(i);
    };
    window.addEventListener(ANCHOR_EVENT, onAnchor);

    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let intro: ReturnType<typeof setTimeout> | undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting || started.current) return;
        started.current = true;
        // Let the labelled camera sink in before moving in on it.
        if (!calm) intro = setTimeout(() => {
            if (introDone.current) return;
            setLive(true);
            setAuto(true);
          }, 1700);
      },
      { threshold: 0.6 },
    );
    if (stage.current) io.observe(stage.current);
    return () => {
      window.removeEventListener(ANCHOR_EVENT, onAnchor);
      io.disconnect();
      clearTimeout(intro);
    };
  }, [play]);

  useEffect(() => {
    if (!auto) return;
    const t = setTimeout(() => {
      if (step === shootSteps.length - 1) {
        setAuto(false);
        return;
      }
      setStep(step + 1);
      setRun((r) => r + 1);
    }, SCENE_MS[step]);
    return () => clearTimeout(t);
  }, [auto, step]);

  const scene = live ? shootSteps[step]!.scene : "intro";

  return (
    <div className="grid gap-x-12 lg:grid-cols-12 lg:grid-rows-[auto_1fr]">
      <div className="lg:col-span-5 lg:row-start-1">{heading}</div>

      {/* The camera */}
      <div className="relative -mx-[clamp(1.375rem,4vw,5rem)] mt-7 overflow-hidden lg:mt-0 lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1 lg:-mr-[clamp(1.375rem,4vw,5rem)] lg:ml-0 lg:self-start lg:overflow-visible">
        {shootSteps.map((s) => (
          <span key={s.id} id={s.id} className={cn("absolute top-0", ANCHOR)} />
        ))}
        <div
          ref={stage}
          role="img"
          aria-label="The back of a VHSMO camera: the OFF, ON and Flash slider on the left, the notification light beside the viewfinder, the shutter button on top and the Wi-Fi button on the right"
          className={m.stage}
          data-scene={scene}
        >
          <div className={m.zoom}>
            <div key={run} className="absolute inset-0">
              {/* What the camera is looking at, seen through the real viewfinder */}
              <div className="absolute overflow-hidden" style={pct(470, 260, 118, 88)}>
                <Image src="/vhsmoclicks/new-05.jpg" alt="" fill sizes="8rem" className="object-cover" />
              </div>
              <div className={cn("absolute", m.shutter)} style={pct(690, 150, 162, 48)}>
                <Image src="/setup/marked/shutter.webp" alt="" fill sizes="8rem" />
              </div>
              <div className={cn("absolute", m.body)} style={pct(60, 150, 960, 720)}>
                <Image src="/setup/marked/back.webp" alt="" fill sizes="(min-width: 1024px) 54rem, 200vw" />
              </div>
              <div className={cn("absolute", m.knob)} style={pct(208, 526, 82, 82)}>
                <Image src="/setup/marked/knob.webp" alt="" fill sizes="6rem" />
              </div>
              <span className={cn("absolute rounded-full", m.light)} style={pct(651, 293.5, 23, 23)} />
              <div className={cn("absolute bg-overexpose", m.shot)} style={pct(120, 420, 480, 420)}>
                <div className="absolute inset-x-[4%] bottom-[17%] top-[4.5%] overflow-hidden">
                  <Image src="/vhsmoclicks/new-05.jpg" alt="" fill sizes="24rem" className="object-cover" />
                </div>
              </div>

              <svg aria-hidden viewBox="0 0 1080 900" className="absolute inset-0 h-full w-full overflow-visible text-darkroom">
                {/* The whole camera, labelled */}
                {scene === "intro" && (
                  <g>
                  <Note x={118} y={742} r={-4}>on / off</Note>
                  <Ink d="M205 690 C 190 660, 205 640, 238 622 M212 622 L 240 620 L 236 650" />
                  <Note x={520} y={480} r={3}>light</Note>
                  <Ink d="M600 432 C 604 390, 622 356, 648 334 M622 336 L 650 332 L 650 360" />
                  <Note x={372} y={96} r={-3}>shutter</Note>
                  <Ink d="M604 82 C 660 76, 706 92, 738 130 M708 126 L 740 134 L 744 102" />
                  <Note x={690} y={752} r={-3}>wi-fi</Note>
                  <Ink d="M770 700 C 762 672, 768 646, 782 620 M758 632 L 784 616 L 798 644" />
                </g>
                )}
                {/* Slide it */}
                {scene === "on" && (
                  <g>
                  <Ink d="M168 612 C 150 580, 150 540, 166 502 M140 522 L 168 498 L 184 530" delay={500} />
                  <Note x={104} y={690} r={-4} size={46} delay={800}>slide up</Note>
                </g>
                )}
                {/* One further, if you want the flash */}
                {scene === "flash" && (
                  <g>
                  <Ink d="M168 612 C 150 570, 148 520, 166 470 M138 488 L 169 465 L 183 500" delay={300} />
                  <Note x={104} y={690} r={-4} size={46} delay={600}>flash!</Note>
                </g>
                )}
                {/* Wait for it */}
                {scene === "wait" && (
                  <g>
                  <Ink d="M640 268 C 684 250, 712 280, 704 312 C 696 346, 640 350, 628 316 C 622 292, 634 270, 662 262" delay={300} />
                  <Note x={712} y={420} r={-4} size={46} delay={600} className={m.wait}>wait...</Note>
                  <Note x={712} y={420} r={-4} size={46} className={m.ready}>ready!</Note>
                </g>
                )}
                {/* Click */}
                {scene === "click" && (
                  <g>
                  <Ink d="M600 78 C 660 62, 716 84, 748 122 M716 120 L 750 128 L 754 94" delay={150} />
                  <Note x={432} y={104} r={-5} size={62} delay={450}>click!</Note>
                </g>
                )}
                {/* A second of red while the photo saves */}
                {scene === "saving" && (
                  <g>
                  <Ink d="M640 268 C 684 250, 712 280, 704 312 C 696 346, 640 350, 628 316 C 622 292, 634 270, 662 262" delay={150} />
                  <Note x={590} y={420} r={-4} size={46} delay={300} className={m.busy}>saving...</Note>
                  <Note x={545} y={420} r={-4} size={46} className={m.again}>click again!</Note>
                </g>
                )}
              </svg>
              <span className={cn("absolute inset-0", m.flash)} />
            </div>
          </div>
        </div>
      </div>

      {/* The steps */}
      <div className="mt-6 lg:col-span-5 lg:row-start-2 lg:mt-7">
        <ol className="grid grid-cols-5 gap-x-1 lg:block">
          {shootSteps.map((s, i) => {
            const on = i === step;
            return (
              <li key={s.id} className="contents lg:block lg:border-t-2 lg:border-darkroom/15 lg:first:border-t-0">
                <button
                  type="button"
                  onClick={() => play(i)}
                  aria-current={on ? "step" : undefined}
                  className={cn(
                    "group row-start-1 flex min-h-14 flex-col items-center justify-center gap-0.5 transition-colors lg:flex-row duration-200 lg:min-h-0 lg:w-full lg:justify-start lg:gap-5 lg:bg-transparent lg:pt-4 lg:text-left",
                    on ? "bg-kodak" : "bg-darkroom/[0.07] hover:bg-darkroom/15 lg:hover:bg-transparent",
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      "font-marker grid shrink-0 place-items-center text-xl leading-none transition-colors duration-200 lg:size-11 lg:-rotate-6 lg:text-2xl",
                      on ? "lg:bg-kodak" : "lg:bg-darkroom/[0.07] lg:group-hover:bg-kodak/60",
                    )}
                  >
                    {i + 1}
                  </span>
                  <span className="text-sm font-bold lg:hidden">{s.short}</span>
                  <span className="display hidden text-[clamp(1.6rem,2.5vw,2.3rem)] leading-none lg:block">{s.title}</span>
                </button>
                <div
                  className={cn(
                    "col-span-5 col-start-1 row-start-2 pt-6 transition-opacity duration-300 lg:pb-4 lg:pl-16 lg:pt-1.5 lg:opacity-100",
                    // Phones stack the texts so nothing jumps; laptops open one at a time.
                    on ? "opacity-100" : "pointer-events-none opacity-0 lg:hidden",
                  )}
                >
                  <h3 className="display text-[1.75rem] leading-none lg:sr-only">{s.title}</h3>
                  <p className="mt-3 max-w-[26rem] text-[1.0625rem] leading-relaxed text-darkroom/80 lg:mt-0">{s.body}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

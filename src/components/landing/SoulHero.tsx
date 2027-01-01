"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Backdrop } from "@/components/pdp/Backdrop";
import { OrderButton } from "@/components/pdp/OrderButton";
import pdp from "@/components/pdp/pdp.module.css";
import { Stars } from "@/components/reviews/Stars";
import { useColor } from "@/lib/color-context";
import { soul } from "@/lib/landing";
import type { ProductVariant } from "@/lib/products";
import { cn, formatCurrency } from "@/lib/utils";
import s from "./soul.module.css";

/** A finish with no artwork yet borrows the red one's. */
const lookFor = (v: ProductVariant | undefined) => (v && soul.looks[v.sku]) || soul.looks["VHSMO-CHR"]!;

/** A press this soon after a change was meant for the camera before it. */
const GRACE = 500;

/**
 * The homepage's first screen: one big camera on a page in its own colour. The
 * finishes take turns, with the product page's own sweep and arrival, until
 * someone picks one. The turn is the page's real selection, so Order Now always
 * sells the camera on show.
 */
export function SoulHero({ rating }: { rating?: { average: number; count: number; href: string } }) {
  const { variant, variants, color, setColor } = useColor();
  const reduceMotion = useReducedMotion();
  const section = useRef<HTMLElement>(null);
  const look = lookFor(variant);

  /** Someone chose a finish, here or further down the page: stay on it. */
  const [held, setHeld] = useState(false);
  /** The pointer or keyboard is on the buying controls: don't change under it. */
  const [busy, setBusy] = useState(false);
  const [onScreen, setOnScreen] = useState(true);
  /** The other cameras download once the first one is up. */
  const [rest, setRest] = useState(false);
  const loaded = useRef(new Set<string>());
  /** The last change the hero made by itself. */
  const turn = useRef({ id: color, from: color, at: -Infinity });

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setOnScreen(e!.intersectionRatio >= 0.5), { threshold: [0, 0.5] });
    io.observe(section.current!);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (color !== turn.current.id) setHeld(true);
  }, [color]);

  useEffect(() => {
    // Sold-out finishes sit it out, so the button stays Order Now.
    const line = variants.filter((v) => v.stock > 0);
    if (held || busy || !onScreen || reduceMotion || line.length < 2) return;
    const t = setInterval(() => {
      const next = line[(line.findIndex((v) => v.id === color) + 1) % line.length]!;
      // On a slow connection, wait for the camera rather than show a gap.
      if (document.hidden || !loaded.current.has(next.id)) return;
      turn.current = { id: next.id, from: color, at: performance.now() };
      setColor(next.id);
    }, soul.every);
    return () => clearInterval(t);
  }, [held, busy, onScreen, reduceMotion, variants, color, setColor]);

  const press = () => {
    setHeld(true);
    if (!held && performance.now() - turn.current.at < GRACE) setColor(turn.current.from);
  };

  return (
    <section ref={section} aria-labelledby="hero-title" className={cn("relative isolate overflow-hidden text-overexpose", s.hero)}>
      <Backdrop stage={look} />

      <div className={s.cover}>
        <h1 id="hero-title" className={cn("display relative whitespace-nowrap text-center", s.title)}>
          {soul.title[0]} <br className="lg:hidden" />
          {soul.title[1]} <span className={cn("font-marker text-kodak", s.years)}>{soul.title[2]}</span>
        </h1>

        <div className={s.room}>
          <div aria-hidden className={s.ground} />
          {(variants.length ? variants : [undefined]).map((v) => {
            const on = v?.id === variant?.id;
            if (!on && !rest) return null;
            return (
              <div key={v?.id ?? "none"} aria-hidden={!on} className={cn("absolute inset-0", on ? pdp.arrive : "invisible")}>
                <Image
                  src={lookFor(v).cut}
                  alt={`VHSMO Camera${v ? ` in ${v.color}` : ""}`}
                  fill
                  priority={on && !rest}
                  loading={on && !rest ? undefined : "eager"}
                  sizes="(min-width: 1024px) 46vw, 100vw"
                  onLoad={() => {
                    if (v) loaded.current.add(v.id);
                    setRest(true);
                  }}
                  className="-rotate-[5deg] object-contain"
                />
              </div>
            );
          })}
        </div>

        <div className={cn("relative", s.pitch)}>
          <p className="text-[0.9375rem] font-semibold leading-snug min-[375px]:text-base lg:text-xl">
            {soul.sub[0]}<br />{soul.sub[1]}
          </p>
          {rating && (
            <Link href={rating.href} aria-label={`Rated ${rating.average} out of 5 from ${rating.count} reviews. Read them`} className="mt-1 flex min-h-6 w-fit items-center gap-1.5 whitespace-nowrap text-sm font-semibold underline decoration-overexpose/50 underline-offset-4 hover:decoration-overexpose lg:mt-3 lg:text-base">
              <Stars rating={1} starClassName="size-4 [&:not(:first-child)]:hidden [&_path]:fill-kodak" />
              {rating.average.toFixed(1)} ({rating.count} {rating.count === 1 ? "review" : "reviews"})
            </Link>
          )}
        </div>

        {variant ? (
          <div
            className={cn("relative", s.buy)}
            onPointerEnter={(e) => e.pointerType === "mouse" && setBusy(true)}
            onPointerLeave={() => setBusy(false)}
            onFocus={(e) => e.target.matches(":focus-visible") && setBusy(true)}
            onBlur={() => setBusy(false)}
          >
            <div className={s.pick}>
              <p key={variant.id} aria-hidden className={cn("font-marker whitespace-nowrap text-lg leading-none lg:text-2xl", pdp.write)}>{variant.color}</p>
              <div role="group" aria-label="Camera colour" className="-mr-1.5 flex">
                {variants.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      setHeld(true);
                      setColor(v.id);
                    }}
                    aria-pressed={v.id === color}
                    aria-label={v.stock > 0 ? v.color : `${v.color}, sold out`}
                    title={v.color}
                    className="group grid size-11 touch-manipulation place-items-center rounded-full"
                  >
                    <span
                      className={cn("size-7 rounded-full ring-overexpose transition-shadow duration-200", v.id === color ? "ring-2 ring-offset-[3px] ring-offset-transparent" : "ring-1 ring-overexpose/50 group-hover:ring-2")}
                      style={{ backgroundColor: v.swatch }}
                    />
                  </button>
                ))}
              </div>
            </div>
            <div onPointerDownCapture={press} className={s.order}>
              <OrderButton
                source="home_hero"
                className="whitespace-nowrap shadow-none hover:bg-overexpose hover:shadow-none lg:px-10"
                label={<>Order Now <span className="font-medium">{formatCurrency(variant.price)}</span></>}
              />
            </div>
          </div>
        ) : (
          <p className={cn("relative font-semibold", s.buy)}>Orders are closed right now. Check back shortly.</p>
        )}
      </div>
    </section>
  );
}

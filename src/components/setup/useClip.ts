"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * A looping app recording that drives the things around it. Plays only while
 * on screen and calls `onTime` with the recording's own clock on every frame,
 * so captions, fingertips and props can never drift from the picture.
 */
export function useClip(onTime: (seconds: number) => void) {
  const [near, setNear] = useState(false);
  const [inView, setInView] = useState(false);
  const [calm, setCalm] = useState(false);
  const [paused, setPaused] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const callback = useRef(onTime);
  useEffect(() => {
    callback.current = onTime;
  });

  useEffect(() => {
    setCalm(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const el = root.current;
    if (!el) return;
    const nearIO = new IntersectionObserver(([e]) => e?.isIntersecting && setNear(true), { rootMargin: "80% 0px" });
    const viewIO = new IntersectionObserver(([e]) => setInView(Boolean(e?.isIntersecting)), { threshold: 0.5 });
    nearIO.observe(el);
    viewIO.observe(el);
    return () => {
      nearIO.disconnect();
      viewIO.disconnect();
    };
  }, []);

  const run = near && inView && !paused && !calm;
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (!run) {
      v.pause();
      return;
    }
    // If the phone refuses to autoplay, show it as paused so it can be tapped.
    v.play().catch((err: unknown) => {
      if (err instanceof DOMException && err.name === "NotAllowedError") setPaused(true);
    });
    let raf = 0;
    const tick = () => {
      callback.current(v.currentTime);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run]);

  const toggle = useCallback(() => setPaused((x) => !x), []);
  return { root, video, near, calm, paused, toggle };
}

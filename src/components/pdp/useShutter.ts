"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/* The app's own filter switch (vhsmo-app-v1, FilterPrint.tsx): a six-blade
   aperture shuts over the photo, the look changes behind it, and it opens
   again. Same shape and timing as there. */
const BLADES = 6;
const CLOSE_MS = 520;
const HOLD_MS = 80;
const OPEN_MS = 420;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
const easeOut = (t: number) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t));

/** The shutter's face and its blade edges at `c`: 0 is open, 1 is shut. */
function draw(face: SVGPathElement, edges: SVGPathElement, c: number) {
  if (c <= 0.002) {
    face.setAttribute("d", "");
    edges.setAttribute("d", "");
    return;
  }
  const { width: w, height: h } = face.ownerSVGElement!.getBoundingClientRect();
  // Radius at which the hexagon's flat sides clear the photo's corners.
  const open = Math.hypot(w, h) / 2 / Math.cos(Math.PI / BLADES) + 4;
  const r = open * (1 - c);
  // The blades turn as they close, like a real aperture.
  const turn = c * (Math.PI / BLADES) - Math.PI / 2;
  const corner = (i: number) => {
    const a = turn + (i * 2 * Math.PI) / BLADES;
    return [w / 2 + r * Math.cos(a), h / 2 + r * Math.sin(a)] as const;
  };
  let hole = "";
  let lines = "";
  for (let i = 0; i < BLADES; i++) {
    const [x, y] = corner(i);
    // Along the side to the next corner; its angle doesn't depend on r, so it holds when shut.
    const side = turn + ((i + 0.5) * 2 * Math.PI) / BLADES + Math.PI / 2;
    hole += `${i ? "L" : "M"}${x} ${y}`;
    lines += `M${x} ${y}L${x - Math.cos(side) * open * 2} ${y - Math.sin(side) * open * 2}`;
  }
  face.setAttribute("d", `M0 0H${w}V${h}H0Z${hole}Z`);
  edges.setAttribute("d", lines);
}

/** `shown` is the look on the photo; `picked` is the one last tapped. */
export function useShutter() {
  const [picked, setPicked] = useState(0);
  const [shown, setShown] = useState(0);
  const face = useRef<SVGPathElement>(null);
  const edges = useRef<SVGPathElement>(null);
  const state = useRef({ closed: 0, closing: false, want: 0, on: 0, frame: 0 });

  useEffect(() => {
    const s = state.current;
    return () => cancelAnimationFrame(s.frame);
  }, []);

  const pick = useCallback((look: number) => {
    const s = state.current;
    if (look === s.want) return;
    s.want = look;
    setPicked(look);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      s.on = look;
      setShown(look);
      return;
    }
    // Already on its way shut: it will open on the newest pick.
    if (s.closing) return;
    s.closing = true;
    cancelAnimationFrame(s.frame);

    const from = s.closed;
    const began = performance.now();
    const step = (now: number) => {
      const t = Math.max(0, now - began);
      if (t < CLOSE_MS) s.closed = from + (1 - from) * easeInOut(t / CLOSE_MS);
      else if (t < CLOSE_MS + HOLD_MS) {
        s.closed = 1;
        if (s.on !== s.want) {
          s.on = s.want;
          setShown(s.want);
        }
      } else {
        // A slow frame can skip the hold, so never open on the old look.
        if (s.closing && s.on !== s.want) {
          s.on = s.want;
          setShown(s.want);
        }
        s.closing = false;
        s.closed = 1 - easeOut(Math.min(1, (t - CLOSE_MS - HOLD_MS) / OPEN_MS));
      }
      if (face.current && edges.current) draw(face.current, edges.current, s.closed);
      if (t < CLOSE_MS + HOLD_MS + OPEN_MS) s.frame = requestAnimationFrame(step);
    };
    s.frame = requestAnimationFrame(step);
  }, []);

  return { picked, shown, pick, face, edges };
}

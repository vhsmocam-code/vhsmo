"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type { Stage } from "@/lib/pdp";
import s from "./pdp.module.css";

type Paint = Pick<Stage, "bg" | "glow">;

const paint = (st: Paint) => ({ background: `radial-gradient(60% 55% at 50% 52%, ${st.glow}, transparent 75%), ${st.bg}` });

/** The colour that follows the camera: a new finish sweeps in over the last one. */
export function Backdrop({ stage }: { stage: Paint }) {
  const [under, setUnder] = useState(stage);
  const first = useRef(stage);
  // Once the sweep has covered everything, it becomes the layer underneath.
  useEffect(() => {
    const t = setTimeout(() => setUnder(stage), 720);
    return () => clearTimeout(t);
  }, [stage]);
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden" style={paint(under)}>
      {stage !== first.current || under !== stage ? (
        <div key={stage.bg} className={cn("absolute inset-0", s.sweep)} style={paint(stage)} />
      ) : null}
    </div>
  );
}

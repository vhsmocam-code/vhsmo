import { cn } from "@/lib/utils";
import s from "./ink.module.css";

/** A marker stroke that draws itself as it appears. `over` adds a dark edge so yellow ink reads on any photo. */
export function Ink({ d, delay = 0, over = false }: { d: string; delay?: number; over?: boolean }) {
  const style = { "--d": `${delay}ms` } as React.CSSProperties;
  return (
    <>
      {over && <path d={d} pathLength={1} className={cn(s.ink, s.under)} style={style} />}
      <path d={d} pathLength={1} className={s.ink} style={style} />
    </>
  );
}

/** Handwriting beside a stroke. Inherits its colour from `color`. */
export function Note({ x, y, r = 0, size = 54, delay = 0, children, className }: {
  x: number; y: number; r?: number; size?: number; delay?: number; children: React.ReactNode; className?: string;
}) {
  return (
    <text
      x={x}
      y={y}
      fontSize={size}
      transform={`rotate(${r} ${x} ${y})`}
      className={cn("font-marker", s.note, className)}
      style={{ "--d": `${delay}ms` } as React.CSSProperties}
    >
      {children}
    </text>
  );
}

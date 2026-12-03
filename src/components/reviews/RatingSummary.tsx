"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReviewSummary } from "@/lib/review-wall";
import { Stars } from "./Stars";

/**
 * The scoreboard, set straight onto the Darkroom like the rest of the chapter:
 * the big number and the write-a-review pill on one side, how the stars split
 * on the other. No box - the section is the surface.
 */
export function RatingSummary({
  summary,
  aside,
  onWrite,
}: {
  summary: ReviewSummary;
  aside: string;
  onWrite: () => void;
}) {
  const reduce = useReducedMotion();

  return (
    <div className="grid gap-8 sm:grid-cols-[auto_1fr] sm:items-center sm:gap-10">
      <div>
        <div className="flex items-end gap-4">
          <p className="display text-[clamp(4rem,7vw,5.5rem)] leading-[0.8] text-kodak">{summary.average.toFixed(1)}</p>
          <div className="pb-1">
            <Stars value={summary.average} size="md" />
            <p className="mt-2 text-sm text-halide/70">
              {summary.count} review{summary.count === 1 ? "" : "s"} · {summary.recommendPct}% would recommend
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onWrite}
          className="mt-7 inline-flex items-center justify-center gap-2 rounded-full bg-kodak px-8 py-3.5 text-base font-bold tracking-tight text-darkroom transition-all duration-300 hover:shadow-[0_0_0_5px_rgba(253,241,0,0.25)] active:scale-[0.98]"
        >
          Write a review
        </button>
        <p className="font-marker mt-3 -rotate-2 pl-2 text-base text-halide/60">{aside} ↑</p>
      </div>

      <ul className="space-y-2" aria-label="Rating breakdown">
        {summary.distribution.map((row) => (
          <li key={row.stars} className="flex items-center gap-3 text-sm">
            <span className="w-7 shrink-0 tabular-nums text-halide/70">{row.stars}★</span>
            <span className="h-2 flex-1 overflow-hidden rounded-full bg-halide/10">
              <motion.span
                className="block h-full rounded-full bg-kodak"
                initial={reduce ? false : { width: 0 }}
                whileInView={{ width: `${row.pct}%` }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                style={reduce ? { width: `${row.pct}%` } : undefined}
              />
            </span>
            <span className="w-6 shrink-0 text-right tabular-nums text-halide/50">{row.count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

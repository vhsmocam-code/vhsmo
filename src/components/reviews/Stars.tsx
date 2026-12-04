import { cn } from "@/lib/utils";

const STAR = "M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9z";

/**
 * A review's own star rating: Kodak stars with a Darkroom outline so they read
 * on paper cards as well as on the dark lightbox. Empty stars are just the
 * outline. Per review only - the wall never averages or counts them.
 */
export function Stars({
  rating,
  className,
  starClassName = "size-4",
  onDark = false,
}: {
  rating: number;
  className?: string;
  starClassName?: string;
  /** On a dark surface the empty stars need a light outline to show. */
  onDark?: boolean;
}) {
  const empty = onDark ? "fill-transparent stroke-halide/40" : "fill-transparent stroke-darkroom/35";
  return (
    <span role="img" aria-label={`${rating} out of 5 stars`} className={cn("inline-flex items-center gap-0.5", className)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <svg key={n} aria-hidden viewBox="0 0 24 24" className={starClassName}>
          <path
            d={STAR}
            className={n <= rating ? "fill-kodak stroke-darkroom" : empty}
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
        </svg>
      ))}
    </span>
  );
}

/** Star picker for the "drop yours" form - a radio group of five stars. */
export function StarInput({
  value,
  onChange,
  labelledBy,
}: {
  value: number;
  onChange: (rating: 1 | 2 | 3 | 4 | 5) => void;
  labelledBy: string;
}) {
  return (
    <div role="radiogroup" aria-labelledby={labelledBy} className="mt-2 flex gap-1">
      {([1, 2, 3, 4, 5] as const).map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} star${n > 1 ? "s" : ""}`}
          onClick={() => onChange(n)}
          className="rounded-md p-0.5 transition-transform focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-darkroom active:scale-90"
        >
          <svg aria-hidden viewBox="0 0 24 24" className="size-8">
            <path
              d={STAR}
              className={n <= value ? "fill-kodak stroke-darkroom" : "fill-transparent stroke-darkroom/40"}
              strokeWidth={1.6}
              strokeLinejoin="round"
            />
          </svg>
        </button>
      ))}
    </div>
  );
}

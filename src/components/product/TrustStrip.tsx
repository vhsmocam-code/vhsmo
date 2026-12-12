import { Marquee } from "@/components/brand/Marquee";
import { trustStrip } from "@/lib/products";

/** The running reassurance band under the hero. The marquee is aria-hidden,
 *  so the same promises are listed once for screen readers. */
// Marquee repeats its text 14 times per loop, and this line is long (five
// promises), so one loop is ~20,000px. 480s keeps it at a readable ~45px/s.
export function TrustStrip() {
  return (
    <div aria-label="Why it's safe to order">
      <Marquee text={`${trustStrip.join("  ✦  ")}  ✦  `} variant="darkroom" duration={480} />
      <ul className="sr-only">
        {trustStrip.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </div>
  );
}

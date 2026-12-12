import { Marquee } from "@/components/brand/Marquee";
import { trustStrip } from "@/lib/products";

/** The running reassurance band under the hero. The marquee is aria-hidden,
 *  so the same promises are listed once for screen readers. */
export function TrustStrip() {
  return (
    <div aria-label="Why it's safe to order">
      <Marquee text={`${trustStrip.join("  ✦  ")}  ✦  `} variant="darkroom" duration={40} />
      <ul className="sr-only">
        {trustStrip.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </div>
  );
}

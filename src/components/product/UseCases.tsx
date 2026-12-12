import { Reveal } from "@/components/brand/Reveal";
import { Sticker } from "@/components/brand/Sticker";
import { ImagePlaceholder } from "@/components/product/ImagePlaceholder";
import { useCases } from "@/lib/products";

/** Where it earns its pocket space - four scenes buyers picture themselves in. */
export function UseCases() {
  return (
    <section id="made-for" aria-label="Made for" className="section paper scroll-mt-20">
      <div className="shell">
        <Reveal>
          <p className="eyebrow text-darkroom/55">Made for</p>
          <h2 className="display mt-4 max-w-3xl text-[clamp(2rem,4vw,3.5rem)] text-darkroom">
            The moments your phone ruins.
          </h2>
        </Reveal>

        <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {useCases.map((u, i) => (
            <Reveal key={u.title} delay={i * 0.06}>
              <li className="bg-overexpose p-2.5 pb-5 shadow-[0.25rem_0.5rem_1.1rem_rgba(31,26,24,0.16)]">
                <ImagePlaceholder
                  shot={u.shot}
                  className="aspect-[4/5] w-full"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                />
                <div className="px-1.5 pt-4">
                  <Sticker size="sm" rotate={i % 2 ? 2 : -2}>
                    {u.title}
                  </Sticker>
                  <p className="mt-3 text-[0.95rem] leading-snug text-darkroom/75">{u.line}</p>
                </div>
              </li>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

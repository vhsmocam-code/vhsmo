import { Check, Minus } from "lucide-react";
import { Reveal } from "@/components/brand/Reveal";
import { comparison } from "@/lib/products";
import { cn } from "@/lib/utils";

function Cell({ value, lead }: { value: string | boolean; lead: boolean }) {
  if (value === true)
    return (
      <span
        className={cn(
          "mx-auto flex size-6 items-center justify-center rounded-full",
          lead ? "bg-darkroom text-kodak" : "bg-darkroom/10 text-darkroom/70",
        )}
      >
        <Check className="size-3.5" strokeWidth={3} aria-label="Yes" />
      </span>
    );
  if (value === false)
    return <Minus className="mx-auto size-4 text-darkroom/30" aria-label="No" />;
  return <span className={lead ? "font-bold text-darkroom" : "text-darkroom/70"}>{value}</span>;
}

/** VHSMO against what buyers actually weigh it against: their phone, or a
 *  roll of film. Generic categories only - no other brands named. */
export function Comparison() {
  const [lead, ...others] = comparison.columns;
  return (
    <section id="compare" aria-label="How VHSMO compares" className="section paper scroll-mt-20">
      <div className="shell">
        <Reveal className="text-center">
          <p className="eyebrow text-darkroom/55">Why not just use…</p>
          <h2 className="display mx-auto mt-4 max-w-3xl text-[clamp(2rem,4vw,3.5rem)] text-darkroom">
            The film feel, without the film bill.
          </h2>
        </Reveal>

        <Reveal className="mx-auto mt-12 max-w-4xl">
          <table className="w-full table-fixed border-collapse text-center text-xs leading-snug sm:text-base">
            <thead>
              <tr>
                <th className="w-[34%] sm:w-[38%]" />
                <th scope="col" className="rounded-t-2xl bg-kodak px-1.5 py-4 font-bold text-darkroom sm:px-3">
                  {lead}
                </th>
                {others.map((c) => (
                  <th key={c} scope="col" className="px-1.5 py-4 font-semibold text-darkroom/60 sm:px-3">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {comparison.rows.map((row, r) => (
                <tr key={row.label} className="border-t border-darkroom/15">
                  <th scope="row" className="py-4 pr-2 text-left font-medium sm:pr-3 text-darkroom/85">
                    {row.label}
                  </th>
                  {row.values.map((v, c) => (
                    <td
                      key={c}
                      className={cn(
                        "px-1.5 py-4 sm:px-3",
                        c === 0 && "bg-kodak/25",
                        c === 0 && r === comparison.rows.length - 1 && "rounded-b-2xl",
                      )}
                    >
                      <Cell value={v} lead={c === 0} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </Reveal>
      </div>
    </section>
  );
}

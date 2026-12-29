import { Check, Minus } from "lucide-react";
import { Rise } from "@/components/setup/Rise";
import { compareRows } from "@/lib/pdp";
import { comparison } from "@/lib/products";
import { cn } from "@/lib/utils";

function Cell({ value, lead }: { value: string | boolean; lead: boolean }) {
  if (value === true) return <Check aria-label="Yes" className={cn("mx-auto", lead ? "size-7 sm:size-9" : "size-6 opacity-70")} strokeWidth={lead ? 3.5 : 2.5} />;
  if (value === false) return <Minus aria-label="No" className="mx-auto size-6 opacity-55" />;
  return <span className={lead ? "display text-[0.9375rem] leading-tight min-[360px]:text-[1.0625rem] sm:text-2xl" : ""}>{value}</span>;
}

/** Against the two things buyers really weigh it against. No other brands named. */
export function Compare() {
  return (
    <section id="compare" aria-labelledby="compare-title" className="scroll-mt-8 paper py-14 sm:py-20">
      <div className="shell">
        <h2 id="compare-title" className="display text-[clamp(2.9rem,7.6vw,6.6rem)] leading-[0.9]">
          The film feel.
          <br />
          <span className="font-marker inline-block -rotate-2 font-normal">Not the film bill.</span>
        </h2>
        <Rise className="mt-12 lg:mt-16">
          <table className="w-full table-fixed border-collapse text-center text-[0.9375rem] leading-snug sm:text-lg">
            <thead>
              <tr>
                <td className="w-[31%] sm:w-[34%]" />
                {comparison.columns.map((c, i) => (
                  <th
                    key={c}
                    scope="col"
                    className={cn(
                      "px-1 align-bottom text-[0.8125rem] font-bold min-[360px]:text-sm sm:px-4 sm:text-lg",
                      i === 0 ? "relative bg-kodak pb-4 pt-5 sm:pt-7" : "pb-4 text-darkroom/75",
                    )}
                  >
                    {i === 0 && <span aria-hidden className="absolute inset-x-0 -top-3 h-3 bg-kodak" />}
                    {i === 0 ? <span className="font-marker inline-block -rotate-3 text-lg font-normal min-[360px]:text-2xl sm:text-4xl">VHSMO</span> : c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {compareRows.map((row) => (
                <tr key={row.label} className="border-t-2 border-darkroom/15">
                  <th scope="row" className="py-4 pr-3 text-left font-semibold sm:py-6">{row.label}</th>
                  {row.values.map((v, i) => (
                    <td key={i} className={cn("px-1.5 py-4 sm:px-4 sm:py-6", i === 0 ? "bg-kodak" : "text-darkroom/80")}>
                      <Cell value={v} lead={i === 0} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </Rise>
      </div>
    </section>
  );
}

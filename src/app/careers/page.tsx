import type { Metadata } from "next";
import Link from "next/link";
import { PhotoChip } from "@/components/careers/PhotoChip";
import { PitchLine } from "@/components/careers/PitchLine";
import { ROLES } from "@/lib/careers";

export const metadata: Metadata = {
  title: "Careers",
  description: "Open roles at VHSMO, the pocket retro camera startup built by Gen Z founders.",
  alternates: { canonical: "/careers" },
  // Remove once applications are saved and the page is linked from the footer.
  robots: { index: false, follow: false },
};

/** Careers: a headline with photos in it, the open roles, then a fill-in-the-blank. */
export default function Page() {
  return (
    <div className="overflow-hidden bg-darkroom text-overexpose">
      <header className="shell pb-10 pt-24 sm:pb-20 sm:pt-32">
        <h1 className="display text-[clamp(2.9rem,12.4vw,11.5rem)] !leading-[0.98]">
          <span className="block whitespace-nowrap">
            Got taste? <PhotoChip src="/vhsmoclicks/eleven.jpg" rotate={-4} delay={0.1} />
          </span>
          <span className="block whitespace-nowrap">
            <PhotoChip src="/vhsmoclicks/eight.jpg" rotate={3} delay={0.25} position="50% 25%" /> Got nerve?
          </span>
          <span className="block whitespace-nowrap text-kodak">
            Get in. <PhotoChip src="/vhsmoclicks/twelve.jpg" rotate={-2} delay={0.4} position="50% 20%" />
          </span>
        </h1>
        <p className="mt-7 max-w-xl text-balance text-lg font-medium leading-snug text-halide sm:mt-10 sm:text-2xl">
          VHSMO is a fast-growing consumer tech startup built by Gen Z founders. We’re hiring.
        </p>
      </header>

      <ul aria-label="Open roles">
        {ROLES.map((role) => (
          <li key={role.slug}>
            <Link
              href={`/careers/${role.slug}`}
              className="group block bg-bluehour py-12 focus-visible:outline-offset-[-6px] sm:py-20"
            >
              <span className="shell block">
                <span className="display block text-balance text-[clamp(3.6rem,11vw,10rem)] !leading-[0.9]">
                  {role.title}
                </span>
                <span className="mt-7 flex flex-col items-start gap-7 sm:mt-12 sm:flex-row sm:items-center sm:justify-between">
                  <span className="max-w-md text-balance text-lg font-semibold leading-snug text-darkroom sm:text-2xl">
                    {role.facts.join(", ")}
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-3 rounded-full bg-darkroom px-8 py-4 text-lg font-bold tracking-tight text-overexpose">
                    See the job
                    <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1.5">
                      →
                    </span>
                  </span>
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <section aria-label="Pitch us a role" className="bg-kodak py-14 text-darkroom sm:py-24">
        <div className="shell">
          <PitchLine />
        </div>
      </section>
    </div>
  );
}

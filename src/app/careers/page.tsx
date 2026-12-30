import type { Metadata } from "next";
import Link from "next/link";
import { Facts } from "@/components/careers/Facts";
import { PitchLine } from "@/components/careers/PitchLine";
import { ROLES } from "@/lib/careers";

export const metadata: Metadata = {
  title: "Careers",
  description: "Open roles at VHSMO, the pocket retro camera startup built by Gen Z founders.",
  alternates: { canonical: "/careers" },
  // Remove once applications are saved and the page is linked from the footer.
  robots: { index: false, follow: false },
};

/** Careers: a plain headline, the open roles, then a fill-in-the-blank. */
export default function Page() {
  return (
    <div className="overflow-hidden bg-darkroom text-overexpose">
      <header className="shell pb-10 pt-24 sm:pb-14 sm:pt-28">
        <h1 className="display text-balance text-[clamp(3.4rem,8.6vw,7.6rem)] !leading-[0.98]">
          Come work{" "}
          <span className="inline-block rounded-[0.12em] bg-kodak px-[0.14em] pb-[0.04em] text-darkroom">with us</span>
        </h1>
        <p className="mt-6 max-w-xl text-balance text-lg font-medium leading-snug text-halide sm:mt-8 sm:text-2xl">
          VHSMO is a fast-growing consumer tech startup built by Gen Z founders. We’re hiring.
        </p>
      </header>

      <ul aria-label="Open roles">
        {ROLES.map((role) => (
          <li key={role.slug}>
            <Link
              href={`/careers/${role.slug}`}
              className="group block bg-bluehour py-11 text-overexpose focus-visible:outline-offset-[-6px] sm:py-16"
            >
              <div className="shell">
                <span className="display block text-balance text-[clamp(3.4rem,8.6vw,7.6rem)] !leading-[0.9]">
                  {role.title}
                </span>
                <div className="mt-7 sm:mt-10">
                  <Facts facts={role.facts} />
                </div>
                <span className="mt-7 inline-flex items-center gap-3 rounded-full bg-kodak px-8 py-4 text-lg font-bold tracking-tight text-darkroom sm:mt-10">
                  See the job
                  <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1.5">
                    →
                  </span>
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>

      <section aria-label="Pitch us a role" className="bg-kodak py-12 text-darkroom sm:py-16">
        <div className="shell">
          <PitchLine />
        </div>
      </section>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Facts } from "@/components/careers/Facts";
import { NextSteps } from "@/components/careers/fields";
import { PitchForm } from "@/components/careers/PitchForm";
import { RoleTabs } from "@/components/careers/RoleTabs";
import { getRole, PITCH, ROLES } from "@/lib/careers";

type Params = { params: Promise<{ slug: string }> };

const PITCH_NEXT = [
  { title: "Pitch", body: "Tell us the job you’d make for yourself." },
  { title: "We read it", body: "Our team looks at your idea and what you’ve made." },
  { title: "We reply", body: "If it’s a fit, we’ll get back to you by email." },
];

export const dynamicParams = false;

export function generateStaticParams() {
  return [...ROLES.map((r) => ({ slug: r.slug })), { slug: PITCH.slug }];
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const role = getRole(slug);
  return {
    title: role?.title ?? PITCH.title,
    description: role ? `VHSMO is hiring: ${role.title}. ${role.facts.map((f) => f.value).join(", ")}.` : PITCH.intro,
    alternates: { canonical: `/careers/${slug}` },
    // Remove once applications are saved.
    robots: { index: false, follow: false },
  };
}

/** One role, or the open pitch: a colour header carried over from the list, then the page's form. */
export default async function Page({ params }: Params) {
  const { slug } = await params;
  const role = getRole(slug);
  if (!role && slug !== PITCH.slug) notFound();

  const back = (
    <Link
      href="/careers"
      className="inline-flex items-center gap-2 py-2 font-semibold underline-offset-4 hover:underline focus-visible:outline-current"
    >
      <ArrowLeft aria-hidden className="size-4" strokeWidth={2.5} />
      All roles
    </Link>
  );

  if (!role) {
    return (
      <div className="bg-kodak text-darkroom">
        <div className="container-px mx-auto grid max-w-6xl gap-7 pb-14 pt-[4.5rem] sm:pt-24 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14 lg:pb-28 lg:pt-28">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            {back}
            <h1 className="display mt-3 text-[clamp(3rem,6vw,5rem)] leading-[0.95]">{PITCH.title}</h1>
            <p className="mt-4 max-w-md text-lg font-medium leading-relaxed">{PITCH.intro}</p>
            <NextSteps steps={PITCH_NEXT} onYellow />
          </aside>
          <PitchForm />
        </div>
      </div>
    );
  }

  return (
    <div className="paper">
      <header className="bg-kodak text-darkroom">
        <div className="shell pb-6 pt-[4.5rem] sm:pb-9 sm:pt-24">
          {back}
          <h1 className="display mt-3 text-balance text-[clamp(3rem,8.6vw,7.6rem)] sm:mt-5">{role.title}</h1>
          <div className="mt-6 sm:mt-9">
            <Facts facts={role.facts} />
          </div>
        </div>
      </header>
      <RoleTabs role={role} />
    </div>
  );
}

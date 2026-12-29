import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PhotoChip } from "@/components/careers/PhotoChip";
import { PitchForm } from "@/components/careers/PitchForm";
import { RoleTabs } from "@/components/careers/RoleTabs";
import { cn } from "@/lib/utils";
import { getRole, PITCH, ROLES } from "@/lib/careers";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return [...ROLES.map((r) => ({ slug: r.slug })), { slug: PITCH.slug }];
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const role = getRole(slug);
  return {
    title: role?.title ?? PITCH.title,
    description: role ? `VHSMO is hiring: ${role.title}. ${role.facts.join(", ")}.` : PITCH.intro,
    alternates: { canonical: `/careers/${slug}` },
    // Remove once applications are saved.
    robots: { index: false, follow: false },
  };
}

/** One role: its title with a photo set into it, then the job and its form. */
export default async function Page({ params }: Params) {
  const { slug } = await params;
  const role = getRole(slug);
  if (!role && slug !== PITCH.slug) notFound();

  const [first, ...rest] = (role?.title ?? PITCH.title).split(" ");

  return (
    <div className={cn("bg-darkroom text-overexpose", !role && "lg:grid lg:grid-cols-2 lg:items-start")}>
      <header className={cn("shell pb-7 pt-20 sm:pb-12 sm:pt-28", !role && "lg:pl-[max(3.5rem,calc((100vw-80rem)/2+3.5rem))]")}>
        <Link
          href="/careers"
          className="inline-flex items-center gap-2 py-2 font-semibold transition-colors hover:text-kodak"
        >
          <ArrowLeft aria-hidden className="size-4" strokeWidth={2.5} />
          All roles
        </Link>
        <h1 className="display mt-4 text-[clamp(3rem,9.6vw,8.5rem)] !leading-[0.95] sm:mt-6">
          {first}{" "}
          <PhotoChip
            src={role?.photo ?? "/vhsmoclicks/eleven.jpg"}
            position={role ? "60% 30%" : "center"}
            rotate={-3}
          />{" "}
          {rest.join(" ")}
        </h1>
        <p className="mt-5 max-w-3xl text-balance text-lg font-medium leading-snug text-halide sm:mt-8 sm:text-2xl">
          {role ? role.facts.join(", ") : PITCH.intro}
        </p>
      </header>

      {role ? (
        <RoleTabs role={role} />
      ) : (
        <div className="shell pb-14 lg:pb-28 lg:pr-[max(3.5rem,calc((100vw-80rem)/2+3.5rem))] lg:pt-32">
          <PitchForm />
        </div>
      )}
    </div>
  );
}

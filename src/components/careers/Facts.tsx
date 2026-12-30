import type { Role } from "@/lib/careers";

/** The role at a glance: four labelled facts, two by two on phones. */
export function Facts({ facts }: { facts: Role["facts"] }) {
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-t-2 border-current pt-4 md:grid-cols-4 md:pt-5">
      {facts.map((f) => (
        <div key={f.label}>
          <dt className="font-semibold sm:text-lg">{f.label}</dt>
          <dd className="mt-0.5 text-balance text-xl font-extrabold leading-tight tracking-tight sm:text-2xl">{f.value}</dd>
        </div>
      ))}
    </dl>
  );
}

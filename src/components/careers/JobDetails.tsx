import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import type { Role } from "@/lib/careers";

function Paragraphs({ list }: { list: string[] }) {
  return (
    <div className="space-y-4">
      {list.map((p) => (
        <p key={p}>{p}</p>
      ))}
    </div>
  );
}

/** The job: the work first and always open, the longer reading folded below. */
export function JobDetails({ role }: { role: Role }) {
  const reading = [
    { title: "About the role", list: role.overview },
    { title: "Who we’re looking for", list: role.lookingFor },
  ];

  return (
    <>
      <p className="text-balance text-2xl font-bold leading-tight tracking-tight sm:text-4xl">
        We don’t care about {role.dontCare}
      </p>
      <p className="mt-4 max-w-2xl leading-relaxed text-darkroom/85 sm:text-lg">{role.statementBody}</p>

      <h2 className="mt-7 text-2xl font-bold tracking-tight sm:mt-14 sm:text-3xl">What you’ll make</h2>
      <dl className="mt-3 sm:mt-5">
        {role.deliverables.map((d) => (
          <div
            key={d.cadence}
            className="grid gap-1.5 border-t border-darkroom/20 py-3 sm:grid-cols-[13rem_1fr] sm:items-baseline sm:gap-6 sm:py-5"
          >
            <dt className="font-marker -rotate-2 justify-self-start bg-kodak px-2 py-0.5 text-lg leading-tight sm:text-2xl">
              {d.cadence}
            </dt>
            <dd className="leading-snug sm:text-lg">{d.work}</dd>
          </div>
        ))}
      </dl>

      <Accordion type="multiple" className="border-t border-darkroom/20">
        {reading.map((s) => (
          <AccordionItem key={s.title} value={s.title} className="border-darkroom/20">
            <AccordionTrigger className="py-5 text-lg font-bold text-darkroom underline-offset-4 hover:underline focus-visible:outline-darkroom sm:text-xl [&>svg]:text-current">
              {s.title}
            </AccordionTrigger>
            <AccordionContent className="pr-0 text-darkroom/85">
              <Paragraphs list={s.list} />
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </>
  );
}

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import type { Role } from "@/lib/careers";
import { PostMonth } from "./PostMonth";

function Paragraphs({ list }: { list: string[] }) {
  return (
    <div className="space-y-4">
      {list.map((p) => (
        <p key={p}>{p}</p>
      ))}
    </div>
  );
}

/** The job, in fold-out sections. */
export function JobDetails({ role }: { role: Role }) {
  const sections = [
    { title: "The role", body: <Paragraphs list={role.overview} /> },
    {
      title: "What you’ll make",
      body: (
        <>
          <dl className="space-y-3">
            {role.deliverables.map((d) => (
              <div key={d.cadence} className="grid gap-0.5 sm:grid-cols-[9rem_1fr] sm:gap-6">
                <dt className="font-semibold text-overexpose">{d.cadence}</dt>
                <dd>{d.work}</dd>
              </div>
            ))}
          </dl>
          <PostMonth className="mt-6 lg:hidden" />
        </>
      ),
    },
    { title: "Who we’re looking for", body: <Paragraphs list={role.lookingFor} /> },
  ];

  return (
    <div className="grid gap-x-16 lg:grid-cols-[1.3fr_1fr]">
      <div>
        <h2 className="display text-balance text-[clamp(1.9rem,4vw,3.5rem)] !leading-none text-overexpose">
          We don’t care about{" "}
          <span className="text-kodak">{role.dontCare}</span>
        </h2>
        <p className="mt-5 leading-relaxed text-halide/85 sm:text-lg">{role.statementBody}</p>

        <Accordion
          type="single"
          collapsible
          defaultValue={sections[0]!.title}
          className="mt-7 border-t border-halide/25"
        >
          {sections.map((s) => (
            <AccordionItem key={s.title} value={s.title} className="border-halide/25">
              <AccordionTrigger className="py-5 text-lg font-bold text-overexpose hover:text-kodak sm:text-xl [&>svg]:text-current">
                {s.title}
              </AccordionTrigger>
              <AccordionContent className="pr-0 text-halide/85">{s.body}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>

      <PostMonth className="mt-3 hidden self-start lg:block" />
    </div>
  );
}

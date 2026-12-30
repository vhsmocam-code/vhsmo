"use client";

import { useEffect, useRef, useState } from "react";
import type { Role } from "@/lib/careers";
import { cn } from "@/lib/utils";
import { ApplicationForm } from "./ApplicationForm";
import { NextSteps, primaryButton } from "./fields";
import { JobDetails } from "./JobDetails";

const TABS = [
  { id: "job", label: "The job" },
  { id: "apply", label: "Apply" },
] as const;

const NEXT = [
  { title: "Apply", body: "Three short steps. Your answers stay put if you go back to read the job." },
  { title: "We review", body: "We expect to shortlist fewer than 20% of applicants." },
  { title: "Interview", body: "If you’re shortlisted, we’ll contact you by email or phone." },
];
type TabId = (typeof TABS)[number]["id"];

/**
 * The job and its form behind two tabs. Both stay mounted so a half-filled
 * form survives a look back at the job. `#apply` links straight to the form.
 */
export function RoleTabs({ role }: { role: Role }) {
  const [tab, setTab] = useState<TabId>("job");
  const topRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Partial<Record<TabId, HTMLButtonElement | null>>>({});

  useEffect(() => {
    const read = () => setTab(window.location.hash === "#apply" ? "apply" : "job");
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  function open(next: TabId) {
    setTab(next);
    window.history.replaceState(null, "", next === "apply" ? "#apply" : window.location.pathname);
    // Already scrolled past the tabs: start the new panel from its top.
    const top = topRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) topRef.current?.scrollIntoView({ block: "start" });
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const next = tab === "job" ? "apply" : "job";
    open(next);
    tabRefs.current[next]?.focus();
  }

  return (
    <div className="text-darkroom">
      <div ref={topRef} className="scroll-mt-16 sm:scroll-mt-20" />
      {/* Folder tabs on the yellow header: the open one is the colour of its panel */}
      <div className="bg-kodak">
        <div role="tablist" aria-label={role.title} onKeyDown={onKeyDown} className="shell flex gap-2">
          {TABS.map((t) => (
            <button
              key={t.id}
              ref={(el) => {
                tabRefs.current[t.id] = el;
              }}
              type="button"
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={tab === t.id}
              aria-controls={`panel-${t.id}`}
              tabIndex={tab === t.id ? 0 : -1}
              onClick={() => open(t.id)}
              className={cn(
                "flex-1 rounded-t-2xl px-8 py-3.5 text-lg font-bold tracking-tight transition-colors focus-visible:-outline-offset-4 focus-visible:outline-current sm:flex-none sm:px-10 sm:py-4",
                tab !== t.id
                  ? "bg-darkroom/10 text-darkroom hover:bg-darkroom/20"
                  : t.id === "apply"
                    ? "bg-bluehour text-overexpose"
                    : "bg-halide text-darkroom",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div role="tabpanel" id="panel-job" aria-labelledby="tab-job" hidden={tab !== "job"}>
        <div className="shell pb-14 pt-7 sm:pt-10 lg:pb-28">
          <div className="lg:grid lg:grid-cols-[1fr_21rem] lg:items-start lg:gap-20">
            <div>
              <JobDetails role={role} />
            </div>
            <aside className="sticky top-28 hidden rounded-3xl bg-kodak p-7 lg:block">
              <h2 className="text-xl font-bold tracking-tight">Before you apply</h2>
              <p className="mt-3 leading-relaxed">{role.beforeYouApply[0]}</p>
              <button type="button" onClick={() => open("apply")} className="mt-6 w-full rounded-full bg-darkroom px-8 py-3.5 font-bold tracking-tight text-overexpose transition-colors hover:bg-darkroom-deep focus-visible:outline-darkroom">
                Apply for this role
              </button>
            </aside>
          </div>
          {/* Phones and tablets: always within thumb reach */}
          <div className="sticky bottom-0 -mx-4 mt-2 bg-gradient-to-t from-halide from-70% to-transparent px-4 pb-4 pt-6 lg:hidden">
            <button type="button" onClick={() => open("apply")} className={primaryButton}>
              Apply for this role
            </button>
          </div>
        </div>
      </div>

      {/* The form, laid out like /write-review */}
      <div
        role="tabpanel"
        id="panel-apply"
        aria-labelledby="tab-apply"
        hidden={tab !== "apply"}
        className="bg-bluehour"
      >
        <div className="shell grid pb-14 pt-6 sm:pt-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14 lg:pb-28 lg:pt-14">
          <aside className="hidden text-overexpose lg:sticky lg:top-28 lg:block lg:self-start">
            <h2 className="display text-[clamp(2.4rem,5vw,4rem)] leading-[0.95]">
              Tell us about{" "}
              <span className="inline-block rounded-lg bg-kodak px-3 py-0.5 text-darkroom shadow-[0.15rem_0.25rem_0_rgba(0,0,0,0.3)]">
                you
              </span>
            </h2>
            <p className="mt-5 max-w-md text-lg font-medium leading-relaxed">{role.beforeYouApply[1]}</p>
            <NextSteps steps={NEXT} />
          </aside>
          <ApplicationForm role={role} />
        </div>
      </div>
    </div>
  );
}

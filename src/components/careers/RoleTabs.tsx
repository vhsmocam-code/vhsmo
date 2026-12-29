"use client";

import { useEffect, useRef, useState } from "react";
import { Scribble } from "@/components/brand/Scribble";
import type { Role } from "@/lib/careers";
import { cn } from "@/lib/utils";
import { ApplicationForm } from "./ApplicationForm";
import { primaryButton } from "./fields";
import { JobDetails } from "./JobDetails";

const TABS = [
  { id: "job", label: "The job" },
  { id: "apply", label: "Apply" },
] as const;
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
    <div className="bg-darkroom text-halide">
      <div ref={topRef} className="scroll-mt-16 sm:scroll-mt-20" />
      <div className="sticky top-16 z-30 bg-darkroom sm:top-20">
        <div className="shell">
          <div
            role="tablist"
            aria-label={role.title}
            onKeyDown={onKeyDown}
            className="flex gap-8 border-b border-halide/20"
          >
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
                  "relative py-3.5 text-lg font-bold transition-colors",
                  tab === t.id ? "text-overexpose" : "text-halide/70 hover:text-overexpose",
                )}
              >
                {t.label}
                {tab === t.id && <Scribble className="absolute -bottom-1 left-0 h-2 w-full" />}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="shell pb-14 pt-7 sm:pt-10 lg:pb-28">
        <div role="tabpanel" id="panel-job" aria-labelledby="tab-job" hidden={tab !== "job"}>
          <JobDetails role={role} />
          <div className="sticky bottom-0 mt-6 bg-darkroom pb-4 pt-3 sm:static sm:mt-10 sm:max-w-xs sm:p-0">
            <button type="button" onClick={() => open("apply")} className={primaryButton}>
              Apply for this role
            </button>
          </div>
        </div>

        <div role="tabpanel" id="panel-apply" aria-labelledby="tab-apply" hidden={tab !== "apply"}>
          <div className="grid lg:grid-cols-[1.4fr_1fr] lg:gap-16">
            <ApplicationForm role={role} />
            <aside className="hidden lg:block">
              <h2 className="text-2xl font-bold tracking-tight text-overexpose">Before you apply</h2>
              <div className="mt-4 space-y-4 leading-relaxed text-halide/85">
                {role.beforeYouApply.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}

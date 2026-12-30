"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PITCH } from "@/lib/careers";

/** "Hire me as your ____": the visitor names a job and lands on the pitch form. */
export function PitchLine() {
  const router = useRouter();
  const [job, setJob] = useState("");
  const [example, setExample] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setExample((i) => (i + 1) % PITCH.examples.length), 1800);
    return () => clearInterval(timer);
  }, []);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const as = job.trim();
    router.push(`/careers/${PITCH.slug}${as ? `?as=${encodeURIComponent(as)}` : ""}`);
  }

  return (
    <form onSubmit={submit}>
      <label htmlFor="pitch-job" className="display block text-[clamp(2.2rem,5vw,4.5rem)]">
        Hire me as your
      </label>
      <input
        id="pitch-job"
        value={job}
        onChange={(e) => setJob(e.target.value)}
        placeholder={PITCH.examples[example]}
        maxLength={40}
        autoComplete="off"
        className="font-marker mt-2 block w-full border-b-4 border-darkroom bg-transparent py-2 text-[clamp(1.8rem,4.4vw,4rem)] leading-tight text-darkroom outline-none placeholder:text-darkroom/60 focus-visible:border-overexpose sm:border-b-[5px]"
      />
      <div className="mt-6 flex flex-col items-start gap-5 sm:mt-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-md text-balance text-lg font-semibold leading-snug">
          Can’t see your job up there? Type it in and make your case.
        </p>
        <button
          type="submit"
          className="rounded-full bg-darkroom px-8 py-4 text-lg font-bold tracking-tight text-overexpose transition-colors hover:bg-darkroom-deep"
        >
          Pitch it
        </button>
      </div>
    </form>
  );
}

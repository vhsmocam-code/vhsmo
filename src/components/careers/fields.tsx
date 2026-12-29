"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { Check } from "lucide-react";
import { ANSWER_MAX } from "@/lib/careers";
import { cn } from "@/lib/utils";

/** 16px text everywhere: smaller makes iOS Safari zoom in on focus. */
export const control =
  "w-full rounded-xl border-2 border-darkroom/20 bg-overexpose px-4 py-2.5 text-base text-darkroom outline-none transition-colors placeholder:text-darkroom/55 hover:border-darkroom/40 focus:border-bluehour";

/** The white form panel, as on /write-review. */
export const formCard =
  "rounded-3xl bg-overexpose text-darkroom px-5 py-6 shadow-[0_1px_2px_rgba(31,26,24,0.05),0_1rem_2.5rem_-1.5rem_rgba(31,26,24,0.35)] sm:px-9 sm:py-9";

export const primaryButton =
  "w-full rounded-full bg-kodak px-8 py-3.5 font-bold tracking-tight text-darkroom shadow-[0_0.3rem_0_rgba(31,26,24,0.9)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_0.45rem_0_rgba(31,26,24,0.9)] focus-visible:outline-darkroom active:translate-y-[0.2rem] active:shadow-[0_0.1rem_0_rgba(31,26,24,0.9)] disabled:pointer-events-none disabled:opacity-70";

type BoundProps = {
  id: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  "aria-invalid": boolean;
  "aria-describedby"?: string;
  className: string;
};

/** Props shared by every text input and textarea. */
export function bindField(
  name: string,
  value: string,
  onValue: (value: string) => void,
  error?: string,
  hasHint = false,
): BoundProps {
  const describedBy = [hasHint && `ap-${name}-hint`, error && `ap-${name}-error`].filter(Boolean).join(" ");
  return {
    id: `ap-${name}`,
    value,
    onChange: (e) => onValue(e.target.value),
    "aria-invalid": !!error,
    "aria-describedby": describedBy || undefined,
    className: cn(control, error && "border-red-700"),
  };
}

/** Label, optional hint, control, then the error or a character count. */
export function Field({
  name,
  label,
  hint,
  optional,
  error,
  count = 0,
  children,
}: {
  name: string;
  label: string;
  hint?: string;
  optional?: boolean;
  error?: string;
  count?: number;
  children: React.ReactNode;
}) {
  const nearLimit = count > ANSWER_MAX * 0.8;
  return (
    <div data-invalid={!!error}>
      <label htmlFor={`ap-${name}`} className="block font-bold leading-snug">
        {label}
        {optional && <span className="font-normal text-darkroom/70"> (optional)</span>}
      </label>
      {hint && (
        <p id={`ap-${name}-hint`} className="mt-1 text-sm leading-relaxed text-darkroom/75">
          {hint}
        </p>
      )}
      <div className="mt-2">{children}</div>
      {(error || nearLimit) && (
        <div className="mt-1.5 flex justify-between gap-4 text-sm">
          <p id={`ap-${name}-error`} className="font-medium text-red-700">
            {error}
          </p>
          {nearLimit && (
            <p className="shrink-0 tabular-nums text-darkroom/75">
              {count}/{ANSWER_MAX}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

/** Bring the first field with an error into view and put the cursor in it. */
export function focusFirstError(form: HTMLFormElement | null) {
  requestAnimationFrame(() => {
    const first = form?.querySelector("[data-invalid='true']");
    first?.scrollIntoView({ block: "center" });
    first?.querySelector<HTMLElement>("input, textarea")?.focus({ preventScroll: true });
  });
}

export function PrivacyNote() {
  return (
    <p className="text-sm leading-relaxed text-darkroom/75">
      We use these details only to review your application. See our{" "}
      <Link href="/legal/privacy" className="font-semibold text-darkroom underline underline-offset-2">
        Privacy Policy
      </Link>
      .
    </p>
  );
}

export function FormError({ message }: { message: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
      {message}
    </p>
  );
}

/** The confirmation that replaces a form once it is sent. */
export function Received({ title, children }: { title: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.scrollIntoView({ block: "center" });
    ref.current?.focus({ preventScroll: true });
  }, []);
  return (
    <div ref={ref} tabIndex={-1} className={cn(formCard, "!py-14 text-center outline-none")}>
      <span className="mx-auto grid size-16 place-items-center rounded-full bg-kodak">
        <Check className="size-8" strokeWidth={3} aria-hidden />
      </span>
      <h2 className="display mt-6 text-4xl">{title}</h2>
      <p className="mx-auto mt-4 max-w-sm leading-relaxed text-darkroom/80">{children}</p>
      <Link href="/careers" className="mt-6 inline-block font-bold underline underline-offset-4">
        Back to all roles
      </Link>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { Check } from "lucide-react";
import { fieldCard, fieldControl, fieldLabel } from "@/components/address/styles";
import { ANSWER_MAX } from "@/lib/careers";
import { cn } from "@/lib/utils";

/** The white form panel, as on /write-review. */
export const formCard =
  "rounded-[2rem] bg-overexpose px-5 py-8 text-darkroom shadow-[0_1.4rem_3rem_rgba(0,0,0,0.3)] sm:px-9 sm:py-10";

const errorText = "mt-2 pl-1 text-sm font-medium text-red-700";
const box = (error?: string) => cn(fieldCard, "block cursor-text !bg-halide/40", error && "!border-red-600/50");

export const primaryButton =
  "w-full rounded-full bg-kodak px-8 py-4 font-bold tracking-tight text-darkroom shadow-[0_0.3rem_0_rgba(31,26,24,0.9)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_0.45rem_0_rgba(31,26,24,0.9)] focus-visible:outline-darkroom active:translate-y-[0.2rem] active:shadow-[0_0.1rem_0_rgba(31,26,24,0.9)] disabled:pointer-events-none disabled:opacity-70";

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
    className: cn(fieldControl, "placeholder:text-darkroom/50"),
  };
}

/** A numbered question: dark chip and title over its controls. */
export function Question({
  n,
  title,
  htmlFor,
  optional,
  children,
}: {
  n: number;
  title: string;
  /** Set when the title is the label of a single control. */
  htmlFor?: string;
  optional?: boolean;
  children: React.ReactNode;
}) {
  const Title = htmlFor ? "label" : "h3";
  return (
    <section>
      <div className="mb-3 flex items-start gap-3">
        <span
          aria-hidden
          className="grid size-7 shrink-0 place-items-center rounded-full bg-darkroom text-xs font-bold text-kodak"
        >
          {n}
        </span>
        <Title htmlFor={htmlFor} className="pt-0.5 font-bold leading-snug tracking-tight">
          {title}{" "}
          {optional && (
            <span className="inline-block rounded-full bg-darkroom/[0.07] px-2.5 py-0.5 text-[0.7rem] font-semibold tracking-normal text-darkroom/70">
              Optional
            </span>
          )}
        </Title>
      </div>
      {children}
    </section>
  );
}

/** A short answer: the label sits inside the box, as on the review form. */
export function Field({
  name,
  label,
  error,
  children,
}: {
  name: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div data-invalid={!!error}>
      <label htmlFor={`ap-${name}`} className={box(error)}>
        <span className={cn(fieldLabel, "text-darkroom/65")}>{label}</span>
        <span className="mt-1 block">{children}</span>
      </label>
      {error && (
        <p id={`ap-${name}-error`} className={errorText}>
          {error}
        </p>
      )}
    </div>
  );
}

/** A numbered question with one written answer and a character count. */
export function LongAnswer({
  n,
  name,
  title,
  hint,
  optional,
  error,
  count,
  children,
}: {
  n: number;
  name: string;
  title: string;
  hint?: string;
  optional?: boolean;
  error?: string;
  count: number;
  children: React.ReactNode;
}) {
  return (
    <Question n={n} title={title} htmlFor={`ap-${name}`} optional={optional}>
      <div data-invalid={!!error}>
        {hint && (
          <p id={`ap-${name}-hint`} className="-mt-1 mb-3 text-sm leading-relaxed text-darkroom/70">
            {hint}
          </p>
        )}
        <label htmlFor={`ap-${name}`} className={box(error)}>
          {children}
        </label>
        <div className="mt-2 flex justify-between gap-3 px-1 text-sm">
          <span id={`ap-${name}-error`} className="font-medium">
            {error && <span className="text-red-700">{error}</span>}
          </span>
          <span className="tabular-nums text-darkroom/60">
            {count}/{ANSWER_MAX}
          </span>
        </div>
      </div>
    </Question>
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

/** The dark panel above the send button. */
export function Notice({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-darkroom p-5 text-sm leading-relaxed text-halide/85 sm:p-6">
      <p className="font-bold uppercase tracking-[0.12em] text-kodak">{title}</p>
      {children && <p className="mt-3">{children}</p>}
      <p className="mt-3">
        We use these details only to review your application. See our{" "}
        <Link href="/legal/privacy" className="font-semibold text-halide underline underline-offset-2">
          Privacy Policy
        </Link>
        .
      </p>
    </div>
  );
}

/** What happens after sending: the numbered list beside the form. */
export function NextSteps({ steps, onYellow }: { steps: { title: string; body: string }[]; onYellow?: boolean }) {
  return (
    <ol className="mt-8 hidden space-y-5 lg:block">
      {steps.map((s, i) => (
        <li key={s.title} className="flex gap-4">
          <span
            className={cn(
              "grid size-9 shrink-0 place-items-center rounded-full text-sm font-bold",
              onYellow ? "bg-darkroom text-kodak" : "bg-kodak text-darkroom",
            )}
          >
            {i + 1}
          </span>
          <div>
            <p className="text-lg font-bold">{s.title}</p>
            <p className="mt-0.5 leading-relaxed">{s.body}</p>
          </div>
        </li>
      ))}
    </ol>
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
    <div ref={ref} tabIndex={-1} className={cn(formCard, "self-start !py-14 text-center outline-none")}>
      <span className="mx-auto grid size-16 place-items-center rounded-full bg-kodak">
        <Check className="size-8" strokeWidth={3} aria-hidden />
      </span>
      <h2 className="display mt-6 text-4xl">{title}</h2>
      <p className="mx-auto mt-4 max-w-sm leading-relaxed text-darkroom/75">{children}</p>
      <Link href="/careers" className={cn(primaryButton, "mt-8 inline-block w-auto")}>
        Back to all roles
      </Link>
    </div>
  );
}

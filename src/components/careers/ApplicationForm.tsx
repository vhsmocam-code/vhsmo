"use client";

import { useEffect, useRef, useState } from "react";
import {
  COUNTRY_CODES,
  CountryCodeSelect,
  DEFAULT_COUNTRY,
} from "@/components/layout/CountryCodeSelect";
import {
  ANSWER_MAX,
  APPLICATION_STEPS,
  GENDERS,
  sendApplication,
  validateApplication,
  type ApplicationErrors,
  type ApplicationValues,
  type Role,
} from "@/lib/careers";
import { cn } from "@/lib/utils";
import {
  bindField,
  Field,
  focusFirstError,
  FormError,
  formCard,
  LongAnswer,
  Notice,
  primaryButton,
  Question,
  Received,
} from "./fields";

const EMPTY: ApplicationValues = {
  name: "",
  country: DEFAULT_COUNTRY.isoCode,
  dial: DEFAULT_COUNTRY.dial,
  phone: "",
  email: "",
  gender: "",
  genderOther: "",
  age: "",
  occupation: "",
  why: "",
  edge: "",
  experience: "",
  links: "",
  anythingElse: "",
};

/** The application for one role, in three short steps. */
export function ApplicationForm({ role }: { role: Role }) {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<ApplicationErrors>({});
  const [step, setStep] = useState(0);
  const [formError, setFormError] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const shownStep = useRef(0);

  // A new step starts at its top, with the heading read out.
  useEffect(() => {
    if (shownStep.current === step) return;
    shownStep.current = step;
    formRef.current?.scrollIntoView({ block: "start" });
    headingRef.current?.focus({ preventScroll: true });
  }, [step]);

  const current = APPLICATION_STEPS[step]!;
  const last = step === APPLICATION_STEPS.length - 1;

  function set(name: keyof ApplicationValues, value: string) {
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((e) => ({ ...e, [name]: undefined }));
  }

  const bind = (name: keyof ApplicationValues, hasHint = false) =>
    bindField(name, values[name], (value) => set(name, value), errors[name], hasHint);

  const long = (name: keyof ApplicationValues, hasHint = false) => {
    const bound = bind(name, hasHint);
    return { ...bound, maxLength: ANSWER_MAX, className: cn(bound.className, "block resize-none") };
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (sending) return;
    const all = validateApplication(values);
    const here = Object.fromEntries(
      Object.entries(all).filter(([name]) => current.fields.includes(name as keyof ApplicationValues)),
    );
    setErrors(here);
    setFormError("");
    if (Object.keys(here).length) {
      focusFirstError(formRef.current);
      return;
    }
    if (!last) {
      setStep(step + 1);
      return;
    }
    setSending(true);
    try {
      await sendApplication(values);
      setDone(true);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSending(false);
    }
  }

  if (done) {
    return (
      <Received title="Application received">
        Thanks for applying to be our {role.title}. If you’re shortlisted, we’ll contact you by email or phone to set up
        an interview.
      </Received>
    );
  }

  const country = COUNTRY_CODES.find((c) => c.isoCode === values.country) ?? DEFAULT_COUNTRY;

  return (
    <form
      ref={formRef}
      onSubmit={submit}
      noValidate
      aria-label={`Apply: ${role.title}`}
      className={cn(formCard, "scroll-mt-20 sm:scroll-mt-24")}
    >
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="flex items-baseline justify-between gap-4 outline-none"
      >
        <span className="text-2xl font-bold tracking-tight">{current.title}</span>
        <span className="shrink-0 text-sm font-medium text-darkroom/70">
          Step {step + 1} of {APPLICATION_STEPS.length}
        </span>
      </h2>
      <div aria-hidden className="mt-3 h-1 overflow-hidden rounded-full bg-darkroom/10">
        <div
          className="h-full rounded-full bg-kodak transition-[width] duration-500 ease-[var(--ease-out-expo)]"
          style={{ width: `${((step + 1) / APPLICATION_STEPS.length) * 100}%` }}
        />
      </div>

      {step === 0 && (
        <div className="mt-7 space-y-8">
          <Question n={1} title="How do we reach you?">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field name="name" label="Name" error={errors.name}>
                <input {...bind("name")} autoComplete="name" placeholder="Your full name" />
              </Field>
              <Field name="email" label="Email address" error={errors.email}>
                <input {...bind("email")} type="email" autoComplete="email" placeholder="you@example.com" />
              </Field>
              <div className="grid grid-cols-[auto_1fr] gap-2 sm:col-span-2 [&>div>button]:h-[4.25rem] [&>div>button]:bg-halide/40 md:[&>div>button]:h-16">
                <CountryCodeSelect
                  value={country}
                  onChange={(c) => {
                    setValues((v) => ({ ...v, country: c.isoCode, dial: c.dial }));
                    setErrors((e) => ({ ...e, phone: undefined }));
                  }}
                />
                <Field name="phone" label="Phone number" error={errors.phone}>
                  <input {...bind("phone")} type="tel" autoComplete="tel-national" placeholder="98765 43210" />
                </Field>
              </div>
            </div>
          </Question>

          <Question n={2} title="A little about you">
            <div className="grid gap-4">
              <fieldset data-invalid={!!errors.gender} aria-describedby={errors.gender ? "ap-gender-error" : undefined}>
                <legend className="sr-only">Gender</legend>
                <div className="flex flex-wrap gap-2.5">
                  {GENDERS.map((g) => (
                    <label
                      key={g}
                      className={cn(
                        "cursor-pointer rounded-full border-2 px-4 py-2 text-sm font-semibold transition-all duration-200 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-bluehour",
                        values.gender === g
                          ? "border-darkroom bg-darkroom text-overexpose shadow-[0_0.2rem_0_rgba(253,241,0,1)]"
                          : "border-darkroom/12 bg-halide/40 hover:border-darkroom/40",
                        errors.gender && "border-red-600/50",
                      )}
                    >
                      <input
                        type="radio"
                        name="gender"
                        value={g}
                        checked={values.gender === g}
                        onChange={() => set("gender", g)}
                        className="sr-only"
                      />
                      {g}
                    </label>
                  ))}
                </div>
                {errors.gender && (
                  <p id="ap-gender-error" className="mt-2 pl-1 text-sm font-medium text-red-700">
                    {errors.gender}
                  </p>
                )}
              </fieldset>

              {values.gender === "Other" && (
                <Field name="genderOther" label="Describe your gender (optional)">
                  <input {...bind("genderOther")} maxLength={60} />
                </Field>
              )}

              <div className="grid grid-cols-[5.5rem_1fr] gap-4">
                <Field name="age" label="Age" error={errors.age}>
                  <input {...bind("age")} inputMode="numeric" maxLength={2} />
                </Field>
                <Field name="occupation" label="Study or work" error={errors.occupation}>
                  <input {...bind("occupation")} maxLength={200} placeholder="What you do now" />
                </Field>
              </div>
            </div>
          </Question>
        </div>
      )}

      {step === 1 && (
        <div className="mt-7 space-y-7">
          <LongAnswer
            n={3}
            name="why"
            title="Why do you want to work with VHSMO?"
            error={errors.why}
            count={values.why.length}
          >
            <textarea {...long("why")} rows={5} />
          </LongAnswer>
          <LongAnswer
            n={4}
            name="edge"
            title="What is something about you that would give you an edge over other applicants?"
            error={errors.edge}
            count={values.edge.length}
          >
            <textarea {...long("edge")} rows={5} />
          </LongAnswer>
        </div>
      )}

      {step === 2 && (
        <div className="mt-7 space-y-7">
          <LongAnswer
            n={5}
            name="experience"
            title="Do you have any professional or personal experiences that show your skills and suitability for this role?"
            hint="If yes, please explain."
            error={errors.experience}
            count={values.experience.length}
          >
            <textarea {...long("experience", true)} rows={4} />
          </LongAnswer>
          <LongAnswer
            n={6}
            name="links"
            title="Share social media content or creative projects that boost your fit for VHSMO"
            hint="Links, descriptions, your portfolio or LinkedIn. Write N/A if you have none."
            error={errors.links}
            count={values.links.length}
          >
            <textarea {...long("links", true)} rows={3} />
          </LongAnswer>
          <LongAnswer
            n={7}
            name="anythingElse"
            title="Anything else you’d like us to know, or questions for us?"
            optional
            count={values.anythingElse.length}
          >
            <textarea {...long("anythingElse")} rows={2} />
          </LongAnswer>
          <Notice title="Before you send">
            We expect to shortlist fewer than 20% of applicants, so make sure this genuinely reflects who you are.
          </Notice>
        </div>
      )}

      <div className="mt-7 grid gap-4">
        <FormError message={formError} />
        <div className="flex items-center gap-3">
          {step > 0 && (
            <button
              type="button"
              disabled={sending}
              onClick={() => {
                setErrors({});
                setFormError("");
                setStep(step - 1);
              }}
              className="rounded-full border-2 border-darkroom px-6 py-3 font-bold transition-colors hover:bg-darkroom hover:text-overexpose focus-visible:outline-darkroom"
            >
              Back
            </button>
          )}
          <button type="submit" disabled={sending} className={primaryButton}>
            {last ? (sending ? "Sending…" : "Send application") : `Next: ${APPLICATION_STEPS[step + 1]!.title}`}
          </button>
        </div>
      </div>
    </form>
  );
}

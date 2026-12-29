"use client";

import { useEffect, useRef, useState } from "react";
import { ANSWER_MAX, sendApplication, validatePitch, type PitchErrors, type PitchValues } from "@/lib/careers";
import { cn } from "@/lib/utils";
import { bindField, Field, focusFirstError, formCard, FormError, primaryButton, PrivacyNote, Received } from "./fields";

/** The open application: four questions on one screen. */
export function PitchForm() {
  const [values, setValues] = useState<PitchValues>({ name: "", email: "", idea: "", links: "" });
  const [errors, setErrors] = useState<PitchErrors>({});
  const [formError, setFormError] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  // The job typed into "Hire me as your ____" on the careers page.
  useEffect(() => {
    const as = new URLSearchParams(window.location.search).get("as")?.trim().slice(0, 40);
    if (as) setValues((v) => (v.idea ? v : { ...v, idea: `Hire me as your ${as}. ` }));
  }, []);

  const bind = (name: keyof PitchValues) =>
    bindField(
      name,
      values[name],
      (value) => {
        setValues((v) => ({ ...v, [name]: value }));
        setErrors((e) => ({ ...e, [name]: undefined }));
      },
      errors[name],
    );

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (sending) return;
    const next = validatePitch(values);
    setErrors(next);
    setFormError("");
    if (Object.keys(next).length) {
      focusFirstError(formRef.current);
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
    return <Received title="Pitch received">Thanks for pitching us. If it’s a fit, we’ll get back to you by email.</Received>;
  }

  return (
    <form ref={formRef} onSubmit={submit} noValidate aria-label="Pitch us" className={cn(formCard, "grid gap-5")}>
      <Field name="name" label="Name" error={errors.name}>
        <input {...bind("name")} autoComplete="name" />
      </Field>
      <Field name="email" label="Email address" error={errors.email}>
        <input {...bind("email")} type="email" autoComplete="email" />
      </Field>
      <Field name="idea" label="What would you do at VHSMO?" error={errors.idea} count={values.idea.length}>
        <textarea {...bind("idea")} rows={5} maxLength={ANSWER_MAX} />
      </Field>
      <Field name="links" label="Links to things you’ve made" optional count={values.links.length}>
        <textarea {...bind("links")} rows={2} maxLength={ANSWER_MAX} />
      </Field>
      <PrivacyNote />
      <FormError message={formError} />
      <button type="submit" disabled={sending} className={primaryButton}>
        {sending ? "Sending…" : "Send pitch"}
      </button>
    </form>
  );
}

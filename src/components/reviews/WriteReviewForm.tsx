"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Check, Film, ImagePlus, Lock, X } from "lucide-react";
import { FINISHES, type WallFinish } from "@/lib/review-wall";
import {
  ALLOW_VIDEO,
  CONSENT_TEXT,
  MEDIA_WORD,
  PHOTO_TYPE,
  POSTER_TYPE,
  REVIEW_LIMITS,
  VIDEO_TYPES,
  validateReview,
  type SubmittedMedia,
  type UploadRequest,
} from "@/lib/review-submission";
import { captureVideoPoster, prepareImage, uploadToSlot } from "@/lib/review-media";
import { cn } from "@/lib/utils";
import { fieldCard, fieldControl, fieldLabel } from "@/components/address/styles";
import { StarInput } from "./Stars";

const MAX_FILES = REVIEW_LIMITS.maxFiles;
const MAX_IMAGE_MB = REVIEW_LIMITS.imageMb;
const MAX_VIDEO_MB = REVIEW_LIMITS.videoMb;
const QUOTE_MAX = REVIEW_LIMITS.quoteMax;

type Errors = Partial<Record<"rating" | "quote" | "finish" | "handle" | "email" | "consent" | "media", string>>;

const RATING_WORDS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

/** Swatch behind each finish chip, so the choice reads at a glance. */
const FINISH_DOT: Record<WallFinish, string> = {
  "Baby Pink": "bg-[#f4b6c9]",
  "Cosmic Black": "bg-darkroom-deep",
  "Cherry Red": "bg-[#d62a3f]",
};

const errorText = "mt-2 pl-1 text-sm font-medium text-red-700";
/** The site's primary CTA - PurchasePanel's kodak pill. */
const pill =
  "flex w-full items-center justify-center gap-2 rounded-full bg-kodak px-8 py-4 text-base font-bold tracking-tight text-darkroom shadow-[0_0.3rem_0_rgba(31,26,24,0.9)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_0.45rem_0_rgba(31,26,24,0.9)] active:translate-y-[0.2rem] active:shadow-[0_0.1rem_0_rgba(31,26,24,0.9)]";

/** A numbered step: dark chip + title (+ optional tag) over the controls. */
function Step({
  n,
  title,
  hint,
  children,
  id,
}: {
  n: number;
  title: string;
  hint?: string;
  children: React.ReactNode;
  id?: string;
}) {
  return (
    <section aria-labelledby={id}>
      <div className="mb-3 flex items-center gap-3">
        <span
          aria-hidden
          className="grid size-7 shrink-0 place-items-center rounded-full bg-darkroom text-xs font-bold text-kodak"
        >
          {n}
        </span>
        <h2 id={id} className="text-base font-bold tracking-tight text-darkroom">
          {title}
        </h2>
        {hint && (
          <span className="rounded-full bg-darkroom/[0.07] px-2.5 py-0.5 text-[0.7rem] font-semibold text-darkroom/60">
            {hint}
          </span>
        )}
      </div>
      {children}
    </section>
  );
}

/**
 * The review form on its own page (/write-review): rating, review, photos or a
 * video, finish, who they are, and a plain notice that it may be published.
 * Photos/videos go straight to S3 through presigned slots (/api/reviews/upload-urls),
 * then /api/reviews saves the review as `pending` in Supabase for approval.
 */
export function WriteReviewForm() {
  const [rating, setRating] = useState(0);
  const [quote, setQuote] = useState("");
  const [finish, setFinish] = useState<WallFinish | "">("");
  const [handle, setHandle] = useState("");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState(false);
  const [website, setWebsite] = useState(""); // honeypot
  const [sending, setSending] = useState<string | null>(null); // progress text while busy
  const [formError, setFormError] = useState("");

  // Object URLs for the previews, revoked when the file list changes.
  const previews = useMemo(
    () => files.map((f) => ({ file: f, url: URL.createObjectURL(f), video: f.type.startsWith("video/") })),
    [files],
  );
  useEffect(() => () => previews.forEach((p) => URL.revokeObjectURL(p.url)), [previews]);

  function addFiles(list: FileList | null) {
    if (!list) return;
    let next = [...files];
    let problem = "";
    for (const f of Array.from(list)) {
      const isVideo = f.type.startsWith("video/");
      const isImage = f.type.startsWith("image/");
      if (isVideo && !ALLOW_VIDEO) problem = "Videos aren't accepted right now. Please add photos.";
      else if (!isVideo && !isImage) problem = ALLOW_VIDEO ? "Only photos and videos can be uploaded." : "Only photos can be uploaded.";
      else if (next.length >= MAX_FILES) problem = `You can add up to ${MAX_FILES} files.`;
      else if (isVideo && next.some((x) => x.type.startsWith("video/"))) problem = "Please add one video only.";
      else if (isVideo && f.size > MAX_VIDEO_MB * 1024 * 1024) problem = `Videos must be under ${MAX_VIDEO_MB} MB.`;
      else if (isImage && f.size > MAX_IMAGE_MB * 1024 * 1024) problem = `Photos must be under ${MAX_IMAGE_MB} MB.`;
      else next = [...next, f];
    }
    setFiles(next);
    setErrors((e) => ({ ...e, media: problem || undefined }));
  }

  /** Upload every file to S3, then save the review. Throws a user-facing Error. */
  async function send() {
    let media: SubmittedMedia[] = [];
    let submissionId = "";

    if (files.length) {
      setSending("Preparing your files…");
      const items: { role: UploadRequest["role"]; blob: Blob; type: string; w?: number; h?: number; pair?: number }[] = [];
      try {
        for (const f of files) {
          if (f.type.startsWith("video/")) {
            const type = (VIDEO_TYPES as readonly string[]).includes(f.type) ? f.type : "video/mp4";
            const p = await captureVideoPoster(f);
            const at = items.length;
            items.push({ role: "video", blob: f, type, w: p.videoW, h: p.videoH });
            items.push({ role: "poster", blob: p.blob, type: POSTER_TYPE, pair: at });
          } else {
            const p = await prepareImage(f);
            items.push({ role: "photo", blob: p.blob, type: PHOTO_TYPE, w: p.w, h: p.h });
          }
        }
      } catch {
        throw new Error("One of your files couldn't be read. Please use JPG or PNG photos and an MP4 video.");
      }

      const res = await fetch("/api/reviews/upload-urls", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          files: items.map((i): UploadRequest => ({ role: i.role, type: i.type, size: i.blob.size })),
        }),
      });
      const slots = await res.json().catch(() => null);
      if (!res.ok || !slots?.success) throw new Error(slots?.message || "Couldn't start the upload. Please try again.");
      submissionId = slots.submissionId;

      for (let i = 0; i < items.length; i++) {
        // A video's preview frame uploads right after it; count what the reviewer picked, not the extras.
        const shown = items.slice(0, i + 1).filter((x) => x.role !== "poster").length;
        setSending(`Uploading ${Math.max(shown, 1)} of ${files.length}…`);
        try {
          await uploadToSlot(slots.uploads[i], items[i]!.blob);
        } catch {
          throw new Error("An upload failed. Please check your connection and try again.");
        }
      }

      media = items.flatMap((it, i) =>
        it.role === "poster"
          ? []
          : [
              {
                type: it.role === "video" ? ("video" as const) : ("photo" as const),
                key: slots.uploads[i].key as string,
                ...(it.role === "video" ? { posterKey: slots.uploads[i + 1].key as string } : {}),
                w: it.w ?? 0,
                h: it.h ?? 0,
              },
            ],
      );
    }

    setSending("Submitting…");
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ submissionId, rating, quote, finish, handle, email, consent, website, media }),
    });
    const out = await res.json().catch(() => null);
    if (!res.ok || !out?.success) {
      throw Object.assign(new Error(out?.message || "We couldn't save your review. Please try again."), {
        field: out?.field,
      });
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (sending) return;
    const next: Errors = validateReview({ rating, quote, finish, handle, email, consent });
    setErrors(next);
    setFormError("");
    if (Object.keys(next).length) {
      // Bring the first problem into view.
      requestAnimationFrame(() =>
        document.querySelector("[data-invalid='true']")?.scrollIntoView({ behavior: "smooth", block: "center" }),
      );
      return;
    }
    try {
      await send();
      setDone(true);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSending(null);
    }
  }

  // The form is much taller than the confirmation - bring the reader back up.
  useEffect(() => {
    if (done) window.scrollTo({ top: 0 });
  }, [done]);

  const card = (bad?: string) => cn(fieldCard, "block cursor-text !bg-halide/40", bad && "!border-red-600/50");

  if (done) {
    return (
      <div className="rounded-[2rem] bg-overexpose px-6 py-14 text-center text-darkroom shadow-[0_1.4rem_3rem_rgba(0,0,0,0.3)] sm:px-10">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-kodak">
          <Check className="size-8 text-darkroom" strokeWidth={3} aria-hidden />
        </span>
        <h2 className="display mt-6 text-4xl text-darkroom">Thank you.</h2>
        <p className="mx-auto mt-4 max-w-sm leading-relaxed text-darkroom/70">
          Your review has been received. Our team reads every submission before anything is published, which usually
          takes one to two business days.
        </p>
        <Link href="/#review-wall" className={cn(pill, "mx-auto mt-8 w-auto")}>
          Back to reviews
        </Link>
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      noValidate
      className="space-y-8 rounded-[2rem] bg-overexpose px-5 py-8 text-darkroom shadow-[0_1.4rem_3rem_rgba(0,0,0,0.3)] sm:px-9 sm:py-10"
    >
      {/* Rating */}
      <Step n={1} title="Your rating" id="step-rating">
        <div data-invalid={!!errors.rating}>
          <div className="flex items-center gap-4">
            <StarInput
              value={rating}
              onChange={(r) => {
                setRating(r);
                setErrors((e) => ({ ...e, rating: undefined }));
              }}
              labelledBy="step-rating"
            />
            <span
              aria-live="polite"
              className={cn(
                "mt-2 rounded-full bg-kodak px-3 py-1 text-xs font-bold text-darkroom transition-opacity",
                rating ? "opacity-100" : "opacity-0",
              )}
            >
              {RATING_WORDS[rating] || "–"}
            </span>
          </div>
          {errors.rating && <p className={errorText}>{errors.rating}</p>}
        </div>
      </Step>

      {/* Review */}
      <Step n={2} title="Your review" id="step-review">
        <div data-invalid={!!errors.quote}>
          <label htmlFor="rv-quote" className={card(errors.quote)}>
            <span className={fieldLabel}>Review</span>
            <textarea
              id="rv-quote"
              value={quote}
              onChange={(e) => setQuote(e.target.value.slice(0, QUOTE_MAX))}
              rows={4}
              placeholder="What do you like about your VHSMO? How do you use it?"
              className={cn(fieldControl, "mt-1 resize-none")}
            />
          </label>
          <div className="mt-2 flex justify-between gap-3 px-1 text-sm">
            <span className="font-medium text-red-700">{errors.quote}</span>
            <span className="tabular-nums text-darkroom/45">
              {quote.length}/{QUOTE_MAX}
            </span>
          </div>
        </div>
      </Step>

      {/* Media */}
      <Step n={3} title={ALLOW_VIDEO ? "Photos or a video" : "Photos"} hint="Optional" id="step-media">
        <p className="-mt-1 mb-3 text-sm leading-relaxed text-darkroom/65">
          {ALLOW_VIDEO
            ? "Add pictures of your VHSMO, or photos and videos you've clicked with it."
            : "Add pictures of your VHSMO, or photos you've clicked with it."}
        </p>
        <label
          htmlFor="rv-media"
          className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-darkroom/20 bg-halide/40 px-4 py-6 text-center transition-colors hover:border-bluehour hover:bg-bluehour/[0.06]"
        >
          <span className="grid size-12 place-items-center rounded-full bg-kodak">
            <ImagePlus className="size-5 text-darkroom" aria-hidden />
          </span>
          <span className="text-sm font-bold">{ALLOW_VIDEO ? "Add your VHSMO photos or clicks" : "Add your VHSMO photos"}</span>
          <span className="text-xs text-darkroom/55">
            {ALLOW_VIDEO
              ? `Up to ${MAX_FILES} files · photos up to ${MAX_IMAGE_MB} MB · one video up to ${MAX_VIDEO_MB} MB`
              : `Up to ${MAX_FILES} photos · ${MAX_IMAGE_MB} MB each`}
          </span>
        </label>
        <input
          id="rv-media"
          type="file"
          accept={ALLOW_VIDEO ? "image/*,video/*" : "image/*"}
          multiple
          className="sr-only"
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = "";
          }}
        />
        {errors.media && <p className={errorText}>{errors.media}</p>}
        {previews.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-3">
            {previews.map((p, i) => (
              <li key={p.url} className="relative size-20 overflow-hidden rounded-xl bg-darkroom-deep">
                {p.video ? (
                  <>
                    <video src={p.url} muted playsInline className="size-full object-cover" />
                    <Film className="absolute left-1.5 top-1.5 size-4 text-overexpose drop-shadow" aria-hidden />
                  </>
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.url} alt="" className="size-full object-cover" />
                )}
                <button
                  type="button"
                  aria-label={`Remove ${p.file.name}`}
                  onClick={() => setFiles((fs) => fs.filter((_, j) => j !== i))}
                  className="absolute right-1 top-1 grid size-6 place-items-center rounded-full bg-darkroom text-overexpose"
                >
                  <X className="size-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Step>

      {/* Finish */}
      <Step n={4} title="Which finish do you have?" id="step-finish">
        <div data-invalid={!!errors.finish}>
          <div role="radiogroup" aria-labelledby="step-finish" className="flex flex-wrap gap-2.5">
            {FINISHES.map((f) => (
              <button
                key={f}
                type="button"
                role="radio"
                aria-checked={finish === f}
                onClick={() => {
                  setFinish(f);
                  setErrors((e) => ({ ...e, finish: undefined }));
                }}
                className={cn(
                  "inline-flex items-center gap-2.5 rounded-full border-2 py-2 pl-2.5 pr-4 text-sm font-semibold transition-all duration-200",
                  finish === f
                    ? "border-darkroom bg-darkroom text-overexpose shadow-[0_0.2rem_0_rgba(253,241,0,1)]"
                    : "border-darkroom/12 bg-halide/40 text-darkroom hover:border-darkroom/40",
                )}
              >
                <span aria-hidden className={cn("size-5 rounded-full ring-2 ring-white/70", FINISH_DOT[f])} />
                {f}
              </button>
            ))}
          </div>
          {errors.finish && <p className={errorText}>{errors.finish}</p>}
        </div>
      </Step>

      {/* Who */}
      <Step n={5} title="About you" id="step-you">
        <div className="grid gap-4 sm:grid-cols-2">
          <div data-invalid={!!errors.handle}>
            <label htmlFor="rv-handle" className={card(errors.handle)}>
              <span className={fieldLabel}>Name or Instagram handle</span>
              <input
                id="rv-handle"
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                autoComplete="nickname"
                placeholder="@yourhandle"
                className={cn(fieldControl, "mt-1")}
              />
            </label>
            {errors.handle ? (
              <p className={errorText}>{errors.handle}</p>
            ) : (
              <p className="mt-2 pl-1 text-xs text-darkroom/55">Shown with your review if it is published.</p>
            )}
          </div>
          <div data-invalid={!!errors.email}>
            <label htmlFor="rv-email" className={card(errors.email)}>
              <span className={fieldLabel}>Email address</span>
              <input
                id="rv-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                placeholder="you@example.com"
                className={cn(fieldControl, "mt-1")}
              />
            </label>
            {errors.email ? (
              <p className={errorText}>{errors.email}</p>
            ) : (
              <p className="mt-2 flex items-center gap-1.5 pl-1 text-xs text-darkroom/55">
                <Lock className="size-3" aria-hidden /> Used only to verify your review. Never published.
              </p>
            )}
          </div>
        </div>
      </Step>

      {/* Public-use notice + consent */}
      <div className="rounded-2xl bg-darkroom p-5 text-halide sm:p-6" data-invalid={!!errors.consent}>
        <p className="text-sm font-bold uppercase tracking-[0.12em] text-kodak">How we may use your review</p>
        <p className="mt-3 text-sm leading-relaxed text-halide/80">
          If selected, your review, your name or Instagram handle, and any {MEDIA_WORD} you upload may be published
          publicly on:
        </p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {["The VHSMO website", "Instagram and other social media", "Advertising and promotions"].map((t) => (
            <li key={t} className="rounded-full bg-halide/10 px-3 py-1 text-xs font-semibold text-halide">
              {t}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm leading-relaxed text-halide/70">
          Your email address is never shown. To have a published review removed, write to{" "}
          <a href="mailto:team@vhsmo.com" className="font-semibold text-halide underline underline-offset-2">
            team@vhsmo.com
          </a>
          . Learn more in our{" "}
          <Link href="/legal/privacy" className="font-semibold text-halide underline underline-offset-2">
            Privacy Policy
          </Link>
          .
        </p>

        <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl bg-halide/10 p-3.5 text-sm leading-relaxed text-halide">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => {
              setConsent(e.target.checked);
              setErrors((er) => ({ ...er, consent: undefined }));
            }}
            className="mt-0.5 size-5 shrink-0 rounded accent-kodak"
          />
          <span>{CONSENT_TEXT}</span>
        </label>
        {errors.consent && <p className="mt-2 pl-1 text-sm font-medium text-red-300">{errors.consent}</p>}
      </div>

      {/* Honeypot: hidden from people, irresistible to form-filling bots. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
        </label>
      </div>

      <div>
        {formError && (
          <p role="alert" className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
            {formError}
          </p>
        )}
        <button type="submit" disabled={!!sending} className={cn(pill, sending && "pointer-events-none opacity-70")}>
          {sending ?? "Submit review"}
        </button>
      </div>
    </form>
  );
}

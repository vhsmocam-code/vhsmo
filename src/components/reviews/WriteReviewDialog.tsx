"use client";

import { useEffect, useMemo, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Film, ImagePlus, Star, X } from "lucide-react";
import { REVIEW_DATA_IS_DUMMY, FINISHES, type WallFinish } from "@/lib/review-wall";
import { cn } from "@/lib/utils";
import { fieldCard, fieldControl, fieldLabel } from "@/components/address/styles";

const MAX_FILES = 5;
const MAX_IMAGE_MB = 10;
const MAX_VIDEO_MB = 50;
const BODY_MIN = 20;
const BODY_MAX = 600;

type Errors = Partial<Record<"rating" | "finish" | "title" | "body" | "name" | "email" | "consent" | "media", string>>;

/** Group label for the rating / finish / media rows (same type as checkout's in-field labels). */
const groupLabel = "block text-xs font-bold uppercase tracking-[0.15em] text-darkroom/55";
const errorText = "mt-1.5 pl-1 text-sm text-red-700";
/** The site's primary CTA - PurchasePanel's kodak pill. */
const pill =
  "flex w-full items-center justify-center gap-2 rounded-full bg-kodak px-8 py-4 text-base font-bold tracking-tight text-darkroom transition-all duration-300 hover:shadow-[0_0_0_5px_rgba(253,241,0,0.25)] active:scale-[0.98]";

/**
 * "Write a review" - rating, story, finish, who you are, and your photos/clip.
 * Phase 1 validates and shows the thank-you state but saves nothing (the
 * footer says so while REVIEW_DATA_IS_DUMMY). Phase 2 POSTs to /api/reviews.
 */
export function WriteReviewDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [finish, setFinish] = useState<WallFinish | "">("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState(false);

  // Object URLs for the previews, revoked when the file list changes.
  const previews = useMemo(
    () => files.map((f) => ({ file: f, url: URL.createObjectURL(f), video: f.type.startsWith("video/") })),
    [files],
  );
  useEffect(() => () => previews.forEach((p) => URL.revokeObjectURL(p.url)), [previews]);

  function reset() {
    setRating(0);
    setHover(0);
    setFinish("");
    setTitle("");
    setBody("");
    setName("");
    setCity("");
    setEmail("");
    setConsent(false);
    setFiles([]);
    setErrors({});
    setDone(false);
  }

  function handleOpenChange(o: boolean) {
    onOpenChange(o);
    if (!o) setTimeout(reset, 250);
  }

  function addFiles(list: FileList | null) {
    if (!list) return;
    let next = [...files];
    let problem = "";
    for (const f of Array.from(list)) {
      const isVideo = f.type.startsWith("video/");
      const isImage = f.type.startsWith("image/");
      if (!isVideo && !isImage) problem = "Only photos and videos, please.";
      else if (next.length >= MAX_FILES) problem = `Up to ${MAX_FILES} files per review.`;
      else if (isVideo && next.some((x) => x.type.startsWith("video/"))) problem = "One video per review.";
      else if (isVideo && f.size > MAX_VIDEO_MB * 1024 * 1024) problem = `Videos must be under ${MAX_VIDEO_MB} MB.`;
      else if (isImage && f.size > MAX_IMAGE_MB * 1024 * 1024) problem = `Photos must be under ${MAX_IMAGE_MB} MB.`;
      else next = [...next, f];
    }
    setFiles(next);
    setErrors((e) => ({ ...e, media: problem || undefined }));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const next: Errors = {};
    if (!rating) next.rating = "Pick a star rating.";
    if (!finish) next.finish = "Which finish do you have?";
    if (title.trim().length < 3) next.title = "Give it a short title.";
    if (body.trim().length < BODY_MIN) next.body = `Tell us a bit more (${BODY_MIN}+ characters).`;
    if (name.trim().length < 2) next.name = "Your name, or a nickname.";
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) next.email = "We need your order email to verify your purchase.";
    if (!consent) next.consent = "Please tick this so we can publish it.";
    setErrors(next);
    if (Object.keys(next).length) return;
    // Phase 2: POST /api/reviews (+ signed upload URLs for `files`).
    setDone(true);
  }

  const shownRating = hover || rating;
  const card = (bad?: string) => cn(fieldCard, "block cursor-text", bad && "!border-red-600/50");

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="wall-fade fixed inset-0 z-[90] overflow-y-auto bg-darkroom-deep/85 backdrop-blur-sm">
          <div className="flex min-h-full items-end justify-center sm:items-center sm:p-6">
            <Dialog.Content
              aria-describedby={undefined}
              className="wall-rise relative w-full max-w-xl rounded-t-[2rem] bg-halide text-darkroom shadow-[0_1.4rem_3rem_rgba(0,0,0,0.45)] outline-none sm:my-6 sm:rounded-[2rem]"
            >
              <Dialog.Close
                aria-label="Close"
                className="absolute right-4 top-4 grid size-10 place-items-center rounded-full bg-darkroom/[0.06] text-darkroom/60 transition-colors hover:bg-darkroom hover:text-kodak"
              >
                <X className="size-5" />
              </Dialog.Close>

              {done ? (
                <div className="px-6 py-14 text-center sm:px-10">
                  <Dialog.Title className="display text-4xl text-darkroom">
                    Got it.{" "}
                    <span className="font-marker inline-block -rotate-2 bg-kodak px-2 leading-none">Thank you!</span>
                  </Dialog.Title>
                  <p className="mx-auto mt-5 max-w-sm leading-relaxed text-darkroom/70">
                    Your review is with our team. Reviews go live after a quick check, usually within a day or two.
                  </p>
                  <button type="button" onClick={() => handleOpenChange(false)} className={cn(pill, "mx-auto mt-8 w-auto")}>
                    Back to the reviews
                  </button>
                  {REVIEW_DATA_IS_DUMMY && (
                    <p className="mt-6 text-xs text-darkroom/50">Preview build: nothing was saved.</p>
                  )}
                </div>
              ) : (
                <form onSubmit={submit} noValidate className="space-y-6 px-6 pb-8 pt-9 sm:px-10">
                  <header className="pr-10">
                    <Dialog.Title className="display text-[2.1rem] text-darkroom">
                      Write a{" "}
                      <span className="font-marker inline-block -rotate-2 bg-kodak px-2 leading-none">review</span>
                    </Dialog.Title>
                    <p className="mt-3 text-sm leading-relaxed text-darkroom/60">
                      Blurry, honest, glowing, grumpy. All welcome. Photos and a short clip make it count.
                    </p>
                  </header>

                  {/* Rating */}
                  <div>
                    <p id="rating-label" className={groupLabel}>
                      Your rating
                    </p>
                    <div
                      role="radiogroup"
                      aria-labelledby="rating-label"
                      className="mt-2 flex gap-1"
                      onMouseLeave={() => setHover(0)}
                    >
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          role="radio"
                          aria-checked={rating === n}
                          aria-label={`${n} star${n > 1 ? "s" : ""}`}
                          onMouseEnter={() => setHover(n)}
                          onClick={() => setRating(n)}
                          className="tap-target rounded-full p-0.5 transition-transform hover:scale-110"
                        >
                          <Star
                            strokeWidth={1.6}
                            className={cn(
                              "size-9",
                              n <= shownRating ? "fill-kodak stroke-darkroom" : "fill-overexpose stroke-darkroom/25",
                            )}
                          />
                        </button>
                      ))}
                    </div>
                    {errors.rating && <p className={errorText}>{errors.rating}</p>}
                  </div>

                  {/* Finish */}
                  <div>
                    <p id="finish-label" className={groupLabel}>
                      Your finish
                    </p>
                    <div role="radiogroup" aria-labelledby="finish-label" className="mt-2 flex flex-wrap gap-2">
                      {FINISHES.map((f) => (
                        <button
                          key={f}
                          type="button"
                          role="radio"
                          aria-checked={finish === f}
                          onClick={() => setFinish(f)}
                          className={cn(
                            "rounded-full border-2 px-4 py-2 text-sm font-semibold transition-colors",
                            finish === f
                              ? "border-darkroom bg-darkroom text-overexpose"
                              : "border-darkroom/12 bg-overexpose text-darkroom hover:border-darkroom/40",
                          )}
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                    {errors.finish && <p className={errorText}>{errors.finish}</p>}
                  </div>

                  {/* Story */}
                  <div>
                    <label htmlFor="rv-title" className={card(errors.title)}>
                      <span className={fieldLabel}>Headline</span>
                      <input
                        id="rv-title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        maxLength={80}
                        placeholder="The one-line version"
                        className={cn(fieldControl, "mt-1")}
                      />
                    </label>
                    {errors.title && <p className={errorText}>{errors.title}</p>}
                  </div>
                  <div>
                    <label htmlFor="rv-body" className={card(errors.body)}>
                      <span className={fieldLabel}>Your review</span>
                      <textarea
                        id="rv-body"
                        value={body}
                        onChange={(e) => setBody(e.target.value.slice(0, BODY_MAX))}
                        rows={5}
                        placeholder="What did you shoot? What surprised you?"
                        className={cn(fieldControl, "mt-1 resize-y")}
                      />
                    </label>
                    <div className="mt-1.5 flex justify-between gap-3 px-1 text-sm">
                      <span className="text-red-700">{errors.body}</span>
                      <span className="tabular-nums text-darkroom/45">
                        {body.length}/{BODY_MAX}
                      </span>
                    </div>
                  </div>

                  {/* Media */}
                  <div>
                    <p className={groupLabel}>Photos &amp; video</p>
                    <label
                      htmlFor="rv-media"
                      className="mt-2 flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-darkroom/20 bg-overexpose/60 px-4 py-6 text-center transition-colors hover:border-bluehour hover:bg-overexpose"
                    >
                      <span className="grid size-12 place-items-center rounded-full bg-kodak">
                        <ImagePlus className="size-5 text-darkroom" aria-hidden />
                      </span>
                      <span className="text-sm font-bold">Add photos or a clip</span>
                      <span className="text-xs text-darkroom/50">
                        Up to {MAX_FILES} files · photos ≤{MAX_IMAGE_MB} MB · one video ≤{MAX_VIDEO_MB} MB
                      </span>
                    </label>
                    <input
                      id="rv-media"
                      type="file"
                      accept="image/*,video/*"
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
                  </div>

                  {/* Who */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="rv-name" className={card(errors.name)}>
                        <span className={fieldLabel}>Name</span>
                        <input
                          id="rv-name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          autoComplete="name"
                          placeholder="Aarav M."
                          className={cn(fieldControl, "mt-1")}
                        />
                      </label>
                      {errors.name && <p className={errorText}>{errors.name}</p>}
                    </div>
                    <label htmlFor="rv-city" className={card()}>
                      <span className={fieldLabel}>City (optional)</span>
                      <input
                        id="rv-city"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        autoComplete="address-level2"
                        placeholder="Mumbai"
                        className={cn(fieldControl, "mt-1")}
                      />
                    </label>
                  </div>
                  <div>
                    <label htmlFor="rv-email" className={card(errors.email)}>
                      <span className={fieldLabel}>Order email</span>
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
                      <p className="mt-1.5 pl-1 text-xs text-darkroom/50">
                        Never shown. We match it to your order to add the Verified buyer tick.
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-darkroom/75">
                      <input
                        type="checkbox"
                        checked={consent}
                        onChange={(e) => setConsent(e.target.checked)}
                        className="mt-0.5 size-5 shrink-0 rounded accent-darkroom"
                      />
                      <span>
                        VHSMO can show my review, name, city and photos/video on the website and on its social pages.
                      </span>
                    </label>
                    {errors.consent && <p className={errorText}>{errors.consent}</p>}
                  </div>

                  <button type="submit" className={pill}>
                    Post my review
                  </button>
                  {REVIEW_DATA_IS_DUMMY && (
                    <p className="text-center text-xs text-darkroom/50">
                      Preview build: submitting only shows the thank-you screen. Nothing is saved yet.
                    </p>
                  )}
                </form>
              )}
            </Dialog.Content>
          </div>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Stars } from "@/components/reviews/Stars";
import { prepareImage, uploadToSlot } from "@/lib/review-media";
import { REVIEW_LIMITS } from "@/lib/review-submission";
import { cn } from "@/lib/utils";

export type AdminReview = {
  id: string;
  createdAt: string;
  status: "pending" | "approved" | "rejected";
  rating: number;
  quote: string;
  finish: string;
  handle: string;
  email: string;
  consentAt: string;
  consentText: string;
  userAgent: string;
  media: { type: "photo" | "video"; url: string; posterUrl?: string; w: number; h: number; hidden: boolean }[];
};

/** Matches ADMIN_MAX_MEDIA in the API; more than the public form allows. */
const ADMIN_MAX_PHOTOS = 10;

type Tab = "pending" | "approved" | "all";

const when = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });
const fmt = (iso: string) => `${when.format(new Date(iso))} IST`;

const STATUS_STYLE: Record<AdminReview["status"], string> = {
  pending: "bg-kodak text-darkroom",
  approved: "bg-emerald-600 text-white",
  rejected: "bg-red-700 text-white",
};

export function ReviewAdmin({ reviews }: { reviews: AdminReview[] }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("pending");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState<{ id: string; handle: string; email: string } | null>(null);
  const [progress, setProgress] = useState("");

  const counts = useMemo(
    () => ({
      pending: reviews.filter((r) => r.status === "pending").length,
      approved: reviews.filter((r) => r.status === "approved").length,
      all: reviews.length,
    }),
    [reviews],
  );
  const shown = reviews.filter((r) => tab === "all" || r.status === tab);

  async function call(id: string, method: "PATCH" | "DELETE", body: object): Promise<boolean> {
    setBusyId(id);
    setErrors((e) => ({ ...e, [id]: "" }));
    try {
      const res = await fetch("/api/admin/reviews", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...body }),
      });
      const out = await res.json().catch(() => null);
      if (res.status === 401) {
        router.refresh(); // session expired -> login form
        return false;
      }
      if (!res.ok || !out?.success) throw new Error(out?.message || "Something went wrong.");
      router.refresh();
      return true;
    } catch (err) {
      setErrors((e) => ({ ...e, [id]: err instanceof Error ? err.message : "Something went wrong." }));
      return false;
    } finally {
      setBusyId(null);
    }
  }

  async function saveEdit() {
    if (!editing) return;
    if (await call(editing.id, "PATCH", { edit: { handle: editing.handle, email: editing.email } })) setEditing(null);
  }

  /** Shrink in the browser (drops EXIF), upload straight to S3, then attach to the review. */
  async function addPhotos(r: AdminReview, files: File[]) {
    if (!files.length) return;
    if (r.media.length + files.length > ADMIN_MAX_PHOTOS) {
      setErrors((e) => ({ ...e, [r.id]: `A review can hold up to ${ADMIN_MAX_PHOTOS} photos (it has ${r.media.length}).` }));
      return;
    }
    setBusyId(r.id);
    setErrors((e) => ({ ...e, [r.id]: "" }));
    try {
      setProgress("Preparing photos…");
      const prepared = await Promise.all(files.map((f) => prepareImage(f)));
      const slotsRes = await fetch("/api/admin/reviews/upload-urls", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: r.id, count: prepared.length }),
      });
      if (slotsRes.status === 401) {
        router.refresh();
        return;
      }
      const slots = await slotsRes.json().catch(() => null);
      if (!slotsRes.ok || !slots?.success) throw new Error(slots?.message || "Couldn't prepare the upload.");

      for (let i = 0; i < prepared.length; i++) {
        setProgress(`Uploading ${i + 1} of ${prepared.length}…`);
        await uploadToSlot(slots.uploads[i], prepared[i]!.blob);
      }

      setProgress("Saving…");
      const res = await fetch("/api/admin/reviews", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: r.id,
          addMedia: prepared.map((p, i) => ({ key: slots.uploads[i].key, w: p.w, h: p.h })),
        }),
      });
      const out = await res.json().catch(() => null);
      if (!res.ok || !out?.success) throw new Error(out?.message || "Couldn't attach the photos.");
      router.refresh();
    } catch (err) {
      setErrors((e) => ({ ...e, [r.id]: err instanceof Error ? err.message : "Couldn't add the photos." }));
    } finally {
      setProgress("");
      setBusyId(null);
    }
  }

  function remove(r: AdminReview) {
    const files = r.media.length + r.media.filter((m) => m.posterUrl).length;
    const ok = window.confirm(
      `Delete @${r.handle}'s review permanently?\n\nThis removes the review${
        files ? ` and ${files} file${files > 1 ? "s" : ""} from S3` : ""
      }. It cannot be undone.`,
    );
    if (ok) void call(r.id, "DELETE", {});
  }

  async function logout() {
    await fetch("/api/admin/reviews/login", { method: "DELETE" });
    router.refresh();
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: "pending", label: `Pending (${counts.pending})` },
    { id: "approved", label: `Approved (${counts.approved})` },
    { id: "all", label: `All (${counts.all})` },
  ];

  return (
    <div className="container-px mx-auto max-w-5xl pb-24 pt-28 text-halide">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="inline-flex rounded-full bg-kodak px-3 py-1 text-xs font-bold uppercase tracking-[0.15em] text-darkroom">
            Admin
          </p>
          <h1 className="display mt-4 text-[clamp(2rem,4.5vw,3.25rem)]">Review moderation</h1>
          <p className="mt-2 max-w-xl text-sm text-halide/60">
            Live data: approved reviews appear on the wall wherever the wall is switched on.
          </p>
        </div>
        <button
          type="button"
          onClick={logout}
          className="rounded-full border-2 border-halide/25 px-4 py-2 text-sm font-semibold text-halide/80 transition-colors hover:border-halide hover:text-halide"
        >
          Log out
        </button>
      </div>

      <div role="tablist" className="mt-8 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              "rounded-full border-2 px-4 py-2 text-sm font-bold transition-colors",
              tab === t.id ? "border-kodak bg-kodak text-darkroom" : "border-halide/20 text-halide/80 hover:border-halide/50",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {shown.length === 0 && (
        <p className="mt-10 rounded-2xl border-2 border-dashed border-halide/20 p-10 text-center text-halide/60">
          Nothing here.
        </p>
      )}

      <ul className="mt-6 space-y-5">
        {shown.map((r) => {
          const busy = busyId === r.id;
          // The wall card leads with the first photo that isn't hidden.
          const leadIndex = r.media.findIndex((m) => !m.hidden);
          return (
            <li key={r.id} className={cn("rounded-[1.5rem] bg-halide p-5 text-darkroom sm:p-6", busy && "opacity-60")}>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide", STATUS_STYLE[r.status])}>
                  {r.status}
                </span>
                <Stars rating={r.rating} starClassName="size-5" />
                <span className="rounded-full bg-darkroom px-2.5 py-0.5 text-xs font-semibold text-halide">{r.finish}</span>
                <span className="text-sm font-bold">@{r.handle}</span>
                <span className="ml-auto text-xs text-darkroom/55">{fmt(r.createdAt)}</span>
              </div>

              <p className="mt-4 whitespace-pre-wrap break-words text-[0.95rem] leading-relaxed">{r.quote}</p>

              {editing?.id === r.id && (
                <form
                  className="mt-4 grid gap-3 rounded-xl bg-darkroom/5 p-4 sm:grid-cols-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    void saveEdit();
                  }}
                >
                  <label className="text-xs font-semibold text-darkroom/70">
                    Instagram handle
                    <input
                      value={editing.handle}
                      onChange={(e) => setEditing({ ...editing, handle: e.target.value })}
                      maxLength={REVIEW_LIMITS.handleMax + 1}
                      placeholder="@yourhandle"
                      className="mt-1 w-full rounded-lg border-2 border-darkroom/20 bg-white px-3 py-2 text-sm font-normal text-darkroom outline-none focus:border-darkroom"
                    />
                  </label>
                  <label className="text-xs font-semibold text-darkroom/70">
                    Email
                    <input
                      type="email"
                      value={editing.email}
                      onChange={(e) => setEditing({ ...editing, email: e.target.value })}
                      className="mt-1 w-full rounded-lg border-2 border-darkroom/20 bg-white px-3 py-2 text-sm font-normal text-darkroom outline-none focus:border-darkroom"
                    />
                  </label>
                  <div className="flex gap-2 sm:col-span-2">
                    <button
                      type="submit"
                      disabled={busy}
                      className="rounded-full bg-kodak px-5 py-2 text-sm font-bold shadow-[0_0.2rem_0_rgba(31,26,24,0.9)] transition-transform active:translate-y-[0.1rem]"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing(null)}
                      className="rounded-full border-2 border-darkroom/25 px-5 py-2 text-sm font-bold transition-colors hover:border-darkroom"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {r.media.length > 0 && (
                <ul className="mt-4 flex flex-wrap gap-3">
                  {r.media.map((m, i) => (
                    <li key={i} className="flex flex-col items-start gap-2">
                      <div className={cn("relative", m.hidden && "opacity-40")}>
                        {m.type === "video" ? (
                          <video
                            src={m.url}
                            poster={m.posterUrl}
                            controls
                            preload="metadata"
                            playsInline
                            className="h-56 rounded-xl bg-black"
                          />
                        ) : (
                          <a href={m.url} target="_blank" rel="noreferrer" title="Open full size">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={m.url} alt={`Photo ${i + 1} from @${r.handle}`} className="h-56 w-auto rounded-xl bg-black object-cover" />
                          </a>
                        )}
                        {m.hidden && (
                          <span className="pointer-events-none absolute left-2 top-2 rounded-full bg-darkroom px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide text-halide">
                            Hidden
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1" role="group" aria-label={`Order of photo ${i + 1}`}>
                        <button
                          type="button"
                          disabled={busy || i === 0}
                          onClick={() => call(r.id, "PATCH", { mediaIndex: i, move: "left" })}
                          aria-label="Move earlier"
                          title="Move earlier"
                          className="grid size-7 place-items-center rounded-full border-2 border-darkroom/25 transition-colors hover:border-darkroom disabled:opacity-30 disabled:hover:border-darkroom/25"
                        >
                          <ChevronLeft aria-hidden className="size-4" />
                        </button>
                        <span className="min-w-[4.5rem] text-center text-xs font-bold text-darkroom/70">
                          {i === leadIndex ? "Lead photo" : `Position ${i + 1}`}
                        </span>
                        <button
                          type="button"
                          disabled={busy || i === r.media.length - 1}
                          onClick={() => call(r.id, "PATCH", { mediaIndex: i, move: "right" })}
                          aria-label="Move later"
                          title="Move later"
                          className="grid size-7 place-items-center rounded-full border-2 border-darkroom/25 transition-colors hover:border-darkroom disabled:opacity-30 disabled:hover:border-darkroom/25"
                        >
                          <ChevronRight aria-hidden className="size-4" />
                        </button>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={!m.hidden}
                        disabled={busy}
                        onClick={() => call(r.id, "PATCH", { mediaIndex: i, hidden: !m.hidden })}
                        title="Off = removed from the wall (still kept in the database and S3)"
                        className="group inline-flex items-center gap-2 text-xs font-bold disabled:opacity-60"
                      >
                        <span
                          aria-hidden
                          className={cn(
                            "relative h-5 w-9 shrink-0 rounded-full transition-colors",
                            m.hidden ? "bg-darkroom/25" : "bg-emerald-600",
                          )}
                        >
                          <span
                            className={cn(
                              "absolute left-0.5 top-0.5 size-4 rounded-full bg-white shadow transition-transform",
                              !m.hidden && "translate-x-4",
                            )}
                          />
                        </span>
                        {m.hidden ? "Hidden" : "On wall"}
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <dl className="mt-4 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
                <div className="flex gap-2">
                  <dt className="font-semibold text-darkroom/55">Email</dt>
                  <dd>
                    <a href={`mailto:${r.email}`} className="underline underline-offset-2">
                      {r.email}
                    </a>
                  </dd>
                </div>
                <div className="flex gap-2">
                  <dt className="font-semibold text-darkroom/55">Agreed to publish</dt>
                  <dd>{fmt(r.consentAt)}</dd>
                </div>
              </dl>

              <details className="mt-3 text-xs text-darkroom/60">
                <summary className="cursor-pointer font-semibold">Details</summary>
                <p className="mt-2">
                  <span className="font-semibold">Consent wording:</span> {r.consentText}
                </p>
                <p className="mt-1 break-all">
                  <span className="font-semibold">Browser:</span> {r.userAgent || "unknown"}
                </p>
                <p className="mt-1 break-all">
                  <span className="font-semibold">ID:</span> {r.id}
                </p>
              </details>

              <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-darkroom/10 pt-4">
                {r.status !== "approved" ? (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => call(r.id, "PATCH", { status: "approved" })}
                    className="rounded-full bg-kodak px-5 py-2 text-sm font-bold shadow-[0_0.2rem_0_rgba(31,26,24,0.9)] transition-transform active:translate-y-[0.1rem]"
                  >
                    Approve
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => call(r.id, "PATCH", { status: "pending" })}
                    className="rounded-full border-2 border-darkroom/25 px-5 py-2 text-sm font-bold transition-colors hover:border-darkroom"
                  >
                    Back to pending
                  </button>
                )}
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setEditing({ id: r.id, handle: r.handle, email: r.email })}
                  className="rounded-full border-2 border-darkroom/25 px-5 py-2 text-sm font-bold transition-colors hover:border-darkroom"
                >
                  Edit handle / email
                </button>
                <label
                  className={cn(
                    "cursor-pointer rounded-full border-2 border-darkroom/25 px-5 py-2 text-sm font-bold transition-colors hover:border-darkroom",
                    (busy || r.media.length >= ADMIN_MAX_PHOTOS) && "pointer-events-none opacity-50",
                  )}
                >
                  Add photos
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="sr-only"
                    disabled={busy || r.media.length >= ADMIN_MAX_PHOTOS}
                    onChange={(e) => {
                      const files = Array.from(e.target.files ?? []);
                      e.target.value = "";
                      void addPhotos(r, files);
                    }}
                  />
                </label>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => remove(r)}
                  className="rounded-full border-2 border-red-700/40 px-5 py-2 text-sm font-bold text-red-800 transition-colors hover:bg-red-700 hover:text-white"
                >
                  Delete
                </button>
                {busy && <span className="text-sm text-darkroom/60">{progress || "Working…"}</span>}
              </div>
              {errors[r.id] && <p className="mt-3 rounded-lg bg-red-100 px-3 py-2 text-sm font-medium text-red-800">{errors[r.id]}</p>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

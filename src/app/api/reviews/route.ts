import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import {
  ALLOW_VIDEO,
  CONSENT_TEXT,
  REVIEW_FIELDS,
  REVIEW_LIMITS,
  PHOTO_TYPE,
  POSTER_TYPE,
  UPLOAD_MAX_BYTES,
  VIDEO_TYPES,
  cleanHandle,
  validateReviewField,
  type ReviewValues,
  type StoredMedia,
  type SubmittedMedia,
} from "@/lib/review-submission";
import { inspectObject, keyBelongsTo, reviewsConfigured } from "@/lib/reviews-s3";

/**
 * Step 2: save a review as `pending` in Supabase `review_submissions`.
 * Nothing appears on the site until it's set to `approved` there.
 *
 * Re-validates everything the form checked, and for each uploaded file confirms
 * it sits in this submission's own S3 folder and really exists with the right
 * type and size - so the row can't point at someone else's files or at nothing.
 */

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PER_EMAIL_PER_DAY = 3;

const fail = (message: string, status = 400, field?: string) =>
  NextResponse.json({ success: false, message, ...(field ? { field } : {}) }, { status });

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // Honeypot: a hidden field real people never fill in. Pretend it worked.
    if (typeof body?.website === "string" && body.website.trim()) {
      return NextResponse.json({ success: true });
    }

    const str = (v: unknown) => (typeof v === "string" ? v : "");
    const values: ReviewValues = {
      rating: Number(body?.rating),
      quote: str(body?.quote),
      finish: str(body?.finish),
      handle: str(body?.handle),
      email: str(body?.email),
      consent: body?.consent === true,
    };

    for (const field of REVIEW_FIELDS) {
      const message = validateReviewField(field, values);
      if (message) return fail(message, 400, field);
    }

    // Uploaded media (optional).
    const rawMedia: SubmittedMedia[] = Array.isArray(body?.media) ? body.media : [];
    const submissionId = str(body?.submissionId);
    const media: StoredMedia[] = [];

    if (rawMedia.length) {
      if (!reviewsConfigured()) return fail("Uploads are not available right now.", 503);
      if (!UUID_RE.test(submissionId)) return fail("Invalid submission.");
      if (rawMedia.length > REVIEW_LIMITS.maxFiles) return fail(`You can add up to ${REVIEW_LIMITS.maxFiles} files.`);
      if (!ALLOW_VIDEO && rawMedia.some((m) => m?.type === "video")) {
        return fail("Videos aren't accepted right now. Please add photos.");
      }
      if (rawMedia.filter((m) => m?.type === "video").length > 1) return fail("Please add one video only.");

      for (const m of rawMedia) {
        const isVideo = m?.type === "video";
        if (m?.type !== "photo" && !isVideo) return fail("Invalid media.");
        if (!keyBelongsTo(submissionId, str(m.key))) return fail("Invalid media.");

        const file = await inspectObject(m.key);
        if (!file) return fail("An upload didn't finish. Please try again.");
        const typeOk = isVideo ? (VIDEO_TYPES as readonly string[]).includes(file.type) : file.type === PHOTO_TYPE;
        if (!typeOk || file.size > UPLOAD_MAX_BYTES[isVideo ? "video" : "photo"]) return fail("Invalid media.");

        let posterKey: string | undefined;
        if (isVideo) {
          if (!keyBelongsTo(submissionId, str(m.posterKey))) return fail("Invalid media.");
          const poster = await inspectObject(m.posterKey!);
          if (!poster || poster.type !== POSTER_TYPE || poster.size > UPLOAD_MAX_BYTES.poster) {
            return fail("An upload didn't finish. Please try again.");
          }
          posterKey = m.posterKey;
        }

        const dim = (n: unknown) => Math.min(4000, Math.max(1, Math.round(Number(n)) || 0));
        media.push({ type: m.type, key: m.key, ...(posterKey ? { posterKey } : {}), w: dim(m.w), h: dim(m.h) });
      }
    }

    const email = values.email.trim().toLowerCase();

    // A few per email per day is plenty; this is what stops a script flooding the table.
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { count } = await supabase
      .from("review_submissions")
      .select("id", { count: "exact", head: true })
      .ilike("email", email)
      .gte("created_at", since);
    if ((count ?? 0) >= PER_EMAIL_PER_DAY) {
      return fail("You've already sent a few reviews today. Please try again tomorrow.", 429);
    }

    const { error } = await supabase.from("review_submissions").insert({
      // The S3 folder id doubles as the row id, so re-sending the same form can't duplicate it.
      ...(UUID_RE.test(submissionId) ? { id: submissionId } : { id: crypto.randomUUID() }),
      status: "pending",
      rating: values.rating,
      quote: values.quote.trim(),
      finish: values.finish,
      handle: cleanHandle(values.handle),
      email,
      media,
      consent_text: CONSENT_TEXT,
      user_agent: (req.headers.get("user-agent") ?? "").slice(0, 300),
    });

    if (error) {
      if (error.code === "23505") return NextResponse.json({ success: true }); // already received
      console.error("review insert failed:", error);
      return fail("We couldn't save your review. Please try again.", 500);
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("review submit failed:", err);
    return fail("We couldn't save your review. Please try again.", 500);
  }
}

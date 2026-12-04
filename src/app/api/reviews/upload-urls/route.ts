import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import {
  ALLOW_VIDEO,
  REVIEW_LIMITS,
  PHOTO_TYPE,
  POSTER_TYPE,
  UPLOAD_MAX_BYTES,
  VIDEO_TYPES,
  type UploadRequest,
} from "@/lib/review-submission";
import { createUploadSlot, newObjectKey, reviewsConfigured } from "@/lib/reviews-s3";

/**
 * Step 1 of submitting a review with photos/videos: the browser says what it
 * wants to upload, we check it against the same limits as the form and hand
 * back short-lived presigned POST slots (S3 itself enforces type and size).
 * Nothing is stored yet - /api/reviews saves the review once the uploads are done.
 */

// Best-effort per-IP throttle (per server instance). The hard limits are the
// file caps below and the per-email cap in /api/reviews.
const hits = new Map<string, number[]>();
function throttled(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 12;
}

export async function POST(req: Request) {
  if (!reviewsConfigured()) {
    return NextResponse.json({ success: false, message: "Uploads are not available right now." }, { status: 503 });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (throttled(ip)) {
    return NextResponse.json({ success: false, message: "Too many attempts. Please try again later." }, { status: 429 });
  }

  try {
    const body = await req.json();
    const files: UploadRequest[] = Array.isArray(body?.files) ? body.files.slice(0, 12) : [];

    const photos = files.filter((f) => f.role === "photo");
    const videos = files.filter((f) => f.role === "video");
    const posters = files.filter((f) => f.role === "poster");

    const bad = (message: string) => NextResponse.json({ success: false, message }, { status: 400 });

    if (!files.length) return bad("No files to upload.");
    if (!ALLOW_VIDEO && (videos.length || posters.length)) return bad("Videos aren't accepted right now. Please add photos.");
    if (photos.length + videos.length > REVIEW_LIMITS.maxFiles) {
      return bad(`You can add up to ${REVIEW_LIMITS.maxFiles} files.`);
    }
    if (videos.length > 1) return bad("Please add one video only.");
    if (posters.length !== videos.length) return bad("A video needs a preview frame.");

    for (const f of files) {
      if (typeof f?.size !== "number" || !(f.size > 0)) return bad("Invalid file.");
      const ok =
        (f.role === "photo" && f.type === PHOTO_TYPE && f.size <= UPLOAD_MAX_BYTES.photo) ||
        (f.role === "poster" && f.type === POSTER_TYPE && f.size <= UPLOAD_MAX_BYTES.poster) ||
        (f.role === "video" &&
          (VIDEO_TYPES as readonly string[]).includes(f.type) &&
          f.size <= UPLOAD_MAX_BYTES.video);
      if (!ok) return bad("One of the files isn't supported or is too large.");
    }

    const submissionId = randomUUID();
    const uploads = await Promise.all(
      files.map(async (f, index) => {
        const key = newObjectKey(submissionId, index, f.type);
        const slot = await createUploadSlot(key, f.type, UPLOAD_MAX_BYTES[f.role]);
        return { index, key, url: slot.url, fields: slot.fields };
      }),
    );

    return NextResponse.json({ success: true, submissionId, uploads });
  } catch (err) {
    console.error("review upload-urls failed:", err);
    return NextResponse.json({ success: false, message: "Couldn't prepare the upload. Please try again." }, { status: 500 });
  }
}

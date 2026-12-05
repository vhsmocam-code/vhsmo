import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, adminEnabled, validSession } from "@/lib/reviews-admin";
import { PHOTO_TYPE, UPLOAD_MAX_BYTES } from "@/lib/review-submission";
import { createUploadSlot, newObjectKey, reviewsConfigured } from "@/lib/reviews-s3";

/**
 * Admin: upload slots for adding photos to an existing review.
 *   POST { id, count }  ->  { uploads: [{ key, url, fields }] }
 * Same presigned-POST flow as the public form (S3 enforces type and size), but the
 * keys live in the review's own folder, and only a logged-in admin can ask for them.
 * /api/admin/reviews (PATCH addMedia) then attaches the uploaded files to the review.
 */
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_PER_CALL = 10;

export async function POST(req: NextRequest) {
  if (!adminEnabled()) return new NextResponse("Not found", { status: 404 });
  if (!validSession(req.cookies.get(ADMIN_COOKIE)?.value)) {
    return NextResponse.json({ success: false, message: "Please log in again." }, { status: 401 });
  }
  if (!reviewsConfigured()) {
    return NextResponse.json({ success: false, message: "Uploads aren't configured (S3 variables missing)." }, { status: 503 });
  }

  const body = await req.json().catch(() => null);
  const id = typeof body?.id === "string" ? body.id : "";
  const count = Number(body?.count);
  if (!UUID_RE.test(id) || !Number.isInteger(count) || count < 1 || count > MAX_PER_CALL) {
    return NextResponse.json({ success: false, message: "Invalid request." }, { status: 400 });
  }

  try {
    const uploads = await Promise.all(
      Array.from({ length: count }, async (_, i) => {
        const key = newObjectKey(id, 100 + i, PHOTO_TYPE);
        const slot = await createUploadSlot(key, PHOTO_TYPE, UPLOAD_MAX_BYTES.photo);
        return { key, url: slot.url, fields: slot.fields };
      }),
    );
    return NextResponse.json({ success: true, uploads });
  } catch (err) {
    console.error("admin upload-urls failed:", err);
    return NextResponse.json({ success: false, message: "Couldn't prepare the upload." }, { status: 500 });
  }
}

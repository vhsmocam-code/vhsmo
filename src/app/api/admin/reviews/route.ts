import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { ADMIN_COOKIE, adminEnabled, validSession } from "@/lib/reviews-admin";
import { deleteReviewFiles } from "@/lib/reviews-admin-s3";
import { cleanHandle, PHOTO_TYPE, UPLOAD_MAX_BYTES, validateReviewField, type StoredMedia } from "@/lib/review-submission";
import { inspectObject, keyBelongsTo } from "@/lib/reviews-s3";

/** Admin can attach more photos than the public form allows (5). */
const ADMIN_MAX_MEDIA = 10;

/**
 * Review moderation API.
 *   PATCH  { id, status: "approved" | "pending" }   approve / take back
 *   PATCH  { id, edit: { handle?, email? } }         change the reviewer's handle / email
 *   PATCH  { id, addMedia: [{ key, w, h }] }         attach photos uploaded via ./upload-urls
 *   PATCH  { id, mediaIndex, hidden }              hide / show one photo (kept in the row + S3)
 *   PATCH  { id, mediaIndex, move: "left"|"right" }  reorder; position 1 is the wall card's lead photo
 *   DELETE { id }                                  remove the row AND its S3 files
 * Both answer 404 unless the admin flag is on, and 401 without a valid session.
 */

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function guard(req: NextRequest): NextResponse | null {
  if (!adminEnabled()) return new NextResponse("Not found", { status: 404 });
  if (!validSession(req.cookies.get(ADMIN_COOKIE)?.value)) {
    return NextResponse.json({ success: false, message: "Please log in again." }, { status: 401 });
  }
  return null;
}

const fail = (message: string, status = 400) => NextResponse.json({ success: false, message }, { status });

export async function PATCH(req: NextRequest) {
  const blocked = guard(req);
  if (blocked) return blocked;

  const body = await req.json().catch(() => null);
  const id = typeof body?.id === "string" ? body.id : "";

  // Edit the reviewer's handle and/or email.
  if (body && body.edit && typeof body.edit === "object") {
    if (!UUID_RE.test(id)) return fail("Invalid request.");
    const update: { handle?: string; email?: string } = {};
    const blank = { rating: 5, quote: "", finish: "", handle: "", email: "", consent: true };

    if (typeof body.edit.handle === "string") {
      const problem = validateReviewField("handle", { ...blank, handle: body.edit.handle });
      if (problem) return fail(problem);
      update.handle = cleanHandle(body.edit.handle);
    }
    if (typeof body.edit.email === "string") {
      const problem = validateReviewField("email", { ...blank, email: body.edit.email });
      if (problem) return fail(problem);
      update.email = body.edit.email.trim().toLowerCase();
    }
    if (!Object.keys(update).length) return fail("Nothing to change.");

    const { data, error } = await supabase.from("review_submissions").update(update).eq("id", id).select("id").maybeSingle();
    if (error) return fail("Couldn't save the changes.", 500);
    if (!data) return fail("Review not found.", 404);
    return NextResponse.json({ success: true });
  }

  // Attach photos that were uploaded through /api/admin/reviews/upload-urls.
  if (body && Array.isArray(body.addMedia)) {
    const items: { key: unknown; w: unknown; h: unknown }[] = body.addMedia.slice(0, 10);
    if (!UUID_RE.test(id) || !items.length) return fail("Invalid request.");

    const { data: row, error: readError } = await supabase.from("review_submissions").select("media").eq("id", id).maybeSingle();
    if (readError) return fail("Couldn't read the review.", 500);
    if (!row) return fail("Review not found.", 404);

    const media = [...((row.media ?? []) as StoredMedia[])];
    if (media.length + items.length > ADMIN_MAX_MEDIA) return fail(`A review can hold up to ${ADMIN_MAX_MEDIA} photos.`);

    const dim = (n: unknown) => (typeof n === "number" && Number.isFinite(n) ? Math.min(Math.max(Math.round(n), 0), 10000) : 0);
    for (const it of items) {
      const key = typeof it.key === "string" ? it.key : "";
      if (!keyBelongsTo(id, key) || media.some((m) => m.key === key)) return fail("Invalid photo.");
      const info = await inspectObject(key);
      if (!info || info.type !== PHOTO_TYPE || info.size > UPLOAD_MAX_BYTES.photo) {
        return fail("A photo didn't upload properly. Please try again.");
      }
      media.push({ type: "photo", key, w: dim(it.w), h: dim(it.h) });
    }

    const { error } = await supabase.from("review_submissions").update({ media }).eq("id", id);
    if (error) return fail("Couldn't attach the photos.", 500);
    return NextResponse.json({ success: true });
  }

  // Hide / show one photo or video. The file stays in S3 and the row; it just isn't shown publicly.
  if (body && "mediaIndex" in body) {
    const index = body.mediaIndex;
    const move = body.move;
    const isMove = move === "left" || move === "right";
    if (!UUID_RE.test(id) || !Number.isInteger(index) || index < 0 || (!isMove && typeof body.hidden !== "boolean")) {
      return fail("Invalid request.");
    }
    const { data: row, error: readError } = await supabase.from("review_submissions").select("media").eq("id", id).maybeSingle();
    if (readError) return fail("Couldn't read the review.", 500);
    if (!row) return fail("Review not found.", 404);

    const media = [...((row.media ?? []) as StoredMedia[])];
    const item = media[index];
    if (!item) return fail("That photo doesn't exist.", 404);

    if (isMove) {
      // Swap with its neighbour. The first item is the wall card's lead photo.
      const to = move === "left" ? index - 1 : index + 1;
      if (to < 0 || to >= media.length) return fail("Can't move it further.");
      [media[index], media[to]] = [media[to]!, media[index]!];
    } else {
      const { hidden: _old, ...rest } = item;
      media[index] = body.hidden ? { ...rest, hidden: true } : rest;
    }

    const { error } = await supabase.from("review_submissions").update({ media }).eq("id", id);
    if (error) return fail("Couldn't update the photo.", 500);
    return NextResponse.json({ success: true });
  }

  const status = body?.status;
  if (!UUID_RE.test(id) || (status !== "approved" && status !== "pending")) return fail("Invalid request.");

  const { data, error } = await supabase.from("review_submissions").update({ status }).eq("id", id).select("id").maybeSingle();
  if (error) return fail("Couldn't update the review.", 500);
  if (!data) return fail("Review not found.", 404);
  return NextResponse.json({ success: true });
}

export async function DELETE(req: NextRequest) {
  const blocked = guard(req);
  if (blocked) return blocked;

  const body = await req.json().catch(() => null);
  const id = typeof body?.id === "string" ? body.id : "";
  if (!UUID_RE.test(id)) return fail("Invalid request.");

  const { data: row, error: readError } = await supabase.from("review_submissions").select("id, media").eq("id", id).maybeSingle();
  if (readError) return fail("Couldn't read the review.", 500);
  if (!row) return fail("Review not found.", 404);

  // Files first: if S3 refuses, keep the row so nothing is left pointing at files we couldn't remove.
  const keys = ((row.media ?? []) as StoredMedia[]).flatMap((m) => [m.key, m.posterKey]).filter((k): k is string => Boolean(k));
  try {
    await deleteReviewFiles(id, keys);
  } catch (err) {
    console.error("admin review file delete failed:", err);
    const detail = err instanceof Error ? err.message : "unknown error";
    return fail(`Couldn't delete the files from S3 (${detail}). The review was not deleted.`, 502);
  }

  const { error } = await supabase.from("review_submissions").delete().eq("id", id);
  if (error) return fail("Files were removed but the review row couldn't be deleted. Try again.", 500);
  return NextResponse.json({ success: true, filesDeleted: keys.length });
}

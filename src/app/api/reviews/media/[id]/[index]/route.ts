import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { signedReadUrl, reviewsConfigured } from "@/lib/reviews-s3";
import type { StoredMedia } from "@/lib/review-submission";

/**
 * Stable address for an approved review's photo/video:
 *   /api/reviews/media/<reviewId>/<mediaIndex>            the file
 *   /api/reviews/media/<reviewId>/<mediaIndex>?poster=1   a video's preview frame
 * The bucket is private, so this looks the key up (approved reviews only).
 * Images (photos and video posters) are streamed back with a long cache header
 * so next/image can resize + cache them; a signed-URL redirect can't be
 * optimized or cached for long because its URL changes every time.
 * Videos still redirect to a short-lived signed link (range requests).
 */
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(req: Request, { params }: { params: Promise<{ id: string; index: string }> }) {
  const { id, index } = await params;
  const i = Number(index);
  if (!reviewsConfigured() || !UUID_RE.test(id) || !Number.isInteger(i) || i < 0) {
    return new NextResponse("Not found", { status: 404 });
  }

  const { data } = await supabase
    .from("review_submissions")
    .select("media")
    .eq("id", id)
    .eq("status", "approved")
    .maybeSingle();

  const item = (data?.media as StoredMedia[] | undefined)?.[i];
  if (!item || item.hidden) return new NextResponse("Not found", { status: 404 });

  const wantsPoster = new URL(req.url).searchParams.get("poster") === "1";
  const key = wantsPoster ? item.posterKey : item.key;
  if (!key) return new NextResponse("Not found", { status: 404 });

  const isImage = wantsPoster || item.type !== "video";
  const url = await signedReadUrl(key, 3600);

  if (isImage) {
    const upstream = await fetch(url);
    if (upstream.ok && upstream.body) {
      return new NextResponse(upstream.body, {
        headers: {
          "Content-Type": upstream.headers.get("content-type") ?? "image/jpeg",
          "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400",
        },
      });
    }
  }

  return NextResponse.redirect(url, {
    status: 302,
    headers: { "Cache-Control": "public, max-age=900, s-maxage=900" },
  });
}

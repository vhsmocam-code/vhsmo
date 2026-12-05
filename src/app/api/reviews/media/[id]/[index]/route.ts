import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { signedReadUrl, reviewsConfigured } from "@/lib/reviews-s3";
import type { StoredMedia } from "@/lib/review-submission";

/**
 * Stable address for an approved review's photo/video:
 *   /api/reviews/media/<reviewId>/<mediaIndex>            the file
 *   /api/reviews/media/<reviewId>/<mediaIndex>?poster=1   a video's preview frame
 * The bucket is private, so this looks the key up (approved reviews only) and
 * redirects to a short-lived signed link. The redirect itself is cached a bit.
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

  const url = await signedReadUrl(key, 3600);
  return NextResponse.redirect(url, {
    status: 302,
    headers: { "Cache-Control": "public, max-age=900, s-maxage=900" },
  });
}

import { supabase } from "@/lib/supabase";
import type { ReviewMedia, WallFinish, WallReview } from "@/lib/review-wall";
import type { StoredMedia } from "@/lib/review-submission";

/**
 * Approved reviews for the wall, newest first. A review only appears once its
 * `status` is set to `approved` in Supabase `review_submissions`.
 *
 * Media goes out as stable /api/reviews/media/... addresses (the bucket is
 * private; that route redirects to a short-lived signed link), so the cached
 * page never ends up holding an expired URL.
 *
 * Never throws: if Supabase or the table isn't there yet, the page simply has
 * no real reviews.
 */
export async function getApprovedReviews(limit = 60): Promise<WallReview[]> {
  try {
    const { data, error } = await supabase
      .from("review_submissions")
      .select("id, quote, handle, rating, finish, media")
      .eq("status", "approved")
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error || !data) return [];

    return data.map((row) => {
      const stored = (row.media ?? []) as StoredMedia[];
      // The URL index is the position in the stored array, so map first and drop hidden items after.
      const media: ReviewMedia[] = stored.flatMap((m, i): ReviewMedia[] => {
        if (m.hidden) return [];
        const src = `/api/reviews/media/${row.id}/${i}`;
        return [
          m.type === "video"
            ? { type: "video", src, poster: `${src}?poster=1`, alt: `Video from @${row.handle}`, w: m.w, h: m.h }
            : { type: "photo", src, alt: `Photo shot on the VHSMO by @${row.handle}`, w: m.w, h: m.h },
        ];
      });
      return {
        id: row.id as string,
        quote: row.quote as string,
        handle: row.handle as string,
        rating: row.rating as WallReview["rating"],
        finish: row.finish as WallFinish,
        media,
      };
    });
  } catch {
    return [];
  }
}

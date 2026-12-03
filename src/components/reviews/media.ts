import type { ReviewMedia, WallReview } from "@/lib/review-wall";

export type MediaItem = { review: WallReview; media: ReviewMedia; mediaIndex: number };

/** Every photo and clip across all reviews, in review order - what the
 *  lightbox steps through with ←/→. */
export function flattenMedia(reviews: WallReview[]): MediaItem[] {
  return reviews.flatMap((review) => review.media.map((media, mediaIndex) => ({ review, media, mediaIndex })));
}

import { DeleteObjectsCommand, S3Client } from "@aws-sdk/client-s3";
import { keyBelongsTo } from "@/lib/reviews-s3";

/**
 * Staging-only: remove a review's photos/videos from S3. Needs s3:DeleteObject
 * on <bucket>/<prefix>/* on the IAM user (the public form's policy has no delete).
 * Refuses any key that isn't inside the review's own folder.
 */
const s3 = new S3Client({ region: process.env.AWS_REGION });

export async function deleteReviewFiles(reviewId: string, keys: string[]): Promise<void> {
  const bucket = process.env.REVIEWS_S3_BUCKET;
  if (!bucket) throw new Error("REVIEWS_S3_BUCKET is not set");
  if (!keys.length) return;
  for (const key of keys) {
    if (!keyBelongsTo(reviewId, key)) throw new Error(`Refusing to delete outside the review's folder: ${key}`);
  }
  const res = await s3.send(
    new DeleteObjectsCommand({ Bucket: bucket, Delete: { Objects: keys.map((Key) => ({ Key })), Quiet: true } }),
  );
  if (res.Errors?.length) {
    throw new Error(res.Errors.map((e) => `${e.Key}: ${e.Code}`).join("; "));
  }
}

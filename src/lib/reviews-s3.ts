import { randomUUID } from "node:crypto";
import { GetObjectCommand, HeadObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { createPresignedPost } from "@aws-sdk/s3-presigned-post";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { MIME_EXT } from "@/lib/review-submission";

/**
 * S3 side of the review form. Uses the AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY
 * / AWS_REGION already in the environment for SES (the SDK reads them itself).
 * The IAM user only has s3:PutObject + s3:GetObject on <bucket>/<prefix>/*.
 *
 * The bucket stays private. Browsers upload with a short-lived presigned POST
 * (type and size are enforced by S3), and approved media is served through
 * /api/reviews/media/... which redirects to a short-lived presigned GET.
 */

const s3 = new S3Client({ region: process.env.AWS_REGION });

export const reviewsConfigured = () => Boolean(process.env.REVIEWS_S3_BUCKET && process.env.AWS_REGION);

const bucket = () => {
  const b = process.env.REVIEWS_S3_BUCKET;
  if (!b) throw new Error("REVIEWS_S3_BUCKET is not set");
  return b;
};

export const reviewsPrefix = () => (process.env.REVIEWS_S3_PREFIX || "review").replace(/^\/+|\/+$/g, "");

/** `review/<submissionId>/<n>-<random>.<ext>` */
export function newObjectKey(submissionId: string, index: number, type: string): string {
  const ext = MIME_EXT[type] ?? "bin";
  return `${reviewsPrefix()}/${submissionId}/${index}-${randomUUID().slice(0, 8)}.${ext}`;
}

/** True when `key` is inside this submission's own folder (no path tricks). */
export function keyBelongsTo(submissionId: string, key: string): boolean {
  const base = `${reviewsPrefix()}/${submissionId}/`;
  return key.startsWith(base) && !key.includes("..") && key.length < 200;
}

/** Upload slot: the browser POSTs a multipart form to `url` with `fields` + the file. */
export async function createUploadSlot(key: string, type: string, maxBytes: number) {
  return createPresignedPost(s3, {
    Bucket: bucket(),
    Key: key,
    Conditions: [
      ["content-length-range", 1, maxBytes],
      ["eq", "$Content-Type", type],
    ],
    Fields: { "Content-Type": type },
    Expires: 600,
  });
}

/** Size + type of an uploaded object, or null if it isn't there. */
export async function inspectObject(key: string): Promise<{ size: number; type: string } | null> {
  try {
    const head = await s3.send(new HeadObjectCommand({ Bucket: bucket(), Key: key }));
    return { size: head.ContentLength ?? 0, type: head.ContentType ?? "" };
  } catch {
    return null;
  }
}

/** Short-lived link for showing an approved photo/video. */
export function signedReadUrl(key: string, seconds = 3600): Promise<string> {
  return getSignedUrl(s3, new GetObjectCommand({ Bucket: bucket(), Key: key }), { expiresIn: seconds });
}

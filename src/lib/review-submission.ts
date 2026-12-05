/**
 * Rules for the /write-review form, shared by the client form and the API
 * routes so the two can't drift (same idea as refund-validation.ts). The
 * browser's checks are a convenience; the server re-runs all of them.
 */

/**
 * Videos are switched off: the form takes photos only and the server refuses
 * video uploads. Flip to true to bring them back (the upload, poster-frame and
 * playback code is all still in place). Videos already saved keep playing.
 */
export const ALLOW_VIDEO = false;

export const REVIEW_LIMITS = {
  maxFiles: 5,
  /** Raw photo picked by the reviewer. The browser shrinks it before upload. */
  imageMb: 10,
  videoMb: 50,
  quoteMin: 5,
  quoteMax: 800,
  handleMax: 40,
} as const;

/** Photos are re-encoded to JPEG in the browser (smaller, and it drops EXIF/GPS). */
export const PHOTO_TYPE = "image/jpeg";
export const POSTER_TYPE = "image/jpeg";
export const VIDEO_TYPES = ["video/mp4", "video/quicktime", "video/webm"] as const;

/** Size cap on what actually lands in S3, per kind. */
export const UPLOAD_MAX_BYTES = {
  photo: 8 * 1024 * 1024,
  poster: 2 * 1024 * 1024,
  video: REVIEW_LIMITS.videoMb * 1024 * 1024,
} as const;

/** What the reviewer agrees to; stored with the row as proof. */
export const MEDIA_WORD = ALLOW_VIDEO ? "photos or videos" : "photos";
export const CONSENT_TEXT = `I agree that VHSMO may publish my review, my Instagram handle, and any ${MEDIA_WORD} I submit on its website, Instagram and other marketing channels.`;

export type ReviewField = "rating" | "quote" | "finish" | "handle" | "email" | "consent";

export type ReviewValues = {
  rating: number;
  quote: string;
  finish: string;
  handle: string;
  email: string;
  consent: boolean;
};

export const REVIEW_FINISHES = ["Baby Pink", "Cosmic Black", "Cherry Red"] as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** "@Riya.M " -> "Riya.M". What the wall shows after the @. */
export function cleanHandle(raw: string): string {
  return raw.trim().replace(/^@+/, "").replace(/\s+/g, " ").slice(0, REVIEW_LIMITS.handleMax);
}

export function validateReviewField(field: ReviewField, v: ReviewValues): string | undefined {
  switch (field) {
    case "rating":
      return Number.isInteger(v.rating) && v.rating >= 1 && v.rating <= 5 ? undefined : "Please select a rating.";
    case "quote": {
      const n = v.quote.trim().length;
      if (n < REVIEW_LIMITS.quoteMin) return "Please write a short review.";
      if (n > REVIEW_LIMITS.quoteMax) return `Please keep your review under ${REVIEW_LIMITS.quoteMax} characters.`;
      return undefined;
    }
    case "finish":
      return (REVIEW_FINISHES as readonly string[]).includes(v.finish) ? undefined : "Please select your finish.";
    case "handle":
      return cleanHandle(v.handle).length >= 2 ? undefined : "Please enter your Instagram handle.";
    case "email":
      return EMAIL_RE.test(v.email.trim()) ? undefined : "Please enter a valid email address.";
    case "consent":
      return v.consent ? undefined : "Please confirm to submit your review.";
  }
}

export const REVIEW_FIELDS: ReviewField[] = ["rating", "quote", "finish", "handle", "email", "consent"];

export function validateReview(v: ReviewValues): Partial<Record<ReviewField, string>> {
  const errors: Partial<Record<ReviewField, string>> = {};
  for (const f of REVIEW_FIELDS) {
    const msg = validateReviewField(f, v);
    if (msg) errors[f] = msg;
  }
  return errors;
}

/** One file the browser wants an upload slot for. */
export type UploadRequest = {
  role: "photo" | "video" | "poster";
  type: string;
  size: number;
};

/** What the browser tells /api/reviews about each uploaded item. */
export type SubmittedMedia = {
  type: "photo" | "video";
  key: string;
  posterKey?: string;
  w: number;
  h: number;
};

/**
 * What we store per item: the submitted shape plus an admin-only `hidden` flag.
 * Hidden items stay in the row and in S3 but are not shown or served publicly.
 * Array positions never change, so /api/reviews/media/<id>/<index> stays stable.
 */
export type StoredMedia = SubmittedMedia & { hidden?: boolean };

export const MIME_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "video/mp4": "mp4",
  "video/quicktime": "mov",
  "video/webm": "webm",
};

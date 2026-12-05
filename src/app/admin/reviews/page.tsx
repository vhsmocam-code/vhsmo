import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { ADMIN_COOKIE, adminEnabled, validSession } from "@/lib/reviews-admin";
import { signedReadUrl } from "@/lib/reviews-s3";
import type { StoredMedia } from "@/lib/review-submission";
import { AdminLogin } from "./AdminLogin";
import { ReviewAdmin, type AdminReview } from "./ReviewAdmin";

/**
 * /admin/reviews - Moderate reviews submitted at /write-review:
 * see everything a reviewer sent, approve, take back to pending, or delete
 * (row + S3 files). Always on in this branch, behind a password; REVIEWS_ADMIN_DISABLED=1
 * turns it into a 404. See lib/reviews-admin.ts.
 */
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Review moderation",
  robots: { index: false, follow: false, nocache: true },
};

export default async function Page() {
  if (!adminEnabled()) notFound();

  const jar = await cookies();
  if (!validSession(jar.get(ADMIN_COOKIE)?.value)) return <AdminLogin />;

  const { data, error } = await supabase
    .from("review_submissions")
    .select("id, created_at, status, rating, quote, finish, handle, email, media, consent_at, consent_text, user_agent")
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <div className="container-px mx-auto max-w-3xl pt-28 pb-20 text-halide">
        <h1 className="display text-3xl">Review moderation</h1>
        <p className="mt-4 rounded-xl bg-red-950/60 p-4 text-sm text-red-200">
          Couldn&apos;t load reviews: {error.message}
        </p>
      </div>
    );
  }

  // The bucket is private: sign a 1h link for every file so this page can show them.
  const reviews: AdminReview[] = await Promise.all(
    (data ?? []).map(async (row) => {
      const media = await Promise.all(
        ((row.media ?? []) as StoredMedia[]).map(async (m) => ({
          type: m.type,
          w: m.w,
          h: m.h,
          hidden: Boolean(m.hidden),
          url: await signedReadUrl(m.key).catch(() => ""),
          posterUrl: m.posterKey ? await signedReadUrl(m.posterKey).catch(() => "") : undefined,
        })),
      );
      return {
        id: row.id as string,
        createdAt: row.created_at as string,
        status: row.status as AdminReview["status"],
        rating: row.rating as number,
        quote: row.quote as string,
        finish: row.finish as string,
        handle: row.handle as string,
        email: row.email as string,
        consentAt: row.consent_at as string,
        consentText: row.consent_text as string,
        userAgent: (row.user_agent as string | null) ?? "",
        media,
      };
    }),
  );

  return <ReviewAdmin reviews={reviews} />;
}

import type { Metadata } from "next";
import { WriteReviewForm } from "@/components/reviews/WriteReviewForm";

export const metadata: Metadata = {
  title: "Write a review",
  description: "Share your experience with VHSMO. Selected reviews may be featured on our website and Instagram.",
  robots: { index: false, follow: false },
};

const STEPS = [
  { title: "Submit", body: "Share your rating, a few words and, if you like, photos or a video." },
  { title: "We review", body: "Our team reads every submission before anything goes live." },
  { title: "Get featured", body: "Selected reviews appear on our website and Instagram." },
];

/**
 * /write-review - the review form on its own page, on the same Blue Hour as the
 * review wall. Submissions are saved as `pending` and only appear on the wall
 * once approved in Supabase.
 */
export default function Page() {
  return (
    <div className="bg-bluehour text-overexpose">
      <div className="container-px mx-auto grid max-w-6xl gap-10 pb-20 pt-28 sm:pt-32 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14 lg:pb-28">
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <p className="inline-flex rounded-full bg-darkroom/25 px-3 py-1 text-xs font-bold uppercase tracking-[0.15em]">
            Reviews
          </p>
          <h1 className="display mt-5 text-[clamp(2.4rem,5vw,4rem)] leading-[0.95]">
            Share your{" "}
            <span className="inline-block rounded-lg bg-kodak px-3 py-0.5 text-darkroom shadow-[0.15rem_0.25rem_0_rgba(0,0,0,0.3)]">
              review
            </span>
          </h1>
          <p className="mt-5 max-w-md text-[clamp(1rem,1.4vw,1.1rem)] leading-relaxed text-overexpose/90">
            Tell us about your experience with VHSMO. It takes about a minute, and selected reviews may be featured on
            our website and Instagram.
          </p>

          <ol className="mt-8 hidden space-y-5 lg:block">
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex gap-4">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-kodak text-sm font-bold text-darkroom">
                  {i + 1}
                </span>
                <div>
                  <p className="font-bold">{s.title}</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-overexpose/80">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </aside>

        <WriteReviewForm />
      </div>
    </div>
  );
}

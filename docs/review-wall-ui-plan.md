# Review Wall — UI plan

Status: **Phase 1 built with dummy data** (dev-only). Phase 2 = make it dynamic.

## 1. Goal

Turn "people like it" into "I should buy it". A shopper who scrolls the landing
page should, within ~10 seconds of reaching the wall, see:

1. **A number they trust** — rating, review count, % who'd recommend.
2. **Proof it works** — real photos and clips shot *on* the camera, not product shots.
3. **People like them** — name, city, finish, "Verified buyer".
4. **An easy next step** — Order, or add their own review.

## 2. How it fits with what already exists

The wall is **the second half of the Reviews chapter**, not a separate section.

| Piece | Job | Status |
|---|---|---|
| `landing/Reviews.tsx`: "Unboxed. Unfiltered." story reel | **Emotion.** Real Instagram stories, no ratings. | Live, untouched |
| **Review Wall**: "In their words." | **Proof.** Score, written reviews, photo/video, submit form. | Built, dummy data |

Both sit on one `bg-darkroom` band, split by a `.hairline`. The FAQ follows on paper, so the page keeps alternating dark and light.
Order: `… Reserve → feature strip → [story reel | hairline | review wall] → FAQ → Final CTA`. Mount id: `#review-wall`.

Later: a small "★ 4.8 · 126 reviews" link under the price in `PurchasePanel` that jumps to `#review-wall`.

## 3. Visual language (same system as the rest of the site)

Redesigned 2026-12-03 after the first pass looked like a different website (square shapes, handwriting everywhere, tilted taped cards, 3,000px tall, a photo strip duplicating Shot On).

- **Shapes:** rounded like everything else. Cards are `rounded-[1.5rem]` on `bg-darkroom-deep` with `ring-halide/10` (the reel cards' surface); chips, sort and buttons are `rounded-full`; form fields reuse checkout's `fieldCard` (`components/address/styles.ts`).
- **Buttons:** the PurchasePanel kodak pill (`rounded-full bg-kodak py-4 font-bold tracking-tight`, 5px glow on hover, press-scale). Secondary is an outline pill.
- **Type:** Sequel (Inter Tight stand-in) for all UI and card titles. Kids Word (`font-marker`) **only** for the headline highlight word, the one handwritten aside under the CTA, the form title's highlight, and the finish `Sticker` (as on reel cards).
- **No scrapbook on the wall:** no tilt, tape or sticker-bombing. That language belongs to the Story polaroids.
- **Colour:** Darkroom surface, Kodak for score/stars/CTA/active chip, Blue Hour only for the "Verified buyer" tick.
- **Stars:** `Stars tone="dark"` = solid Kodak. `tone="light"` (outlined) is kept for light surfaces.
- **Motion:** `Reveal` on header and cards, bars grow once, cards lift 4px on hover, dialogs fade and rise 0.3s. All honour reduced motion.

## 4. Layout (desktop ≥1024px)

```
──────────────────────────── hairline (under the story reel) ─────────────
[Preview · dummy data]
In their [words.]          4.7 ★★★★★              5★ ████████████ 11
sub line                   14 reviews · 93% …     4★ ██            2
                           (Write a review)       3★ ▏             1
                           got one? we'd love yours ↑   2★ / 1★
(All)(With photos)(With video)(Baby Pink)(Cosmic Black)(Cherry Red)  Sort ▾
Showing 6 of 14 reviews
╭──────────╮ ╭──────────╮ ╭──────────╮   masonry, 3 cols (2 tablet, 1 phone)
│ photo    │ │ ★★★★★    │ │ photo    │
│ ★★★★★ TOP│ │ Title    │ │ ★★★★★    │
│ Title    │ │ body…    │ │ Title    │
│ (AM) ✓ [Cherry Red]     │ …        │
│ 👍 48    │ ╰──────────╯ ╰──────────╯
╰──────────╯       ( Show more reviews (8) )
```

About 1,950px at 1280×800 with 6 cards (was 3,000+). Phones: scoreboard stacks, chips swipe, one column, form is a bottom sheet, lightbox stacks media over text.

## 5. Components

```
components/reviews/
  ReviewWall.tsx        section shell, header, filter/sort/paging, dialogs state
  RatingSummary.tsx     inline scoreboard: big score, recommend %, bars, Write pill
  ReviewCard.tsx        one review on the reel-card surface
  MediaLightbox.tsx     Radix dialog: media left, dark review panel right, ←/→
  WriteReviewDialog.tsx Radix dialog: the submit form (checkout field styles)
  Stars.tsx             display stars, fractional, tone dark/light
  media.ts              flattenMedia() for the lightbox
lib/review-wall.ts      types, DUMMY data, summarize(), copy
```

The "Shot on VHSMO" media strip was removed: the Shot On section already shows those photos. Media lives in the cards and the lightbox.

### Review card (top → bottom)
1. Media edge to edge (4:3 photo, square crop for 9:16 video), play badge, "+N more" pill.
2. Stars, "Top review" pill if featured, date.
3. Title (Sequel bold), body (4-line clamp, "Read more" in Kodak).
4. Optional **VHSMO replied** panel (`rounded-2xl bg-halide/[0.06]`).
5. Author: Kodak initials avatar, name · city, ✓ Verified buyer, finish `Sticker`.
6. 👍 Helpful (n), toggles.

### Filters & sort
Chips: All · With photos · With video · Baby Pink · Cosmic Black · Cherry Red. Sort: Most helpful (default, featured first) · Newest · Highest · Lowest. Empty state with a "Show all reviews" pill.

### Write-a-review form
Star picker (radio group) · finish chips · headline · review (20–600 chars, counter) · name · city (optional) · order email (private, to verify) · upload (≤5 files; images ≤10 MB, one video ≤50 MB, previews + remove) · consent → thank-you state.

### Lightbox
Opens from any card's media; arrows and ←/→ move through every photo/clip on the wall; video autoplays muted with controls; counter pill top-left; Esc/backdrop closes; "Get yours →" pill.

## 6. Trust rules (non-negotiable)

- **Dummy data never ships to production.** The wall renders only when
  `NODE_ENV !== "production"` or `NEXT_PUBLIC_SHOW_DUMMY_REVIEWS=1`, and shows a
  visible "PREVIEW · DUMMY DATA" tag. Fake reviews on a live store are a consumer-law
  and brand-trust problem, and the story reel above literally promises "we didn't stage a single one".
- Summary numbers are **computed from the visible reviews**, never hard-coded.
- Show critical reviews. Don't hide 3★. Reply instead.
- "Verified buyer" is only shown when the submit email matches an order (Phase 2). No order match = still publishable, just no tick.
- Never use a real buyer's story screenshot as a fake reviewer's photo.

## 7. Data model (dummy now → dynamic later)

The UI already reads this shape (`WallReview` in `lib/review-wall.ts`), so going
dynamic is a data-source swap, not a redesign.

```ts
WallReview { id, rating 1–5, title, body, name, city, finish, verified,
             date (ISO), helpful, media[], featured?, reply? }
ReviewMedia = { type:"photo", src, alt, w, h }
            | { type:"video", src, poster, alt, w, h }
```

Phase 2 Supabase (matches how `stock_notifications` / `international_orders` were done):

- `reviews` — the fields above + `status` (`pending|approved|rejected`), `email` (private), `order_id`, `created_at`.
- `review_media` — `review_id`, `kind`, `storage_path`, `poster_path`, `w`, `h`, `sort`.
- Storage bucket `review-media` (public read, upload only via signed URL from our API).
- `review_votes` — `review_id` + anonymous `voter_id` cookie, unique pair (stops double "helpful").
- `POST /api/reviews` (zod-validated, shared client/server schema like `lib/refund-validation.ts`; rate-limited; honeypot field), `POST /api/reviews/upload-url`, `POST /api/reviews/[id]/helpful`.
- Moderation: reviews land `pending`; approve in Supabase (or a tiny admin page) → visible. Notify via the existing email sender.
- Server-fetch approved reviews in `page.tsx`, pass to `ReviewWall` as props; revalidate hourly. Videos: compress to ≤720p before upload, serve with `poster` and `preload="none"`.

## 8. Performance & a11y

- Only posters/thumbnails load on the page; video files load inside the lightbox only.
- `next/image` with real `sizes`; first six cards eager-ish, rest lazy; "Load more" paging instead of rendering 100s.
- Filter chips are `aria-pressed` buttons; star picker is a `radiogroup`; dialogs have titles; all media has alt text; tap targets ≥44px; contrast checked (no Kodak-on-white text).

## 9. Phases

1. ✅ **UI + dummy data**: all of §4–5 working with fake reviews, restyled to the site system; form has no backend.
2. **Backend** — tables, bucket, API, moderation, swap dummy data for Supabase, delete the dummy-data flag.
3. **Growth** — post-delivery review-request email (link prefilled with order email), "★ rating" under the price in `PurchasePanel`, `Review`/`AggregateRating` JSON-LD for Google stars, Instagram-handle field + "Feature me" consent.

## 10. Open questions for you

- Should reviewers be able to post **without** an order (open) or only buyers (email must match an order)?
- Do you want star **ratings** at all, given the story reel is deliberately rating-free? (Plan assumes yes, the wall is the "proof" half.)
- Video length cap for uploads (plan assumes ~30 s / 50 MB).

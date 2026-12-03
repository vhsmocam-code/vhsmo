# Review Wall — UI plan

Status: **Phase 1 built with dummy data** (dev-only). Phase 2 = make it dynamic.

## 1. Goal

Make other people want one, the way a friend's camera roll does, not the way an app store does.
**No statistics.** No star ratings, scores, "% would recommend", review counts, helpful votes, dates, filters or sort. VHSMO is a camera brand with a Gen Z, nonchalant voice: a review is just what someone said, their @, which finish they have, and maybe a photo or clip.

## 2. How it fits with what already exists

The wall is **the second half of the Reviews chapter**, not a separate section.

| Piece | Job | Status |
|---|---|---|
| `landing/Reviews.tsx`: "Unboxed. Unfiltered." story reel | Real Instagram unboxing stories | Live, untouched |
| **Review wall**: "they said it, not us." | Short notes, photos and clips from buyers | Built, dummy data |

Both sit on one `bg-darkroom` band, split by a `.hairline`. The FAQ follows on paper.
Order: `… Reserve → feature strip → [story reel | hairline | review wall] → FAQ → Final CTA`. Mount id: `#review-wall`.

## 3. Visual language

History: v1 Play-Store wall (scores, bars, filters). v2 site-shaped but still stats. v3 two drifting rows, no numbers. v4 bento grid. **v5 (current): masonry columns** modelled on a KLIK reviews page the user shared (photo on top, short handwritten line underneath), minus KLIK's stars, review count, filter and "verified" tick.

- **Shapes:** `rounded-[1.25rem]` cards with the reel-card shadow; `rounded-full` pills (the full-width "drop yours" bar, "see more").
- **Voice:** lowercase, short, nonchalant ("ngl i haven't opened my phone camera since", "worth the wait fr"). Copy: "they said it, **not us.**" / "real notes from people who carry one. we just pinned them up." / "got one? drop yours →".
- **Type:** review lines in Kids Word (`font-marker`) so they read handwritten, like KLIK. @handles, buttons and UI in Sequel. This is the one place the marker font carries body text.
- **Colour:** photo/clip cards have a Halide (paper) body with Darkroom text, standing out on the Darkroom band like KLIK's white cards. Media-less notes alternate Darkroom-deep and Kodak. The play button is a Kodak circle; the photo-count chip is a paper pill.
- **Motion:** only a slight image zoom on hover (`motion-safe`). Shot On keeps the drift.

## 4. Layout

```
──────────────── hairline (under the story reel) ────────────────
[preview · dummy data]
they said it, [not us.]
real notes from people who carry one. we just pinned them up.
(──────────────── got one? drop yours → ────────────────)   full-width bar

╭────────────╮ ╭────────────╮      phone 2 cols · tablet 3 · desktop (lg+) 4
│ photo [▣+2]│ │ ▶ clip     │
├────────────┤ │            │      photo card: photo (4:3 or 4:5, alternating),
│ @handle [Cherry Red]      │      then @handle + finish sticker, then the line
│ the line in│ ├────────────┤      in marker, never clamped
│ marker     │ │ @handle …  │
╰────────────╯ ╰────────────╯      note card (no media): bigger marker line,
╭────────────╮                     @handle + sticker; Darkroom or Kodak
│ kodak note │ ...
                [ see more ]
```

Masonry is CSS columns (`columns-2 sm:columns-3 lg:columns-4`, items `break-inside-avoid`), so no JS and no hydration mismatch. Columns fill top to bottom, so keep the data mixed (photos, clip, notes) rather than grouped.

"See more" (CSS-only hide): phones show 6 cards, tablets 9, desktop 12 (three per column).

## 5. Components

```
components/reviews/
  ReviewWall.tsx        header, drop-yours bar, masonry <ul>, see more, lightbox + form state
  ReviewCard.tsx        media card (photo/clip + paper body) and note card; Byline = @handle + finish sticker
  MediaLightbox.tsx     Radix dialog: media left; line, @handle, finish, "get yours" right
  WriteReviewDialog.tsx "drop yours" form (checkout field styles)
  media.ts              flattenMedia() for the lightbox
lib/review-wall.ts      types, copy, DUMMY data
components/brand/DriftRow.tsx   drift/drag row, only used by Shot On
```

The media area of a card is one `<button>` ("Open photo from @handle"); the play circle and count chip are decorative.

### "drop yours" form
say it however (5–600 chars, counter; lines over 140 chars are clamped on the wall with "read more") · photos or a clip (≤5 files; photos ≤10 MB, one clip ≤50 MB, previews + remove) · which one's yours (finish chips) · your @ or name · email ("just so we know it's you. never shown.") · consent → "got it. thank you / you might end up up there." No star rating, headline or city.

### Lightbox
Opens from any photo/clip; arrows and ←/→ walk every photo and clip on the wall; clips autoplay muted with controls; counter pill top-left; Esc/backdrop closes.

## 6. Trust rules (non-negotiable)

- **Dummy data never ships to production.** The wall renders only when
  `NODE_ENV !== "production"` or `NEXT_PUBLIC_SHOW_DUMMY_REVIEWS=1`, and shows a
  visible "PREVIEW · DUMMY DATA" tag. Fake reviews on a live store are a consumer-law
  and brand-trust problem, and the story reel above literally promises "we didn't stage a single one".
- No numbers on the wall at all: no stars, scores, counts or votes.
- The email is only used to check the person bought one (Phase 2). It is never shown.
- Never use a real buyer's story screenshot as a fake reviewer's photo.

## 7. Data model (dummy now → dynamic later)

The UI already reads this shape (`WallReview` in `lib/review-wall.ts`), so going
dynamic is a data-source swap, not a redesign.

```ts
WallReview  { id, quote, handle, finish, media[] }
ReviewMedia = { type:"photo", src, alt, w, h }
            | { type:"video", src, poster, alt, w, h }
```

Phase 2 Supabase (matches how `stock_notifications` / `international_orders` were done):

- `reviews` — the fields above + `status` (`pending|approved|rejected`), `email` (private, used to match an order), `order_id`, `created_at`. Nothing is rated or counted.
- `review_media` — `review_id`, `kind`, `storage_path`, `poster_path`, `w`, `h`, `sort`.
- Storage bucket `review-media` (public read, upload only via signed URL from our API).
- `POST /api/reviews` (zod-validated, shared client/server schema like `lib/refund-validation.ts`; rate-limited; honeypot field), `POST /api/reviews/upload-url`.
- Moderation: reviews land `pending`; approve in Supabase (or a tiny admin page) → visible. Notify via the existing email sender.
- Server-fetch approved reviews in `page.tsx`, pass to `ReviewWall` as props; revalidate hourly. Videos: compress to ≤720p before upload, serve with `poster` and `preload="none"`.

## 8. Performance & a11y

- Only posters/thumbnails load on the page; video files load inside the lightbox only.
- `next/image` with real `sizes`; first six cards eager-ish, rest lazy; "Load more" paging instead of rendering 100s.
- Filter chips are `aria-pressed` buttons; star picker is a `radiogroup`; dialogs have titles; all media has alt text; tap targets ≥44px; contrast checked (no Kodak-on-white text).

## 9. Phases

1. ✅ **UI + dummy data**: §3–5 working with fake reviews (v5: no stats, masonry cards); form has no backend.
2. **Backend** — tables, bucket, API, moderation, swap dummy data for Supabase, delete the dummy-data flag.
3. **Growth** — post-delivery "drop yours" email (link prefilled with order email), reshare the best ones to Instagram.

## 10. Open questions for you

- Should people be able to post **without** an order (open) or only buyers (email must match an order)?
- Video length cap for uploads (plan assumes ~30 s / 50 MB).

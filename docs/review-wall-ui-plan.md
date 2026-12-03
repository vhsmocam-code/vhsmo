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

History: v1 was a Play-Store-style wall (scores, bars, filters) in square scrapbook cards. v2 matched the site's shapes but kept the stats. v3 dropped every number and let the reviews drift in two rows. **v4 (current) is a bento grid** modelled on a reference the user shared (big text card, tall video tile, photo tiles with a round "+"), still with no stars, dates or counts.

- **Shapes:** `rounded-[1.5rem]` tiles (`1.1rem` on phones) with `ring-halide/10` and the reel-card shadow; `rounded-full` pills.
- **Voice:** lowercase, short, nonchalant ("ngl i haven't opened my phone camera since", "worth the wait fr"). Copy: "they said it, **not us.**" / "real notes from people who carry one. we just pinned them up." / "got one? drop yours →".
- **Type:** Sequel for the lines and UI. Kids Word only on the headline highlight, the form title highlight, and finish `Sticker`s.
- **Colour:** Darkroom surface; notes alternate Darkroom-deep and Kodak (Darkroom text); the play button is a Kodak circle; the photo "+" is an Overexpose circle that turns Kodak on hover.
- **Motion:** none beyond a slight image zoom on hover (`motion-safe` only). Shot On keeps the drift.

## 4. Layout

```
──────────────── hairline (under the story reel) ────────────────
[preview · dummy data]
they said it, [not us.]
real notes from people who carry one. we just pinned them up.

phone / tablet (3 cols)            desktop (6 cols)
╭───────────────╮╭─────╮           ╭─────────╮╭───╮╭─────────╮╭───╮
│ note 2×2      ││clip │           │ note    ││ ▶ ││ note    ││ + │
│               ││1×2 ▶│           │         ││   ││ (kodak) │├───┤
╰───────────────╯╰─────╯           ╰─────────╯╰───╯╰─────────╯│ + │
╭───────────────╮╭─────╮           ...4 more rows...          ╰───╯
│ note (kodak)  ││  +  │           last row: wide note 2×1, two
│               │├─────┤           photos, "got one? drop yours" 2×1
╰───────────────╯│  +  │
   [see more] [drop yours →]
```

| Tile | Span | Content |
| --- | --- | --- |
| note | 2×2 | finish sticker, the line (big), monogram avatar + @handle |
| note-wide (line ≤ 24 chars) | 2×1 | the line, avatar + @handle, sticker (sm+) |
| clip | 1×2 | poster, Kodak play circle, line (sm+) + @handle |
| photo | 1×1 | photo, @handle, round "+", `+N` chip if more photos |
| drop yours | 2×1 | dashed tile that opens the form |

Grid: `grid-flow-dense`, 3 cols below `lg`, 6 from `lg`; row height 8.5rem → 10.5rem (sm) → 10rem (lg) → 11.5rem (xl). Phones and tablets show the first 5 tiles until "see more" (CSS-only hide, so SSR matches); desktop shows all.

**Packing:** the dummy order (`reviewWallData`) is tuned so both widths pack with no holes: note, clip, note, photo ×3, note, photo, note, photo ×2, wide note, photo ×2, drop-yours tile. When real reviews arrive, order them by the same rhythm (or compute it) and re-check both widths.

## 5. Components

```
components/reviews/
  ReviewWall.tsx        header, bento <ul>, see more, CTA, lightbox + form state
  ReviewTile.tsx        tileKind(), TILE_SPAN, ReviewTile (note/clip/photo), DropYoursTile
  MediaLightbox.tsx     Radix dialog: media left; line, @handle, finish, "get yours" right
  WriteReviewDialog.tsx "drop yours" form (checkout field styles)
  media.ts              flattenMedia() for the lightbox
lib/review-wall.ts      types, copy, DUMMY data
components/brand/DriftRow.tsx   drift/drag row, now only used by Shot On
```

Media tiles are a single `<button>` (the "+" and play circle are decorative), labelled "Open photo from @handle: line".

### "drop yours" form
say it however (5–280 chars, counter) · photos or a clip (≤5 files; photos ≤10 MB, one clip ≤50 MB, previews + remove) · which one's yours (finish chips) · your @ or name · email ("just so we know it's you. never shown.") · consent → "got it. thank you / you might end up up there." No star rating, headline or city.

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

1. ✅ **UI + dummy data**: §3–5 working with fake reviews (v4: no stats, bento grid); form has no backend.
2. **Backend** — tables, bucket, API, moderation, swap dummy data for Supabase, delete the dummy-data flag.
3. **Growth** — post-delivery "drop yours" email (link prefilled with order email), reshare the best ones to Instagram.

## 10. Open questions for you

- Should people be able to post **without** an order (open) or only buyers (email must match an order)?
- Video length cap for uploads (plan assumes ~30 s / 50 MB).

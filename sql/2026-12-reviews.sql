-- Customer reviews submitted from /write-review.
-- Run in the Supabase SQL editor BEFORE deploying. Safe to re-run.
--
-- Flow: the form uploads photos/videos straight to S3 (vhsmo-media/review/<id>/...)
-- and POSTs the text + S3 keys to /api/reviews, which inserts a row here with
-- status = 'pending'. Nothing shows on the site until you set status = 'approved'
-- (Table editor -> review_submissions -> change the status cell).
--
-- RLS is on with no policies: only the server (service role key) can read or
-- write this table. The email is never sent to the browser.

create table if not exists review_submissions (
  id           uuid primary key,                       -- also the S3 folder name
  created_at   timestamptz not null default now(),
  status       text not null default 'pending'
               check (status in ('pending', 'approved', 'rejected')),

  rating       smallint not null check (rating between 1 and 5),
  quote        text not null check (char_length(quote) between 5 and 600),
  finish       text not null check (finish in ('Baby Pink', 'Cosmic Black', 'Cherry Red')),
  handle       text not null,                          -- shown on the wall, no leading @
  email        text not null,                          -- private, for verification only

  -- [{ "type": "photo", "key": "...", "w": 1280, "h": 960 },
  --  { "type": "video", "key": "...", "posterKey": "...", "w": 720, "h": 1280 }]
  media        jsonb not null default '[]'::jsonb,

  -- Proof of what the reviewer agreed to, and when.
  consent_at   timestamptz not null default now(),
  consent_text text not null,
  user_agent   text
);

alter table review_submissions enable row level security;

create index if not exists review_submissions_status_created_idx
  on review_submissions (status, created_at desc);
create index if not exists review_submissions_email_created_idx
  on review_submissions (lower(email), created_at desc);

-- Check: the table exists and is empty.
select count(*) as submissions from review_submissions;

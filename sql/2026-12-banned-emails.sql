-- Emails that may not check out. Run once in the Supabase SQL editor.
-- Ban: insert a row with `email` (and optionally `reason`). Unban: delete it.
create table if not exists public.banned_emails (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  reason text,
  created_at timestamptz not null default now(),
  -- Same rules as normalizeEmail() in src/lib/cod/core.ts: lowercase, drop
  -- +tags, drop Gmail dots. Keep the two in step.
  email_key text unique generated always as (
    case
      when split_part(lower(btrim(email)), '@', 2) in ('gmail.com', 'googlemail.com')
        then replace(split_part(split_part(lower(btrim(email)), '@', 1), '+', 1), '.', '') || '@gmail.com'
      else split_part(split_part(lower(btrim(email)), '@', 1), '+', 1)
        || '@' || split_part(lower(btrim(email)), '@', 2)
    end
  ) stored
);

-- Only the server (service role) may read the list.
alter table public.banned_emails enable row level security;

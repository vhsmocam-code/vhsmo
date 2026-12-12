-- Retire the coupon codes: the ₹1,000 discount is now built into the price
-- (₹5,999, see src/lib/sale.ts), so no code is needed any more.
-- Run in the Supabase SQL editor. Safe to re-run.
--
-- The site no longer reads the coupons table at all, so this is only tidy-up:
-- it makes sure nobody can use the old codes if the old build is ever restored.

update coupons
   set active = false
 where code in ('C9R3L6', 'M7X2B5');

select code, active, expires_at, used_count, usage_limit
from coupons
where code in ('C9R3L6', 'M7X2B5');

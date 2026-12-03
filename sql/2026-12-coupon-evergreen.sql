-- Evergreen home-popup coupon M7X2B5: valid on the server for a year.
-- Run in the Supabase SQL editor. Safe to re-run.
--
-- The popup (src/components/promo/CouponPopup.tsx) shows a countdown that
-- restarts every 48 hours, but that is display only: this row is what the
-- server enforces (/api/coupon/validate and createOrder go through
-- validateCoupon). Keep code / value / minimum order in step with COUPON there.

insert into coupons (code, type, value, minimum_order, usage_limit, used_count, active, expires_at)
select 'M7X2B5', 'fixed', 1000, 0, 100000, 0, true, '2027-12-03 00:00:00+05:30'
where not exists (select 1 from coupons where code = 'M7X2B5');

-- Re-runs (or a row that already existed) just refresh these fields.
update coupons
   set type = 'fixed',
       value = 1000,
       minimum_order = 0,
       usage_limit = 100000,
       active = true,
       expires_at = '2027-12-03 00:00:00+05:30'   -- 3 Dec 2027, 12:00 AM IST
 where code = 'M7X2B5';

-- Check: active = true, expires_at a year out, used_count well below usage_limit.
select code, type, value, minimum_order, active, expires_at, used_count, usage_limit
from coupons
where code = 'M7X2B5';

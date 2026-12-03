-- Re-open the C9R3L6 popup coupon for 2 more days: run in the Supabase SQL editor.
-- Safe to re-run.
--
-- The server refuses a coupon whose expires_at has passed (both
-- /api/coupon/validate and createOrder go through validateCoupon), so this row
-- is what actually re-opens the offer. Keep it in step with COUPON.expiresAt in
-- src/components/promo/CouponPopup.tsx, which only drives the popup countdown.

update coupons
   set active = true,
       expires_at = '2026-12-05 14:00:00+05:30'   -- 5 Dec 2026, 2:00 PM IST (08:30 UTC)
 where code = 'C9R3L6';

-- Check: active should be true, expires_at the new date, and used_count still
-- below usage_limit (raise usage_limit if the cap was what ended it).
select code, active, expires_at, used_count, usage_limit
from coupons
where code = 'C9R3L6';

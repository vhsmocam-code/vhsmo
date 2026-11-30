-- 48-hour expiry for the C9R3L6 popup coupon: run in the Supabase SQL editor.
-- Safe to re-run.
--
-- The server already refuses a coupon whose expires_at has passed (both
-- /api/coupon/validate and createOrder go through validateCoupon), so this row
-- is what actually ends the offer. Keep it in step with COUPON.expiresAt in
-- src/components/promo/CouponPopup.tsx, which only drives the popup countdown.

update coupons
   set expires_at = '2026-12-02 16:30:00+05:30'   -- 2 Dec 2026, 4:30 PM IST (11:00 UTC)
 where code = 'C9R3L6';

-- Check: should show the new expires_at.
select code, active, expires_at, used_count, usage_limit
from coupons
where code = 'C9R3L6';

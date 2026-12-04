-- Make C9R3L6 the evergreen home-popup coupon again and retire M7X2B5.
-- Run in the Supabase SQL editor. Safe to re-run.
--
-- C9R3L6 now works exactly like M7X2B5 did: ₹1,000 off, no minimum order,
-- valid on the server for a year with effectively unlimited uses. The popup
-- (src/components/promo/CouponPopup.tsx) shows a countdown that restarts every
-- 48 hours, but that is display only: this row is what the server enforces
-- (/api/coupon/validate and createOrder go through validateCoupon).
--
-- Run this BEFORE (or right as) the popup change deploys: C9R3L6's row
-- otherwise still expires on 5 Dec 2026, 2:00 PM IST.

-- 1. C9R3L6 takes over M7X2B5's settings (created if the row is missing).
insert into coupons (code, type, value, minimum_order, usage_limit, used_count, active, expires_at)
select 'C9R3L6', 'fixed', 1000, 0, 100000, 0, true, '2027-12-04 00:00:00+05:30'
where not exists (select 1 from coupons where code = 'C9R3L6');

update coupons
   set type = 'fixed',
       value = 1000,
       minimum_order = 0,
       usage_limit = 100000,
       active = true,
       expires_at = '2027-12-04 00:00:00+05:30'   -- 4 Dec 2027, 12:00 AM IST
 where code = 'C9R3L6';

-- 2. Retire M7X2B5. Anyone who copied it from the popup will get "invalid"
--    at checkout from now on.
update coupons
   set active = false
 where code = 'M7X2B5';

-- Check: C9R3L6 active with a 2027 expiry and used_count well below
-- usage_limit; M7X2B5 inactive.
select code, type, value, minimum_order, active, expires_at, used_count, usage_limit
from coupons
where code in ('C9R3L6', 'M7X2B5')
order by code;

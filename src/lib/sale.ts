/**
 * The site-wide ₹1,000 sale. This replaces the old C9R3L6 coupon: instead of a
 * code the shopper has to paste, the discount is built into the price itself.
 *
 * Supabase `products.selling_price` still holds the regular price (₹6,999).
 * Everything that shows OR charges a price goes through `applySalePrice`, so
 * the storefront, the Razorpay amount, COD, emails and EasyEcom always agree.
 *
 * To end the sale, set SALE_DISCOUNT_INR to 0 (prices go back to the DB value).
 */

/** Rupees taken off every camera. */
export const SALE_DISCOUNT_INR = 1000;

/** The regular price the sale is measured against, in rupees. */
export const REGULAR_PRICE_INR = 6999;

/** What shoppers pay during the sale (5,999). */
export const SALE_PRICE_INR = REGULAR_PRICE_INR - SALE_DISCOUNT_INR;

/**
 * Regular DB price in, sale price out. A price already below the regular price
 * (e.g. someone later lowers it in Supabase) is left alone, so the discount can
 * never be applied twice.
 */
export function applySalePrice(dbPrice: number): number {
  if (SALE_DISCOUNT_INR <= 0 || dbPrice < REGULAR_PRICE_INR) return dbPrice;
  return Math.max(0, dbPrice - SALE_DISCOUNT_INR);
}

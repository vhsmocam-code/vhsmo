/**
 * Shared helpers for /track-order - used by both the form and the API route so
 * the two read customer input the same way.
 *
 * Shipments live in the Supabase `order_tracking` table (a WareIQ export).
 * Its `order_id` is `VHSMO-<suffix>`, where the suffix is the Razorpay order ID
 * after `order_` - so `order_TH12ab…` ships as `VHSMO-TH12ab…`. The suffix is
 * mixed-case and must be kept exactly; only the prefix is case-insensitive.
 */

import type { LiveTracking } from "@/lib/wareiq/types";

export const TRACKING_BASE_URL = "https://wareiq.wiq.app/tracking/";

/** Max characters accepted in the single search box. */
export const QUERY_MAX = 64;

// WareIQ re-creates edited orders as `VHSMO-XXXX-C` / `-R`, so hyphens are allowed.
const SUFFIX_RE = /^[A-Za-z0-9][A-Za-z0-9-]{5,40}$/;

/**
 * `order_XXXX`, `VHSMO-XXXX` (any case, `-` or `_`), or the bare `XXXX` →
 * `VHSMO-XXXX`. Returns null when what's left isn't a plausible ID.
 */
export function normalizeOrderId(input: string): string | null {
  const compact = input.trim().replace(/\s+/g, "");
  const suffix = compact.replace(/^(order|vhsmo)[-_]?/i, "");
  return SUFFIX_RE.test(suffix) ? `VHSMO-${suffix}` : null;
}

/** `VHSMO-XXXX` → `order_XXXX`, the form stored in `orders.razorpay_order_id`. */
export function toRazorpayOrderId(vhsmoId: string): string {
  return vhsmoId.replace(/^VHSMO-/, "order_");
}

/** `order_XXXX` → `VHSMO-XXXX`, the form stored in `order_tracking.order_id`. */
export function toTrackingOrderId(razorpayId: string): string {
  return razorpayId.replace(/^order_/, "VHSMO-");
}

export type TrackQuery = { kind: "orderId"; value: string };

/**
 * The search box takes an order ID only. Anything that isn't a plausible ID
 * (including a bare phone number) is rejected.
 */
export function detectQuery(input: string): TrackQuery | null {
  const raw = input.trim();
  if (!raw || raw.length > QUERY_MAX) return null;
  // Digits-only input is a phone number, never an order ID.
  if (/^[\d\s+()-]+$/.test(raw)) return null;
  const orderId = normalizeOrderId(raw);
  return orderId ? { kind: "orderId", value: orderId } : null;
}

/** Human-readable reason `detectQuery` rejected the input. */
export function queryError(input: string): string {
  if (!input.trim()) return "Enter your order ID.";
  return "That doesn't look like an order ID - it's in your confirmation email.";
}

export function trackingUrl(awb: string): string {
  return `${TRACKING_BASE_URL}${encodeURIComponent(awb.trim())}`;
}

/**
 * The only order fields the API ever sends to the browser. `awb` and
 * `trackingUrl` are null for a paid order that hasn't shipped yet.
 */
export type Shipment = {
  orderId: string;
  awb: string | null;
  status: string | null;
  courier: string | null;
  product: string | null;
  orderDate: string | null;
  expectedDelivery: string | null;
  deliveredDate: string | null;
  trackingUrl: string | null;
  /** Live data scraped from WareIQ; null when unavailable (falls back to DB). */
  live: LiveTracking | null;
};

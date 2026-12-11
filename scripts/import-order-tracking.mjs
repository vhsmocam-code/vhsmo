#!/usr/bin/env node
// Refresh Supabase `order_tracking` from a WareIQ orders export CSV.
//   node scripts/import-order-tracking.mjs <file.csv>             (dry run)
//   node scripts/import-order-tracking.mjs <file.csv> --execute   (upsert)
// Rows already in the table but absent from the CSV are left untouched.

import "dotenv/config";
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const TABLE = "order_tracking";

// CSV header -> table column. CSV-only columns (RVP *, Pickup Scheduled Count) are dropped.
const MAP = {
  "Order ID": "order_id", "Customer Name": "customer_name", "Customer Email": "customer_email",
  "Customer Phone": "customer_phone", "Order Date": "order_date", Courier: "courier", Weight: "weight",
  AWB: "awb", "Expected Delivery Date": "expected_delivery_date", Status: "status",
  Address_one: "address_one", Address_two: "address_two", City: "city", State: "state",
  Country: "country", Pincode: "pincode", "RTO Shield flag": "rto_shield_flag",
  "Pickup Point": "pickup_point", "Return Point": "return_point", Marketplace: "marketplace",
  Product: "product", SKU: "sku", Quantity: "quantity", "Order Type": "order_type",
  OrderAmount: "order_amount", "Collectable Amount": "collectable_amount",
  "Manifest Time": "manifest_time", "Pickup Date": "pickup_date", "Delivered Date": "delivered_date",
  "COD Verfication": "cod_verification", "COD Verified Via": "cod_verified_via",
  "COD Verification Time": "cod_verification_time", "NDR Verfication": "ndr_verification",
  "NDR Verified Via": "ndr_verified_via", PDD: "pdd", ShippingCharges: "shipping_charges",
  InvoiceNo: "invoice_no", InvoiceDate: "invoice_date", OrderDiscount: "order_discount",
  ProductAmount: "product_amount", CGST: "cgst", SGST: "sgst", IGST: "igst",
  "WareIQ ID": "wareiq_id", ReturnAWB: "return_awb", Zone: "zone", MRP: "mrp",
  "Unprocessed Reason": "unprocessed_reason", "Import Date": "import_date",
  "Volumetric Weight": "volumetric_weight", "SKU Unit": "sku_unit",
  "EDD Update Count": "edd_update_count", "Last NDR": "last_ndr", "Attempt count": "attempt_count",
  "Attempt List": "attempt_list", "First Attempt": "first_attempt", "Last Attempt": "last_attempt",
  QC_Video: "qc_video", QC_Image_1: "qc_image_1", QC_Image_2: "qc_image_2", QC_Image_3: "qc_image_3",
  QC_Image_4: "qc_image_4", QC_Image_5: "qc_image_5", QC_Image_6: "qc_image_6",
  "Is package intact": "is_package_intact", "Warehouse return receipt date": "warehouse_return_receipt_date",
  "Warehouse return inward date": "warehouse_return_inward_date",
  "App return capture date": "app_return_capture_date", "WH QC status": "wh_qc_status",
  "Is QC raised": "is_qc_raised", "Damage Reason": "damage_reason",
  otp_verified_rto: "otp_verified_rto", otp_verified_delivery: "otp_verified_delivery",
  whatsapp_verified_rto: "whatsapp_verified_rto",
};

const TIMESTAMPS = new Set([
  "order_date", "manifest_time", "pickup_date", "delivered_date", "cod_verification_time", "pdd",
  "import_date", "first_attempt", "last_attempt", "warehouse_return_receipt_date",
  "warehouse_return_inward_date", "app_return_capture_date",
]);
const DATES = new Set(["expected_delivery_date", "invoice_date"]);
const NUMBERS = new Set([
  "weight", "order_amount", "collectable_amount", "shipping_charges", "order_discount",
  "product_amount", "cgst", "sgst", "igst", "mrp", "volumetric_weight",
]);
const INTS = new Set(["quantity", "edd_update_count", "attempt_count"]);

function parseCsv(text) {
  const rows = [];
  let row = [], field = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else q = false; }
      else field += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); field = "";
      if (row.length > 1 || row[0] !== "") rows.push(row);
      row = [];
    } else field += c;
  }
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  return rows;
}

const blank = (v) => v == null || v.trim() === "" || v.trim() === "N/A" || v.trim() === "None";

function convert(col, raw, warn) {
  const v = raw.trim();
  if (TIMESTAMPS.has(col)) {
    if (blank(v)) return null;
    // "10 Dec 2026, 15:38:27" (First/Last Attempt) -> ISO
    const m = v.match(/^(\d{1,2}) (\w{3}) (\d{4}),? (\d{2}:\d{2}:\d{2})$/);
    if (m) {
      const idx = "JanFebMarAprMayJunJulAugSepOctNovDec".indexOf(m[2]);
      if (idx < 0 || idx % 3) { warn(`${col}: bad date: ${v}`); return null; }
      const mon = String(idx / 3 + 1).padStart(2, "0");
      return `${m[3]}-${mon}-${m[1].padStart(2, "0")}T${m[4]}`;
    }
    return v.replace(" ", "T");
  }
  if (DATES.has(col)) return blank(v) ? null : v.slice(0, 10);
  if (NUMBERS.has(col) || INTS.has(col)) {
    if (blank(v)) return null;
    const n = Number(v);
    if (!Number.isFinite(n)) { warn(`${col}: not a number: ${v}`); return null; }
    return INTS.has(col) ? Math.round(n) : n;
  }
  if (col === "awb") return blank(v) ? null : v;
  // Text flags keep a literal "N/A"/"None" like existing rows; only truly empty -> null.
  return v === "" ? null : v;
}

const file = process.argv[2];
const execute = process.argv.includes("--execute");
if (!file || file.startsWith("--")) { console.error("Usage: import-order-tracking.mjs <file.csv> [--execute]"); process.exit(1); }

const [header, ...body] = parseCsv(readFileSync(file, "utf8").replace(/^﻿/, ""));
const missing = Object.keys(MAP).filter((h) => !header.includes(h));
if (missing.length) { console.error("CSV is missing expected columns:", missing.join(", ")); process.exit(1); }

const warnings = [];
const byId = new Map();
let dupes = 0;
for (const cells of body) {
  const rec = {};
  header.forEach((h, i) => {
    const col = MAP[h];
    if (col) rec[col] = convert(col, cells[i] ?? "", (m) => warnings.push(`${cells[0]} ${m}`));
  });
  if (!rec.order_id) { warnings.push("row without Order ID skipped"); continue; }
  const prev = byId.get(rec.order_id);
  if (prev) {
    dupes++;
    // Keep the live row: prefer one with an AWB, else the newer order date.
    const keepNew = prev.awb && !rec.awb ? false : !prev.awb && rec.awb ? true : (rec.order_date ?? "") >= (prev.order_date ?? "");
    if (!keepNew) continue;
  }
  byId.set(rec.order_id, rec);
}
const records = [...byId.values()];

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

const existing = new Map();
for (let from = 0; ; from += 1000) {
  const { data, error } = await supabase.from(TABLE).select("order_id,status").range(from, from + 999);
  if (error) throw error;
  for (const r of data) existing.set(r.order_id, r.status);
  if (data.length < 1000) break;
}
const toUpdate = records.filter((r) => existing.has(r.order_id));
const toInsert = records.filter((r) => !existing.has(r.order_id));
const statusChanged = toUpdate.filter((r) => existing.get(r.order_id) !== r.status).length;
const csvIds = new Set(records.map((r) => r.order_id));
const untouched = [...existing.keys()].filter((id) => !csvIds.has(id)).length;

console.log(`CSV rows: ${body.length}, duplicates collapsed: ${dupes}, unique orders: ${records.length}`);
console.log(`Table now: ${existing.size} rows`);
console.log(`Will update: ${toUpdate.length} (status changes: ${statusChanged}), insert: ${toInsert.length}, left untouched: ${untouched}`);
if (warnings.length) console.log("Warnings:\n  " + warnings.slice(0, 20).join("\n  "));

if (!execute) { console.log("Dry run only. Re-run with --execute to write."); process.exit(0); }

const now = new Date().toISOString();
async function write(rows, upsert) {
  for (let i = 0; i < rows.length; i += 100) {
    const chunk = rows.slice(i, i + 100).map((r) => ({ ...r, updated_at: now }));
    const { error } = upsert
      ? await supabase.from(TABLE).upsert(chunk, { onConflict: "order_id" })
      : await supabase.from(TABLE).insert(chunk);
    if (error) throw error;
  }
}
try {
  await write(records, true);
} catch (e) {
  // No unique constraint on order_id -> upsert unusable; update row by row, insert the rest.
  console.warn("Upsert failed (" + e.message + "); falling back to update/insert.");
  for (const r of toUpdate) {
    const { error } = await supabase.from(TABLE).update({ ...r, updated_at: now }).eq("order_id", r.order_id);
    if (error) throw error;
  }
  await write(toInsert, false);
}
const { count } = await supabase.from(TABLE).select("*", { count: "exact", head: true });
console.log(`Done. order_tracking now has ${count} rows.`);

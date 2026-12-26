import test from "node:test";
import assert from "node:assert/strict";
import { renderAbandonedEmail, firstNameOf, ABANDONED_SUBJECT } from "../src/lib/email/templates.ts";

const URL_ = "https://www.vhsmo.com/checkout";

test("subject is the agreed one", () => {
  assert.equal(ABANDONED_SUBJECT, "Complete your VHSMO order! 📸");
});

test("first name only, with a fallback", () => {
  assert.equal(firstNameOf("Aisha Khan"), "Aisha");
  assert.equal(firstNameOf("  "), "there");
  assert.equal(firstNameOf(null), "there");
});

test("html and text carry the full message and the link", () => {
  const { html, text } = renderAbandonedEmail({ name: "Aisha Khan", checkoutUrl: URL_ });
  for (const out of [html, text]) {
    assert.match(out, /Hey Aisha,/);
    assert.match(out, /reserved for (<strong>)?10 minutes/);
    assert.match(out, /FLAT ₹1,000 OFF/);
    assert.match(out, /team@vhsmo\.com/);
    assert.match(out, /Team VHSMO/);
    assert.ok(out.includes(URL_));
  }
  assert.match(html, /<!doctype html>/i);
  assert.match(html, />Complete your order</);
});

test("a hostile name cannot inject markup", () => {
  const { html } = renderAbandonedEmail({ name: '<script>alert(1)</script>', checkoutUrl: URL_ });
  assert.ok(!html.includes("<script>"));
});

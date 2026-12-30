import { test } from "node:test";
import assert from "node:assert/strict";
import { check, analysis, seed, margin, gain, pct } from "../core.js";
test("monthly totals and weighted margin", () => {
  const a = analysis(check(seed));
  assert.equal(a.revenue, 326500);
  assert.equal(a.orders, 2354);
  assert.equal(a.profit, 126400);
  assert.equal(pct(a.rate), "38.7%");
});
test("zero denominator has no rate", () => {
  assert.equal(margin(["Apr", 0, 3]), null);
  assert.equal(gain(1, 0), null);
});
test("decimal costs and negative margins", () => {
  assert.equal(
    analysis(
      check([
        ["May", 0.12, 1.12, 1],
        ["Jun", 1.12, 1.14, 0],
      ]),
    ).profit,
    -1.02,
  );
});
test("invalid or duplicate rows", () => {
  for (const row of [
    ["jan", 1, 2, 3],
    ["Sep", 1, 2, 1.3],
    ["Sep", 1, -2, 1],
    ["Sep", "", "", 1],
    ["=123", 1, 2, 3],
  ])
    assert.throws(() => check([...seed, row]));
});

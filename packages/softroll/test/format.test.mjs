import assert from "node:assert/strict";
import test from "node:test";
import { increasing, split } from "../src/core/format.ts";

test("a carry keeps ones, tens and fractional digits keyed by place", () => {
  const formatter = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
  });
  const keys = (value) => split(value, formatter).map((part) => part.key);
  assert.deepEqual(keys(99.99), [1, 0, "decimal", -1, -2]);
  assert.deepEqual(keys(100), [2, 1, 0, "decimal", -1, -2]);
  assert.deepEqual(keys(1000), [3, "group3", 2, 1, 0, "decimal", -1, -2]);
});

test("all formatted parts survive signs, compact units, grouping and bidi marks", () => {
  for (const [locale, options] of [
    ["en-US", { notation: "compact" }],
    ["en-IN", { signDisplay: "always" }],
    ["fr-FR", { style: "currency", currency: "EUR" }],
    ["ar-EG", { style: "currency", currency: "USD" }],
    ["fa-IR", { style: "percent" }],
    ["en-u-nu-mathbold", { minimumFractionDigits: 2 }],
  ]) {
    const formatter = new Intl.NumberFormat(locale, options);
    for (const value of [
      -123456789.12,
      -0,
      0,
      999,
      1000,
      12345678901234567890n,
    ]) {
      const parts = split(value, formatter);
      assert.equal(parts.map((p) => p.text).join(""), formatter.format(value));
      assert.equal(new Set(parts.map((p) => p.key)).size, parts.length);
    }
  }
});

test("decimal strings preserve precision in the displayed digits and direction", () => {
  const formatter = new Intl.NumberFormat("en-US");
  const amount = "900719925474099312345.021";
  assert.equal(
    split(amount, formatter)
      .map((p) => p.text)
      .join(""),
    "900,719,925,474,099,312,345.021",
  );
  for (const [low, high] of [
    ["9", "10"],
    ["900719925474099312345.02", amount],
    ["-900719925474099312345.021", "-900719925474099312345.02"],
    [9007199254740992n, "9007199254740993"],
    ["0.000000000000000000001", 1],
  ]) {
    assert.equal(increasing(high, low), true);
    assert.equal(increasing(low, high), false);
  }
  assert.equal(increasing("001.20", "1.2"), false);
});

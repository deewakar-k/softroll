import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { SoftRoll } from "@dazai/softroll";

test("the published React entry keeps its Next.js client boundary", () => {
  const entry = new URL(import.meta.resolve("@dazai/softroll"));
  assert.match(readFileSync(entry, "utf8"), /^["']use client["'];/);
});

test("server output is a single formatted span with no motion attributes", () => {
  const html = renderToString(
    createElement(SoftRoll, {
      value: 12,
      format: { style: "unit", unit: "percent", unitDisplay: "narrow" },
      motion: { stagger: 0 },
      className: "volume",
      "aria-live": "polite",
    }),
  );
  assert.equal(html, '<span class="volume" aria-live="polite">12%</span>');
});

test("the default locale is deterministic and can be overridden", () => {
  const render = (locale) =>
    renderToString(createElement(SoftRoll, { value: 1234.5, locale }));
  assert.equal(render(), "<span>1,234.5</span>");
  assert.equal(render("de-DE"), "<span>1.234,5</span>");
});

test("the server renders decimal strings and bigints without losing digits", () => {
  for (const value of ["9007199254740993", 9007199254740993n]) {
    assert.equal(
      renderToString(createElement(SoftRoll, { value })),
      "<span>9,007,199,254,740,993</span>",
    );
  }
});

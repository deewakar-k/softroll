import assert from "node:assert/strict";
import test from "node:test";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, firefox, webkit } from "playwright";

for (const engine of [chromium, webkit, firefox]) {
  test(engine.name(), async (t) => {
    // Firefox on macOS can fail on first launch without a profile directory.
    const home =
      engine === firefox && process.platform === "darwin"
        ? await mkdtemp(join(tmpdir(), "softroll-firefox-"))
        : undefined;
    // Pre-create these so macOS doesn't protect them from temporary cleanup.
    if (home) {
      await mkdir(join(home, "Library", "Application Support"), {
        recursive: true,
      });
      await mkdir(join(home, "Library", "Caches"));
      await mkdir(join(home, "Library", "Preferences"));
      await mkdir(join(home, "Downloads"));
    }
    let browser;
    t.after(async () => {
      await browser?.close();
      if (home) await rm(home, { recursive: true, force: true });
    });
    browser = await engine.launch(
      home
        ? { env: { ...process.env, HOME: home, CFFIXED_USER_HOME: home } }
        : {},
    );
    const page = await browser.newPage();
    // Serve the built ESM entry and its shared chunks without a dev server.
    await page.route("http://softroll.test/**", (route) => {
      const name = new URL(route.request().url()).pathname.slice(1);
      if (/^[\w-]+\.mjs$/.test(name))
        return route.fulfill({
          path: fileURLToPath(new URL("../dist/" + name, import.meta.url)),
          contentType: "text/javascript",
        });
      return route.fulfill({
        contentType: "text/html",
        body: '<span id="value" style="font-size:24px"></span>',
      });
    });
    await page.goto("http://softroll.test/");
    await page.evaluate(async () => {
      const { createSoftRoll } = await import("/index.mjs");
      window.host = document.querySelector("#value");
      window.mount = (value, locale = "en-US", options) => {
        window.roll?.destroy();
        window.roll = createSoftRoll(
          host,
          value,
          new Intl.NumberFormat(locale, options),
        );
        window.row = host.lastChild;
      };
    });

    await t.test("99 ↔ 100 keeps the ones and tens columns", async () => {
      const result = await page.evaluate(() => {
        mount(99);
        const [tens, ones] = row.children;
        const first = host.getAnimations({ subtree: true }).length;
        roll.update(100, { stagger: 0 });
        const up = row.children[1] === tens && row.children[2] === ones;
        roll.update(99, { stagger: 0 });
        const down = row.lastChild === ones && ones.previousSibling === tens;
        return { first, up, down };
      });
      assert.deepEqual(result, { first: 0, up: true, down: true });
    });

    await t.test("fast percentage sweeps keep spacing in motion", async () => {
      const result = await page.evaluate(() => {
        host.style.cssText =
          "display:block;text-align:center;font:80px monospace;font-variant-numeric:tabular-nums";
        const percent = { style: "unit", unit: "percent", unitDisplay: "narrow" };
        mount(0, "en-US", percent);
        roll.update(12);
        const suffix = row.lastChild;
        const [spacing] = suffix.getAnimations();
        spacing.pause();
        spacing.currentTime = 55;
        roll.update(24);
        const continued = suffix.getAnimations()[0] === spacing;
        mount(100, "en-US", percent);
        const trailing = row.children[2].firstChild;
        roll.update(97);
        roll.update(94);
        const [exit] = trailing.getAnimations();
        const fading = Number(exit.currentTime) >= Number(exit.effect.getTiming().delay);
        host.style.cssText = "font-size:24px";
        return { continued, fading };
      });
      assert.deepEqual(result, { continued: true, fading: true });
    });

    await t.test(
      "adjacent large decimals roll upward without rounding",
      async () => {
        const result = await page.evaluate(() => {
          mount("9007199254740993.01");
          roll.update("9007199254740993.02");
          const digit = row.lastChild.lastChild;
          const [animation] = digit.getAnimations();
          animation.pause();
          animation.currentTime = 0;
          return [
            host.firstChild.textContent,
            new DOMMatrix(getComputedStyle(digit).transform).m42 > 0,
          ];
        });
        assert.deepEqual(result, ["9,007,199,254,740,993.02", true]);
      },
    );

    await t.test(
      "a reversal keeps one accessible value and retires stale digits",
      async () => {
        await page.evaluate(() => {
          mount(99);
          roll.update(100);
        });
        await page.waitForTimeout(85);
        const text = await page.evaluate(() => {
          roll.update(99);
          return [host.firstChild.textContent, row.getAttribute("aria-hidden")];
        });
        assert.deepEqual(text, ["99", "true"]);
        await page.waitForFunction(
          () =>
            row.textContent === "99" &&
            host.getAnimations({ subtree: true }).length === 0,
          null,
          { timeout: 3000 },
        );
      },
    );

    await t.test(
      "reduced motion only fades and offscreen updates snap",
      async () => {
        await page.emulateMedia({ reducedMotion: "reduce" });
        const result = await page.evaluate(() => {
          mount(12);
          roll.update(25);
          const frames = host
            .getAnimations({ subtree: true })
            .flatMap((a) => a.effect.getKeyframes());
          host.style.position = "absolute";
          host.style.top = "-1000px";
          roll.update(38);
          host.removeAttribute("style");
          return [
            frames.length > 0 &&
              frames.every(
                (f) =>
                  "opacity" in f && !("transform" in f) && !("filter" in f),
              ),
            row.textContent,
            host.getAnimations({ subtree: true }).length,
          ];
        });
        await page.emulateMedia({ reducedMotion: "no-preference" });
        assert.deepEqual(result, [true, "38", 0]);
      },
    );

    await t.test(
      "RTL currency follows native text order, including sign and decimals",
      async () => {
        const result = await page.evaluate(() => {
          host.dir = "rtl";
          const mismatches = [];
          for (const locale of ["ar-EG", "he-IL", "fa-IR", "en-US"]) {
            const options = { style: "currency", currency: "USD" };
            mount(-1234.56, locale, options);
            const reference = document.createElement("span");
            reference.dir = "rtl";
            reference.textContent = new Intl.NumberFormat(
              locale,
              options,
            ).format(-1234.56);
            document.body.append(reference);
            const range = document.createRange();
            let offset = 0;
            const slots = [];
            for (const el of row.children) {
              const node = el.lastChild.firstChild;
              let local = 0;
              for (const text of node.data) {
                range.setStart(reference.firstChild, offset);
                offset += text.length;
                range.setEnd(reference.firstChild, offset);
                const native = range.getBoundingClientRect().left;
                range.setStart(node, local);
                local += text.length;
                range.setEnd(node, local);
                if (/[\p{N}\p{L}\p{Sc}+−-]/u.test(text))
                  slots.push({
                    text,
                    native,
                    actual: range.getBoundingClientRect().left,
                  });
              }
            }
            const order = (k) =>
              slots
                .slice()
                .sort((a, b) => a[k] - b[k])
                .map((s) => s.text);
            if (order("native").join() !== order("actual").join())
              mismatches.push([locale, order("native"), order("actual")]);
            reference.remove();
          }
          host.dir = "ltr";
          return mismatches;
        });
        assert.deepEqual(result, []);
      },
    );
  });
}

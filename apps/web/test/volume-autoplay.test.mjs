import assert from "node:assert/strict";
import test from "node:test";
import { nextVolume, volumeSweep } from "../app/volume-autoplay.ts";

test("autoplay takes small steps even after a manual adjustment", () => {
  for (let from = 0; from <= 100; from += 0.25) {
    const target = nextVolume(from);
    const distance = Math.abs(target - from);
    assert.ok(distance >= 4 && distance <= 8);
    assert.notEqual(target % 10, 0);
    if (from < 45) assert.ok(target > from);
    else if (from > 84) assert.ok(target < from);
    else assert.ok(target >= 45 && target <= 84);
  }
});

for (const fps of [30, 60, 120]) {
  test(`volume autoplay stays continuous at ${fps} Hz and after dropped frames`, () => {
    for (const [from, target] of [
      [14, 36], [36, 61], [61, 82], [72, 1], [1, 99], [99, 1], [8.4, 16],
    ]) {
      for (const stalled of [false, true]) {
        const advance = volumeSweep(from, target);
        let previous = from;
        let shown = Math.round(from);
        let settled = false;
        for (let frame = 1; frame <= fps * 2; frame++) {
          const delta = stalled && frame % 7 === 0 ? 150 : 1000 / fps;
          const { level, position, done } = advance(delta);
          assert.ok(position >= 0 && position <= 100);
          assert.ok(Math.abs(position - previous) <= 4);
          assert.ok(Math.abs(level - shown) <= 4);
          assert.ok((level - shown) * (target - from) >= 0);
          previous = position;
          shown = level;
          if (done) {
            assert.equal(position, target);
            assert.equal(level, target);
            settled = true;
            break;
          }
        }
        assert.ok(settled, `${from} → ${target} did not settle`);
      }
    }
  });
}

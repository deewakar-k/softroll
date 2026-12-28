import assert from "node:assert/strict";
import test from "node:test";
import { cancelPending, scheduleRoll } from "../src/core/stagger.ts";

function wheel(t) {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const pending = [];
  const shown = [];
  const queue = (digit, delay = 115) =>
    scheduleRoll(pending, digit, delay, (passing) =>
      shown.push([digit, passing]),
    );
  return { pending, shown, queue };
}

test("a 12 Hz burst keeps the imminent digit and drops obsolete targets", (t) => {
  const { queue, shown, pending } = wheel(t);
  queue("4");
  t.mock.timers.tick(83);
  queue("8");
  queue("1");
  assert.equal(pending.length, 2);
  t.mock.timers.tick(32);
  assert.deepEqual(shown, [["4", true]]);
  t.mock.timers.tick(83);
  assert.deepEqual(shown, [
    ["4", true],
    ["1", false],
  ]);
  assert.equal(pending.length, 0);
});

test("reversing or shortening the stagger leaves no stale roll", (t) => {
  const { queue, shown, pending } = wheel(t);
  queue("5");
  queue("9");
  queue("5");
  t.mock.timers.tick(115);
  assert.deepEqual(shown, [["5", false]]);
  queue("2", 1150);
  queue("3", 115);
  t.mock.timers.tick(1150);
  assert.deepEqual(shown, [
    ["5", false],
    ["3", false],
  ]);
  queue("4");
  cancelPending(pending);
  t.mock.timers.tick(200);
  assert.equal(shown.length, 2);
});

test("staggered removal waits for the trailing glyph and can be cancelled", (t) => {
  const { queue, pending, shown } = wheel(t);
  queue(undefined);
  t.mock.timers.tick(83);
  queue(undefined);
  assert.equal(shown.length, 0);
  t.mock.timers.tick(32);
  assert.deepEqual(shown, [[undefined, false]]);
  queue(undefined);
  cancelPending(pending);
  t.mock.timers.tick(115);
  assert.equal(shown.length, 1);
});

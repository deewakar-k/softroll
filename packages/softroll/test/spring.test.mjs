import assert from "node:assert/strict";
import test from "node:test";
import { positionSpring } from "../src/core/spring.ts";
import { defaults } from "../src/core/options.ts";

const spring = (y, v = 0) =>
  positionSpring(y, v, defaults.crossing, defaults.dampingRatio);

test("the digit crosses at 170 ms and returns from one 7% overshoot", () => {
  const up = spring(defaults.travel);
  const down = spring(-defaults.travel);
  assert.equal(up(0), 0.5);
  assert.ok(Math.abs(up(170)) < 1e-6);
  const samples = Array.from({ length: 501 }, (_, t) => up(t));
  const peak = Math.min(...samples);
  assert.ok(Math.abs(peak + 0.07) < 0.001);
  const turn = samples.indexOf(peak);
  for (let t = 1; t <= 500; t++) {
    assert.ok(Math.abs(samples[t] + down(t)) < 1e-8);
    assert.ok(
      t <= turn ? samples[t] <= samples[t - 1] : samples[t] >= samples[t - 1],
    );
  }
  assert.ok(Math.abs(up(500)) < 0.01);
});

test("a reversal inherits displacement and velocity in both directions", () => {
  for (const sign of [-1, 1]) {
    const y = sign * 0.35;
    const velocity = sign * 0.003;
    const position = spring(y, velocity);
    assert.equal(position(0), y);
    assert.ok(Math.abs((position(0.001) - y) / 0.001 - velocity) < 1e-6);
    assert.ok(Math.abs(position(500)) < 0.015);
  }
});

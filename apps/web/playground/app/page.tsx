"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { SoftRoll } from "softroll";

import { DialRoot, useDialKit } from "dialkit";
import "dialkit/styles.css";

// The volume HUD has 16 steps and repeats about 12 times per second.
const levels = [
  0, 6, 12, 19, 25, 31, 38, 44, 50, 56, 62, 69, 75, 81, 88, 94, 100,
];
const sequence = [...levels, ...levels.slice(0, -1).reverse()];
const stepMs = 1000 / 12;

export default function Playground() {
  const [value, setValue] = useState(12);
  const { percent, fontSize, fontWeight, tabular, playback, ...motion } = useDialKit(
    "Softroll",
    {
      fontSize: [60, 8, 512, 1],
      fontWeight: [600, 100, 900, 100],
      tabular: false,
      percent: true,
      playback: [1, 0.05, 1, 0.05],
      crossing: [170, 80, 300, 5],
      dampingRatio: [0.53, 0.3, 0.95, 0.01],
      travel: [0.5, 0, 1, 0.01],
      landing: [0.04, 0, 0.08, 0.005],
      exitTravel: [0.56, 0, 1, 0.01],
      scale: [0.56, 0.4, 1, 0.01],
      blur: [0.14, 0, 0.5, 0.005],
      focusDuration: [250, 50, 600, 5],
      exitDuration: [200, 50, 400, 5],
      stagger: [115, 0, 300, 5],
    },
    { id: "softroll-wheel", persist: true },
  );
  const [running, setRunning] = useState(false);
  const [draft, setDraft] = useState<string | null>(null);

  // Match each interval to the roll it interrupts. Reduced motion always
  // crossfades at normal speed, regardless of the playback dial.
  const stepDuration = useEffectEvent((index: number) => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hold = index === 1 || index === levels.length - 1;
    return (hold ? 500 : stepMs) / (reduced ? 1 : playback);
  });

  useEffect(() => {
    if (!running) return;
    let i = 0;
    let due = performance.now();
    function advance() {
      setValue(sequence[i]);
      if (i === sequence.length - 1) {
        setRunning(false);
        return;
      }
      const duration = stepDuration(i++);
      due += duration;
      const now = performance.now();
      if (due <= now) due = now + duration;
      timer = window.setTimeout(advance, due - now);
    }
    let timer = window.setTimeout(advance, 0);
    return () => window.clearTimeout(timer);
  }, [running]);

  function change(by: number) {
    setRunning(false);
    setValue((n) => Math.min(999, Math.max(0, n + by)));
  }

  useEffect(() => {
    function key(event: KeyboardEvent) {
      if (
        event.target instanceof Element &&
        event.target.closest("[role=slider], [contenteditable=true]")
      )
        return;
      if (
        event.target instanceof HTMLInputElement ||
        event.metaKey ||
        event.altKey ||
        event.ctrlKey
      )
        return;
      const step = event.shiftKey ? 10 : 1;
      if (["ArrowUp", "ArrowRight"].includes(event.key)) change(step);
      if (["ArrowDown", "ArrowLeft"].includes(event.key)) change(-step);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);

  return (
    <main>
      <div className="stage">
        <SoftRoll
          value={value}
          format={
            percent
              ? { style: "unit", unit: "percent", unitDisplay: "narrow" }
              : undefined
          }
          motion={{
            ...motion,
            crossing: motion.crossing / playback,
            focusDuration: motion.focusDuration / playback,
            exitDuration: motion.exitDuration / playback,
            stagger: motion.stagger / playback,
          }}
          className="number"
          style={{
            fontSize,
            fontWeight,
            fontVariantNumeric: tabular ? "tabular-nums" : "proportional-nums",
          }}
          aria-live="polite"
          aria-atomic="true"
        />
      </div>
      <div className="bar">
        <input
          className="scrubber"
          type="range"
          aria-label="Scrub percentage"
          min={0}
          max={100}
          value={Math.min(value, 100)}
          onPointerDown={() => setRunning(false)}
          onChange={(event) => {
            setRunning(false);
            setValue(event.currentTarget.valueAsNumber);
          }}
        />
        <button aria-label="Decrease" onClick={() => change(-1)}>
          −
        </button>
        <input
          aria-label="Value"
          inputMode="numeric"
          value={draft ?? value}
          onFocus={(e) => e.target.select()}
          onChange={(e) => {
            if (/^\d{0,3}$/.test(e.target.value)) setDraft(e.target.value);
          }}
          onBlur={() => {
            if (draft) {
              setRunning(false);
              setValue(Number(draft));
            }
            setDraft(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur();
          }}
        />
        <button aria-label="Increase" onClick={() => change(1)}>
          +
        </button>
        <i />
        <button
          onClick={() => {
            setRunning(false);
            setValue(value === 12 ? 19 : 12);
          }}
        >
          12 ↔ 19
        </button>
        <i />
        <button
          onClick={() => {
            setRunning(false);
            setValue(value === 31 ? 38 : 31);
          }}
        >
          31 ↔ 38
        </button>
        <i />
        <button className="burst" onClick={() => setRunning(!running)}>
          {running ? "Stop" : "Rapid fire"}
        </button>
      </div>
      <DialRoot
        position="top-right"
        theme="light"
        defaultOpen
        productionEnabled
      />
    </main>
  );
}

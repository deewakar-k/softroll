"use client";

import { useInView } from "motion/react";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { SoftRoll } from "softroll";
import { Slider } from "./ui/slider";
import { nextVolume, volumeSweep } from "./volume-autoplay";

export function VolumeSlider() {
  const tile = useRef<HTMLDivElement>(null);
  const inView = useInView(tile, { amount: 0.5 });
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [{ level, position }, setVolume] = useState({ level: 72, position: 72 });
  const lastVolume = useRef(level);
  // Resume from the fractional thumb position after a hover or visibility pause.
  const getPosition = useEffectEvent(() => position);
  const stopAutoplay = useRef<(() => void) | null>(null);

  const autoplay = inView && !hovered && !focused && level !== 0;

  useEffect(() => {
    if (!autoplay) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number;
    let frame: number;

    function play() {
      const from = getPosition();
      const advance = volumeSweep(from, nextVolume(from));
      let previous = performance.now();

      function tick(now: number) {
        const { level, position, done } = advance(Math.max(0, now - previous));
        previous = now;
        lastVolume.current = level;
        setVolume({ level, position });
        if (done) timer = window.setTimeout(play, 3000);
        else frame = requestAnimationFrame(tick);
      }

      frame = requestAnimationFrame(tick);
    }

    function stop() {
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
    }

    function sync() {
      stop();
      if (!document.hidden && !reduced.matches) {
        timer = window.setTimeout(play, 1200);
      }
    }

    stopAutoplay.current = stop;
    sync();
    reduced.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      stopAutoplay.current = null;
      stop();
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [autoplay]);

  function changeVolume(position: number) {
    const level = Math.round(position);
    if (level > 0) lastVolume.current = level;
    setVolume({ level, position });
  }

  return (
    <div
      ref={tile}
      className="flex h-full items-center justify-center px-4"
      onPointerEnter={() => {
        stopAutoplay.current?.();
        setHovered(true);
      }}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => {
        stopAutoplay.current?.();
        setFocused(true);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setFocused(false);
      }}
    >
      <div className="relative -left-1 flex w-full max-w-63 items-center pt-6">
        <button
          type="button"
          aria-label={level ? "Mute" : "Unmute"}
          onClick={() => changeVolume(level ? 0 : lastVolume.current)}
          className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-neutral-600 transition-[color,scale] hover:text-ink motion-safe:active:scale-95"
        >
          <Speaker level={level} />
        </button>
        <Slider
          label="Volume"
          valueText={level + "%"}
          value={[position]}
          onValueChange={([next]) => changeVolume(next)}
        >
          <span className="pointer-events-none absolute inset-x-0 bottom-full mb-2.5 flex justify-center">
            <span
              className="relative flex h-7 shrink-0 items-center justify-center text-base/none font-semibold tracking-tight text-neutral-800 tabular-nums motion-safe:transition-[width] motion-safe:duration-200 motion-safe:ease-[cubic-bezier(0.25,1,0.5,1)]"
              style={{
                // Reserve space for the percent sign and padding independently of the digits.
                width: `calc(2.125rem + ${String(level).length}ch)`,
              }}
            >
              {/* Paint the pill and tip together so they share one pixel grid. */}
              <svg
                aria-hidden="true"
                className="absolute inset-0 size-full overflow-visible fill-neutral-200"
              >
                <rect width="100%" height="100%" rx="1em" />
                <svg
                  x="50%"
                  y="100%"
                  width="0.75em"
                  height="0.5em"
                  viewBox="6 1 12 8"
                  overflow="visible"
                >
                  <path d="M0 0h12L7 7Q6 8.4 5 7Z" />
                </svg>
              </svg>
              <SoftRoll
                className="relative shrink-0"
                value={level}
                format={{
                  style: "unit",
                  unit: "percent",
                  unitDisplay: "narrow",
                }}
              />
            </span>
          </span>
        </Slider>
      </div>
    </div>
  );
}

const waves = [
  "M19 12.5a6 6 0 0 1 0 7",
  "M22 9a11 11 0 0 1 0 14",
  "M25 5.5a16 16 0 0 1 0 21",
];

function Speaker({ level }: { level: number }) {
  const count = level === 0 ? 0 : level <= 30 ? 1 : level <= 60 ? 2 : 3;

  return (
    <svg aria-hidden="true" viewBox="0 0 32 32" className="size-8">
      <path
        fill="currentColor"
        d="M1 12a3 3 0 0 1 3-3h3l7-5.5A1.5 1.5 0 0 1 16.5 5v22a1.5 1.5 0 0 1-2.5 1.5L7 23H4a3 3 0 0 1-3-3Z"
      />
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        className="*:transition-opacity *:duration-150 motion-safe:*:origin-left motion-safe:*:[transform-box:fill-box] motion-safe:*:transition-[opacity,scale]"
      >
        <path d="m21 13 6 6m0-6-6 6" opacity={count ? 0 : 1} />
        {waves.map((path, index) => (
          <path
            key={path}
            d={path}
            className={
              index < count ? "opacity-100" : "opacity-0 motion-safe:scale-90"
            }
          />
        ))}
      </g>
    </svg>
  );
}

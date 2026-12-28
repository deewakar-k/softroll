"use client";

import { animate, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { SoftRoll } from "softroll";

const stops = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];

export function VolumeSlider() {
  const tile = useRef<HTMLDivElement>(null);
  const inView = useInView(tile, { amount: 0.5 });
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [level, setLevel] = useState(72);
  const lastVolume = useRef(level);

  const autoplay = inView && !hovered && !focused && level !== 0;

  useEffect(() => {
    if (!autoplay) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number;
    let slide: { stop(): void } | undefined;

    function play() {
      const from = lastVolume.current;
      const options = stops.filter((value) => Math.abs(value - from) >= 20);
      const target = options[Math.floor(Math.random() * options.length)];

      slide = animate(from, target, {
        duration: 0.45 + Math.abs(target - from) * 0.005,
        ease: [0.42, 0, 0.22, 1],
        onUpdate(value) {
          changeVolume(Math.round(value));
        },
        onComplete() {
          timer = window.setTimeout(play, 1800);
        },
      });
    }

    function stop() {
      window.clearTimeout(timer);
      slide?.stop();
    }

    function sync() {
      stop();
      if (!document.hidden && !reduced.matches) {
        timer = window.setTimeout(play, 700);
      }
    }

    sync();
    reduced.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      stop();
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [autoplay]);

  function changeVolume(next: number) {
    if (next > 0) lastVolume.current = next;
    setLevel(next);
  }

  return (
    <div
      ref={tile}
      className="flex h-full items-center justify-center px-4"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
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
          className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-neutral-400 transition-[color,scale] hover:text-ink motion-safe:active:scale-95"
        >
          <Speaker level={level} />
        </button>
        <div className="group relative flex h-11 min-w-0 flex-1 items-center">
          {/* Match the native thumb’s 20px inset at both ends. */}
          <div className="pointer-events-none absolute inset-x-5 bottom-full mb-2.5 motion-safe:transition-transform motion-safe:duration-150 motion-safe:group-active:-translate-y-1">
            <div
              className="relative flex h-7 -translate-x-1/2 items-center justify-center rounded-full bg-neutral-200 text-base/none font-semibold tracking-tight text-neutral-800 tabular-nums motion-safe:transition-[width] motion-safe:duration-200 motion-safe:ease-[cubic-bezier(0.25,1,0.5,1)]"
              style={{
                left: `${level}%`,
                // Reserve space for the percent sign and padding independently of the digits.
                width: `calc(2.125rem + ${String(level).length}ch)`,
              }}
            >
              <SoftRoll
                className="shrink-0"
                value={level}
                format={{
                  style: "unit",
                  unit: "percent",
                  unitDisplay: "narrow",
                }}
              />
              <svg
                aria-hidden="true"
                viewBox="0 0 12 8"
                className="absolute top-full left-1/2 -mt-px h-2 w-3 -translate-x-1/2 fill-neutral-200"
              >
                <path d="M0 0h12L7 7Q6 8.4 5 7Z" />
              </svg>
            </div>
          </div>
          <div className="pointer-events-none absolute h-3 w-full overflow-hidden rounded-full bg-black/10">
            {/* The thumb center travels between two half-thumb insets. */}
            <div className="mr-10 h-full">
              <div
                className="h-full box-content bg-[#81adec] pr-5"
                style={{ width: `${level}%` }}
              />
            </div>
          </div>
          <input
            type="range"
            aria-label="Volume"
            aria-valuetext={level + "%"}
            min={0}
            max={100}
            value={level}
            onChange={(event) =>
              changeVolume(event.currentTarget.valueAsNumber)
            }
            className="volume-range relative h-full w-full cursor-pointer appearance-none rounded-full bg-transparent focus-visible:-outline-offset-1 focus-visible:outline-neutral-500"
          />
        </div>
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

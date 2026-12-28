"use client";

import { useInView } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { SoftRoll } from "softroll";

// Simulated changes from the opening price, in cents.
const open = 5763015;
const changes = [
  120460, 116810, 124525, 111940, 79810, 62835, 31075, 8410,
  -14280, -47360, -42085, -81560, -104250, -123415, -120680, -96320,
  -51940, -22610, 10735, 25450, 58675, 72530, 88910, 113260,
];
const tick = 1250;
const visible = 8;
const length = changes.length;
const changeAt = (i: number) => changes[(i + length) % length];

const y = (i: number) => 48 - changeAt(i - visible) / 3200;
const slope = (i: number) => (y(i + 1) - y(i - 1)) / 6;

// The SVG has equally spaced Bézier controls, so time maps directly to t.
function endpoint(position: number) {
  const i = visible + Math.floor(position);
  const t = position % 1;
  const u = 1 - t;
  return u ** 3 * y(i) + 3 * u * u * t * (y(i) + slope(i))
    + 3 * u * t * t * (y(i + 1) - slope(i + 1)) + t ** 3 * y(i + 1);
}

// Extend the curve by one viewport so the end joins the start seamlessly.
function curve() {
  let line = `M0 ${y(0)}`;
  for (let i = 0; i < length + visible; i++) {
    const x = i * 40;
    line += ` C${x + 40 / 3} ${y(i) + slope(i)} ${x + 80 / 3} ${y(i + 1) - slope(i + 1)} ${x + 40} ${y(i + 1)}`;
  }
  return line;
}

const line = curve();
const width = (length + visible) * 40;

export function MarketChart() {
  const gradient = useId();
  const plot = useRef<HTMLDivElement>(null);
  const marker = useRef<HTMLDivElement>(null);
  const inView = useInView(plot, { amount: "some" });
  const elapsed = useRef(0);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const svg = plot.current?.querySelector("svg");
    const point = marker.current;
    if (!inView || !svg || !point) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame: number;
    let last: number;
    let current = Math.floor(elapsed.current / tick);

    const draw = (now: number) => {
      elapsed.current = (elapsed.current + Math.max(0, now - last)) % (tick * length);
      last = now;
      const position = elapsed.current / tick;
      svg.style.transform = `translateX(${-100 * position / (length + visible)}%)`;
      point.style.transform = `translateY(${endpoint(position)}%)`;
      if (current !== Math.floor(position)) {
        current = Math.floor(position);
        setIndex(current);
      }
      frame = requestAnimationFrame(draw);
    };

    function sync() {
      cancelAnimationFrame(frame);
      if (document.hidden || reduced.matches) return;
      last = performance.now();
      frame = requestAnimationFrame(draw);
    }

    sync();
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", sync);
      reduced.removeEventListener("change", sync);
    };
  }, [inView]);

  const change = changes[index];
  const price = open + change;
  const direction = change > changeAt(index - 1) ? "up" : "down";

  return (
    <div
      className={`flex h-full flex-col gap-3 overflow-hidden p-[6cqw] tabular-nums transition-colors duration-500 ${change >= 0 ? "text-gain" : "text-loss"}`}
      aria-label="Simulated market price"
      role="group"
    >
      <div className="flex items-baseline text-[10cqw]/none font-medium tracking-tight text-ink">
        <SoftRoll
          value={Math.floor(price / 100)}
          format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
        />
        <span className="text-[0.65em] text-neutral-600">
          .<SoftRoll value={price % 100} format={{ minimumIntegerDigits: 2 }} motion={{ direction }} />
        </span>
      </div>
      <div
        className={`flex items-baseline gap-1 text-[clamp(12px,4cqw,16px)]/none transition-colors duration-500 ${change >= 0 ? "text-gain-text" : "text-loss-text"}`}
      >
        {/* Reserve the widest formatted values so signs and commas never move the labels. */}
        <span className="grid justify-items-end *:col-start-1 *:row-start-1">
          <span aria-hidden="true" className="invisible pr-px">+0,000.00</span>
          <SoftRoll
            value={change / 100}
            format={{ signDisplay: "always", minimumFractionDigits: 2 }}
          />
        </span>
        <span>·</span>
        <span className="grid justify-items-end *:col-start-1 *:row-start-1">
          <span aria-hidden="true" className="invisible pr-px">-0.0%</span>
          <SoftRoll
            value={change / open}
            format={{ style: "percent", minimumFractionDigits: 1 }}
          />
        </span>
        <span className="ml-1 text-neutral-600">today</span>
      </div>
      <div ref={plot} className="relative mr-2 min-h-0 flex-1" aria-hidden="true">
        <div className="h-full overflow-hidden">
          <svg
            aria-hidden="true"
            className="h-full max-w-none"
            style={{ width: `${100 * (length + visible) / visible}%` }}
            viewBox={`0 0 ${width} 100`}
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id={gradient} x2="0" y2="1" gradientUnits="objectBoundingBox">
                <stop stopColor="currentColor" stopOpacity=".16" />
                <stop offset="1" stopColor="currentColor" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={`${line} V100 H0 Z`} fill={`url(#${gradient})`} />
            <path d={line} fill="none" stroke="currentColor" strokeWidth="1.8" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
        <div
          ref={marker}
          className="pointer-events-none absolute inset-0"
          style={{ transform: `translateY(${endpoint(0)}%)` }}
        >
          <div className="absolute inset-x-0 border-t border-dashed border-current opacity-30" />
          <div className="absolute top-0 right-0 grid size-9 translate-x-1/2 -translate-y-1/2 place-items-center">
            <span className="absolute inset-0 rounded-full border-2 border-current opacity-0 motion-safe:animate-chart-pulse" />
            <span className="size-3.5 rounded-full border-[3px] border-white bg-current shadow-sm" />
          </div>
        </div>
      </div>
    </div>
  );
}

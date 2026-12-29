"use client";

import * as SliderPrimitive from "@radix-ui/react-slider";
import type { CSSProperties } from "react";

const compact = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

// Plots the values in order, so the line shows which way each roll will go.
// Heights follow rank, not size: one huge value would flatten all the others.
export function ValuePath({
  values,
  index,
  draft,
  onIndexChange,
}: {
  values: string[];
  index: number;
  draft?: string;
  onIndexChange: (index: number) => void;
}) {
  const stops = draft === undefined ? values : [...values, draft];
  const ranks = [...new Set(stops.map(Number))].sort((a, b) => a - b);
  const points = stops.map((value, i) => ({
    x: ((i + 0.5) / stops.length) * 100,
    y: ranks.length > 1 ? 100 - (ranks.indexOf(Number(value)) / (ranks.length - 1)) * 100 : 50,
  }));
  const saved = points.slice(0, values.length);
  const position = (point: { x: number; y: number }) => ({
    left: `${point.x}%`,
    top: `${point.y}%`,
  });

  return (
    <div className="group relative px-2 pb-3">
      <div className="relative mt-2 h-12">
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 size-full overflow-visible fill-none stroke-neutral-300"
          strokeWidth="1.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        >
          <polyline
            points={saved.map(({ x, y }) => `${x},${y}`).join(" ")}
            vectorEffect="non-scaling-stroke"
          />
          {draft !== undefined && (
            <polyline
              points={points
                .slice(-2)
                .map(({ x, y }) => `${x},${y}`)
                .join(" ")}
              strokeDasharray="1 5"
              vectorEffect="non-scaling-stroke"
            />
          )}
        </svg>
        {points.map((point, i) => (
          <span
            key={i}
            aria-hidden="true"
            style={position(point)}
            className={`absolute size-1.5 -translate-1/2 rounded-full ${
              i < values.length
                ? "bg-neutral-400"
                : "bg-neutral-100 outline-[1.5px] outline-neutral-400"
            }`}
          />
        ))}
        <span
          aria-hidden="true"
          style={position(points[index])}
          className="absolute size-3.5 -translate-1/2 rounded-full bg-[#81adec] ring-3 ring-neutral-100 outline-offset-3 outline-ink group-has-[:focus-visible]:outline-2 motion-safe:transition-[left,top] motion-safe:duration-200 motion-safe:ease-out"
        />
      </div>
      <div aria-hidden="true" className="mt-3 flex text-center text-xs/4 tabular-nums">
        {stops.map((value, i) => (
          <span
            key={i}
            className={`min-w-0 flex-1 transition-colors ${i === index ? "text-ink" : "text-neutral-600"}`}
          >
            {compact.format(Number(value))}
          </span>
        ))}
      </div>

      {/* Invisible, and runs from the first stop to the last so that dragging
          snaps to the nearest one. The pseudo-element covers the outer halves. */}
      <div className="absolute inset-x-2 inset-y-0">
        <SliderPrimitive.Root
          min={0}
          max={Math.max(1, values.length - 1)}
          disabled={values.length < 2}
          value={[index]}
          onValueChange={([next]) => onIndexChange(next)}
          style={
            {
              left: `${saved[0].x}%`,
              right: `${100 - saved[saved.length - 1].x}%`,
              "--outer": `${-50 / Math.max(1, values.length - 1)}%`,
            } as CSSProperties
          }
          className="absolute inset-y-0 cursor-pointer touch-pan-y select-none before:absolute before:inset-y-0 before:inset-x-(--outer) data-[disabled]:cursor-default"
        >
          <SliderPrimitive.Track className="absolute inset-0" />
          <SliderPrimitive.Thumb
            aria-label="Value"
            aria-valuetext={values[index]}
            className="block size-0 outline-none"
          />
        </SliderPrimitive.Root>
      </div>
    </div>
  );
}

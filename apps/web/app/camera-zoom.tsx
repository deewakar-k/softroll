"use client";

import { useState } from "react";
import { SoftRoll } from "softroll";

const lenses = [0.5, 1, 2, 5];

export function CameraZoom() {
  const [selected, select] = useState(1);

  return (
    <div
      role="group"
      aria-label="Camera zoom"
      className="w-[96%] max-w-48 select-none"
    >
      <div
        aria-hidden="true"
        className="relative mb-2 flex h-3 items-end justify-between px-[12.5%]"
      >
        {Array.from({ length: 25 }, (_, i) => (
          <span
            key={i}
            className={`w-px rounded-full ${i % 8 === 0 ? "h-2.5 bg-neutral-400" : "h-1 bg-neutral-300"}`}
          />
        ))}
        <span
          className="absolute left-0 flex h-full w-1/4 justify-center motion-safe:transition-transform motion-safe:duration-250 motion-safe:ease-[cubic-bezier(0.25,1,0.5,1)]"
          style={{ transform: `translateX(${selected * 100}%)` }}
        >
          <span className="w-0.5 rounded-full bg-[#81adec]" />
        </span>
      </div>
      <div className="relative grid grid-cols-4 text-[clamp(12px,8cqw,14px)] font-medium tabular-nums">
        {lenses.map((zoom, index) => (
          <button
            type="button"
            key={zoom}
            aria-label={`${zoom}× zoom`}
            aria-pressed={selected === index}
            onClick={() => select(index)}
            className="grid h-11 cursor-pointer touch-manipulation place-items-center rounded-full text-neutral-600 transition-colors hover:text-ink aria-pressed:text-transparent"
          >
            {zoom}
          </button>
        ))}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 grid w-1/4 place-items-center motion-safe:transition-transform motion-safe:duration-250 motion-safe:ease-[cubic-bezier(0.25,1,0.5,1)]"
          style={{ transform: `translateX(${selected * 100}%)` }}
        >
          <span className="flex aspect-square w-[94%] max-w-10 items-center justify-center rounded-full bg-neutral-800 text-white">
            <SoftRoll value={lenses[selected]} motion={{ stagger: 0 }} />×
          </span>
        </div>
      </div>
    </div>
  );
}

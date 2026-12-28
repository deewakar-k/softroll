"use client";

import { useState } from "react";
import { SoftRoll } from "softroll";

export function Stepper() {
  const [count, setCount] = useState(95);

  return (
    <div
      role="group"
      aria-label="Counter"
      className="flex w-[84%] max-w-37 items-center justify-between rounded-[15px] bg-neutral-200 p-1 text-neutral-800"
    >
      <StepButton disabled={count === 0} onClick={() => setCount(n => n - 1)} />
      <SoftRoll
        value={count}
        aria-live="polite"
        aria-atomic="true"
        className="text-[clamp(18px,14cqw,25px)]/none font-medium tracking-tight tabular-nums"
      />
      <StepButton increase disabled={count === 999} onClick={() => setCount(n => n + 1)} />
    </div>
  );
}

function StepButton({
  increase = false,
  disabled,
  onClick,
}: {
  increase?: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={increase ? "Increase" : "Decrease"}
      disabled={disabled}
      onClick={onClick}
      className="relative grid h-10 w-[28%] cursor-pointer touch-manipulation place-items-center rounded-[11px] bg-white text-neutral-600 shadow-xs transition-[scale,color,box-shadow] duration-150 ease-out after:absolute after:size-11 enabled:hover:text-ink enabled:active:shadow-none disabled:cursor-default disabled:text-neutral-300 motion-safe:enabled:active:scale-95"
    >
      <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
        <path d="M3 8h10" />
        {increase && <path d="M8 3v10" />}
      </svg>
    </button>
  );
}

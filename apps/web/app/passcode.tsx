"use client";

import { useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { SoftRoll } from "softroll";

const codes = ["4826", "7319", "2954"];
// Start with the caret, type four digits, then hold the completed code.
const delays = [850, 410, 340, 460, 1800];

export function Passcode() {
  const tile = useRef<HTMLDivElement>(null);
  const inView = useInView(tile, { amount: 0.5 });
  const [step, setStep] = useState(0);
  const filled = step % delays.length;
  const code = codes[Math.floor(step / delays.length)];

  useEffect(() => {
    if (!inView) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number;

    function schedule() {
      window.clearTimeout(timer);
      if (document.hidden || reduced.matches) return;
      timer = window.setTimeout(() => {
        setStep((current) => (current + 1) % (codes.length * delays.length));
      }, delays[filled]);
    }

    schedule();
    reduced.addEventListener("change", schedule);
    document.addEventListener("visibilitychange", schedule);
    return () => {
      window.clearTimeout(timer);
      reduced.removeEventListener("change", schedule);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [inView, filled]);

  return (
    <div
      ref={tile}
      role="img"
      aria-label="Four-digit code animation"
      className="grid w-[82%] max-w-40 grid-cols-4 gap-[4%] text-[min(12cqw,1.5rem)]/none font-medium text-neutral-800 tabular-nums"
    >
      {Array.from(code, (digit, index) => (
        <div
          key={index}
          className="relative grid aspect-[5/6] place-items-center rounded-[30%] bg-neutral-200"
        >
          <span
            className={`absolute h-[42%] w-0.5 rounded-full bg-current transition-opacity duration-100 motion-reduce:hidden ${index === filled ? "opacity-100" : "opacity-0"}`}
          />
          <SoftRoll
            value={Number(digit)}
            className={`transition-[opacity,translate] duration-150 ease-out motion-reduce:translate-y-0 motion-reduce:opacity-100 ${index < filled ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0"}`}
          />
        </div>
      ))}
    </div>
  );
}

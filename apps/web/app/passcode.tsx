"use client";

import { useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { SoftRoll } from "softroll";

const codes = ["4826", "7319", "2954"];
// Start with the caret, type four digits, then hold the completed code.
const delays = [780, 390, 350, 590, 1750];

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
          className={`relative grid aspect-[5/6] place-items-center rounded-[30%] bg-neutral-200 ${
            index === filled - 1 ? "motion-safe:animate-keypress" : ""
          }`}
        >
          {index === filled && (
            <span className="absolute h-[42%] w-0.5 rounded-full bg-neutral-700 motion-reduce:hidden" />
          )}
          <SoftRoll
            value={Number(digit)}
            className={`motion-reduce:opacity-100 motion-safe:transition-[opacity,translate,filter] motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] ${
              index < filled
                ? "opacity-100 duration-200"
                : "opacity-0 duration-100 motion-safe:translate-y-1 motion-safe:blur-[2px]"
            }`}
          />
        </div>
      ))}
    </div>
  );
}

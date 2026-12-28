"use client";

import { useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { SoftRoll } from "softroll";

const balances = [2660, 2641.5, 2598.75, 3198.75, 3120, 2860];

export function Spendable() {
  const tile = useRef<HTMLDivElement>(null);
  const inView = useInView(tile, { amount: 0.5 });
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timer = window.setInterval(() => {
      if (!document.hidden && !reduced.matches) {
        setIndex((current) => (current + 1) % balances.length);
      }
    }, 2800);
    return () => window.clearInterval(timer);
  }, [inView]);

  return (
    <div ref={tile} className="flex flex-col items-center gap-1.5">
      <span className="text-xs/4 text-neutral-500">Spendable</span>
      <SoftRoll
        className="text-[min(15cqw,1.75rem)]/none font-medium tracking-tight tabular-nums"
        value={balances[index]}
        format={{ style: "currency", currency: "USD" }}
      />
    </div>
  );
}

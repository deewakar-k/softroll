"use client";

import { useEffect, useState } from "react";
import { SoftRoll, type MotionOptions } from "softroll";

// Kilometres per second.
const lightSpeed = 299_792;
const earthSpeed = 29.8;

export function Sentence({ motion }: { motion: MotionOptions }) {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const start = performance.now();
    const timer = window.setInterval(
      () => setSeconds(Math.floor((performance.now() - start) / 1000)),
      1000,
    );
    return () => window.clearInterval(timer);
  }, []);

  const number = (value: number) => (
    <SoftRoll value={value} motion={motion} className="font-medium text-ink tabular-nums" />
  );

  return (
    <section className="flex flex-col gap-3">
      <h2 className="font-medium">In a sentence</h2>
      <p className="text-base/7 text-muted">
        You opened this page {number(seconds)} {seconds === 1 ? "second" : "seconds"} ago. Since
        then, light has traveled {number(seconds * lightSpeed)} km and Earth has moved{" "}
        {number(Math.round(seconds * earthSpeed))} km around the Sun.
      </p>
    </section>
  );
}

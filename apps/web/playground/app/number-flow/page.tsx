"use client";

import NumberFlow from "@number-flow/react";
import { SoftRoll } from "@dazai/softroll";
import { useState } from "react";

export default function NumberFlowReview() {
  const [value, setValue] = useState(12);
  const format = {
    style: "unit",
    unit: "percent",
    unitDisplay: "narrow",
  } as const;
  return (
    <main
      style={{
        maxWidth: 900,
        margin: "auto",
        padding: 24,
        textAlign: "center",
      }}
    >
      <a style={{ color: "inherit" }} href="/">
        ← Playground
      </a>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          alignItems: "center",
          marginTop: "28vh",
          fontWeight: 600,
        }}
      >
        <section>
          Softroll
          <div style={{ fontSize: "clamp(36px,8vw,90px)", lineHeight: 2 }}>
            <SoftRoll value={value} format={format} />
          </div>
        </section>
        <section>
          NumberFlow
          <div style={{ fontSize: "clamp(36px,8vw,90px)", lineHeight: 2 }}>
            <NumberFlow value={value} locales="en-US" format={format} />
          </div>
        </section>
      </div>
      <input
        aria-label="Percentage"
        style={{ width: "min(400px,90%)" }}
        type="range"
        min={0}
        max={100}
        value={value}
        onChange={(e) => setValue(e.currentTarget.valueAsNumber)}
      />
      <div className="bar">
        {[12, 19, 25, 44, 38, 99, 100].map((n) => (
          <button key={n} onClick={() => setValue(n)}>
            {n}%
          </button>
        ))}
      </div>
    </main>
  );
}

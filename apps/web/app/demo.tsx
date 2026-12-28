"use client";

import { useState } from "react";
import { SoftRoll } from "@dazai/softroll";

export default function Demo() {
  const [value, setValue] = useState(72);
  return (
    <div className="demo">
      <SoftRoll
        value={value}
        format={{ style: "unit", unit: "percent", unitDisplay: "narrow" }}
      />
      <input
        type="range"
        aria-label="Percentage"
        aria-valuetext={value + "%"}
        min={0}
        max={100}
        value={value}
        onChange={(event) => setValue(event.currentTarget.valueAsNumber)}
      />
    </div>
  );
}

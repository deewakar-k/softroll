"use client";

import { track } from "@databuddy/sdk";
import { useState } from "react";
import { defaults, SoftRoll } from "softroll";
import { CodeBlock } from "../code-block";
import { Switch } from "../ui/switch";

export function MotionExample() {
  const [value, setValue] = useState(99);
  const [staggered, setStaggered] = useState(true);
  const stagger = staggered ? defaults.stagger : 0;
  const next = value === 99 ? 100 : 99;

  return (
    <>
      <div className="flex flex-col rounded-xl bg-neutral-100 px-4 pb-1 text-ink">
        <div className="grid h-28 place-items-center pt-4">
          <SoftRoll
            value={value}
            motion={{ stagger }}
            className="text-5xl font-medium tracking-tight tabular-nums"
            aria-live="polite"
            aria-atomic="true"
          />
        </div>
        <div className="flex items-center justify-between">
          <label className="flex h-11 cursor-pointer items-center gap-2">
            <Switch checked={staggered} onCheckedChange={setStaggered} />
            Stagger
          </label>
          <button
            type="button"
            className="h-11 cursor-pointer font-medium tabular-nums underline decoration-black/20 underline-offset-3 transition-colors hover:decoration-current active:text-muted"
            onClick={() => {
              setValue(next);
              track("motion_demo_played", { staggered });
            }}
          >
            Roll to {next}
          </button>
        </div>
      </div>
      <CodeBlock wrap>{`<SoftRoll
  value={${value}}
  className="tabular-nums"
  motion={{ stagger: ${stagger} }}
/>`}</CodeBlock>
    </>
  );
}

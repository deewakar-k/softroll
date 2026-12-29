"use client";

import * as SliderPrimitive from "@radix-ui/react-slider";
import { useEffect, useState, type ComponentProps, type ReactNode } from "react";
import { defaults, SoftRoll, type MotionOptions } from "softroll";
import { CodeBlock } from "../code-block";
import { Button } from "../ui/button";
import { Collapsible, CollapsibleTrigger } from "../ui/collapsible";
import { Input } from "../ui/input";
import { Toggle } from "../ui/toggle";
import { ToggleGroup, ToggleGroupItem } from "../ui/toggle-group";
import { Expand } from "./expand";
import { handwriting, Note } from "./note";
import { Sentence } from "./sentence";
import { ValuePath } from "./value-path";

type Settings = typeof defaults;
type Direction = NonNullable<MotionOptions["direction"]>;

const formats: Record<string, Intl.NumberFormatOptions | undefined> = {
  Number: undefined,
  Currency: { style: "currency", currency: "USD" },
  Percent: { style: "unit", unit: "percent" },
  Compact: { notation: "compact", maximumFractionDigits: 1 },
};

const presets: Record<string, Settings> = {
  Default: defaults,
  Smooth: { ...defaults, dampingRatio: 0.9, crossing: 260 },
  Snappy: {
    ...defaults,
    dampingRatio: 0.8,
    crossing: 120,
    focusDuration: 160,
    exitDuration: 120,
    stagger: 50,
  },
  Bouncy: { ...defaults, dampingRatio: 0.38, crossing: 190 },
};

type Control = {
  name: keyof Settings;
  label: string;
  min: number;
  max: number;
  step: number;
  unit?: "cap" | "ms";
};

const mainControls: Control[] = [
  {
    name: "stagger",
    label: "Stagger",
    min: 0,
    max: 300,
    step: 5,
    unit: "ms",
  },
  {
    name: "crossing",
    label: "Crossing",
    min: 60,
    max: 600,
    step: 10,
    unit: "ms",
  },
  {
    name: "dampingRatio",
    label: "Damping",
    min: 0.1,
    max: 0.99,
    step: 0.01,
  },
];

const moreControls: Control[] = [
  {
    name: "travel",
    label: "Travel",
    min: 0,
    max: 1.5,
    step: 0.01,
    unit: "cap",
  },
  {
    name: "landing",
    label: "Landing",
    min: -0.2,
    max: 0.2,
    step: 0.01,
    unit: "cap",
  },
  {
    name: "exitTravel",
    label: "Exit travel",
    min: 0,
    max: 1.5,
    step: 0.01,
    unit: "cap",
  },
  {
    name: "scale",
    label: "Scale",
    min: 0,
    max: 1,
    step: 0.01,
  },
  {
    name: "blur",
    label: "Blur",
    min: 0,
    max: 0.5,
    step: 0.01,
    unit: "cap",
  },
  {
    name: "focusDuration",
    label: "Focus",
    min: 50,
    max: 800,
    step: 10,
    unit: "ms",
  },
  {
    name: "exitDuration",
    label: "Exit",
    min: 50,
    max: 800,
    step: 10,
    unit: "ms",
  },
];

const maxValues = 7;
const maxDigits = 12;

const optionNames = Object.keys(defaults) as (keyof Settings)[];

function isNumber(value: string) {
  return /^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(value);
}

export function Playground() {
  const [values, setValues] = useState(["99", "100", "1249.5", "72", "9801"]);
  const [draft, setDraft] = useState("");
  const [index, setIndex] = useState(0);
  const [format, setFormat] = useState("Number");
  const [settings, setSettings] = useState<Settings>(defaults);
  const [direction, setDirection] = useState<Direction>("auto");
  const [autoplay, setAutoplay] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [hint, setHint] = useState<"text" | "arrow" | "done">("text");

  const value = values[index];
  const count = values.length;
  // Accept a pasted "$1,249.50" as well as a plain number.
  const entry = draft.replace(/[$,%\s]/g, "");
  const valid = isNumber(entry) && entry.length <= maxDigits;
  const preset = Object.keys(presets).find(name =>
    optionNames.every(option => presets[name][option] === settings[option]),
  );
  const motion: MotionOptions = { ...settings, direction };

  // Size every value for the longest one, so nothing rescales between rolls.
  const longest = Math.max(
    ...values.flatMap(item =>
      Object.values(formats).map(
        options => new Intl.NumberFormat("en-US", options).format(item as `${number}`).length,
      ),
    ),
  );

  const next = () => setIndex(current => (current + 1) % count);

  function add() {
    if (!valid) return;
    const added = [...values, entry].slice(-maxValues);
    setValues(added);
    setIndex(added.length - 1);
    setDraft("");
  }

  function remove() {
    setValues(values.filter((_, i) => i !== index));
    setIndex(Math.min(index, count - 2));
  }

  useEffect(() => {
    if (!autoplay || count < 2) return;
    const timer = window.setInterval(() => setIndex(current => (current + 1) % count), 1500);
    return () => window.clearInterval(timer);
  }, [autoplay, count]);

  // The note is there from the start. Its arrow waits, so it is seen being drawn.
  useEffect(() => {
    const timer = window.setTimeout(
      () => setHint(current => (current === "text" ? "arrow" : current)),
      500,
    );
    return () => window.clearTimeout(timer);
  }, []);

  // Every motion change also rolls, so its effect is visible straight away.
  function slider(control: Control) {
    const { name, label, unit, ...range } = control;
    const text = unit ? `${settings[name]} ${unit}` : String(settings[name]);
    return (
      <Row key={name} label={label}>
        <div className="flex items-center gap-2 @min-[25rem]:gap-3">
          <SettingSlider
            {...range}
            label={label}
            valueText={text}
            value={[settings[name]]}
            onValueChange={([amount]) => setSettings(current => ({ ...current, [name]: amount }))}
            onValueCommit={next}
          />
          <output className="w-16 text-right font-mono text-[13px] text-neutral-500">{text}</output>
        </div>
      </Row>
    );
  }

  return (
    <>
      <section className="flex flex-col gap-3">
        <div className="rounded-xl bg-neutral-100">
          <button
            type="button"
            onClick={next}
            disabled={count < 2}
            aria-label={`Next value, showing ${value}`}
            className="flex h-44 w-full cursor-pointer items-center justify-center pt-4 -outline-offset-4 disabled:cursor-default"
          >
            <SoftRoll
              value={value}
              format={formats[format]}
              motion={motion}
              className="leading-none font-medium tracking-tight tabular-nums"
              style={{ fontSize: `min(4.5rem, 13cqw, ${140 / longest}cqw)` }}
            />
          </button>
          <div className="noted relative" data-shown={hint === "done" ? undefined : hint}>
            <ValuePath
              values={values}
              index={index}
              draft={valid ? entry : undefined}
              onIndexChange={position => {
                setIndex(position);
                setHint("done");
              }}
            />
            <Note className="ml-3">
              each dot is a number. drag along the line to roll through them
            </Note>
            {/* No margin to write in on small screens, so the hint sits above the line. */}
            <p
              className={`pointer-events-none absolute inset-x-0 -top-7 -rotate-2 text-center text-xl/5 text-neutral-600 transition-opacity duration-200 min-[60rem]:hidden ${handwriting.className} ${hint === "done" ? "opacity-0" : ""}`}
            >
              drag along the line
            </p>
          </div>
        </div>
        <form
          className="-mt-1 flex items-center gap-3 px-4"
          onSubmit={event => {
            event.preventDefault();
            add();
          }}
        >
          <Input
            aria-label="Add a number"
            placeholder="Add a number"
            value={draft}
            onChange={event => setDraft(event.target.value)}
            aria-invalid={draft !== "" && !valid}
            enterKeyHint="done"
            autoComplete="off"
            className="h-11 flex-1 rounded-none border-0 px-0 shadow-none placeholder:text-muted focus-visible:ring-0 aria-invalid:text-loss-text"
          />
          {draft ? (
            <Button type="submit" variant="ghost" disabled={!valid} className={textButton}>
              Add
            </Button>
          ) : (
            count > 1 && (
              <Button
                variant="ghost"
                type="button"
                aria-label={`Remove ${value}`}
                onClick={remove}
                className={`${textButton} text-muted hover:text-ink`}
              >
                Remove
              </Button>
            )
          )}
        </form>
        <ToggleGroup
          type="single"
          spacing={0}
          aria-label="Format"
          className={`grid w-full grid-cols-4 ${longest > 12 ? "@max-[25rem]:grid-cols-2" : ""}`}
          value={format}
          onValueChange={choice => choice && setFormat(choice)}
        >
          {Object.entries(formats).map(([name, options]) => (
            <ToggleGroupItem
              key={name}
              value={name}
              aria-label={name}
              className="group h-14 cursor-pointer flex-col gap-1 overflow-hidden px-0 font-[460] text-muted hover:bg-transparent hover:text-ink data-[state=on]:bg-transparent data-[state=on]:text-ink"
            >
              <SoftRoll
                value={value}
                format={options}
                motion={motion}
                className="leading-5 tabular-nums"
                style={{
                  fontSize: `clamp(0.6875rem, ${38 / longest}cqw, 1rem)`,
                }}
              />
              <span className="text-xs/4 font-normal">{name}</span>
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </section>

      <section aria-label="Settings">
        <Collapsible
          open={moreOpen}
          onOpenChange={setMoreOpen}
          className="rounded-xl bg-neutral-50 px-4 [&>*+*]:border-t [&>*+*]:border-black/[0.06]"
        >
          <Row label="Motion" wrap>
            <Choices
              label="Motion"
              options={Object.keys(presets)}
              value={preset ?? ""}
              onChange={name => {
                setSettings(presets[name]);
                next();
              }}
            />
          </Row>
          <Row label="Direction">
            <Choices
              label="Direction"
              options={["auto", "up", "down"]}
              value={direction}
              onChange={choice => {
                setDirection(choice as Direction);
                next();
              }}
            />
          </Row>
          {mainControls.map(slider)}
          <Row label="Autoplay">
            <Toggle
              aria-label="Autoplay"
              pressed={autoplay}
              onPressedChange={setAutoplay}
              className={`-mr-1 @max-[25rem]:-mr-0.5 ${choiceStyle}`}
            >
              {autoplay ? "On" : "Off"}
            </Toggle>
          </Row>
          <div className="flex justify-between">
            <CollapsibleTrigger asChild>
              <Button
                variant="ghost"
                className="group h-11 cursor-pointer px-0 font-[460] text-neutral-500 hover:bg-transparent hover:text-ink"
              >
                <span className="group-data-[state=open]:hidden">More options</span>
                <span className="hidden group-data-[state=open]:inline">Fewer options</span>
              </Button>
            </CollapsibleTrigger>
            {(preset !== "Default" || direction !== "auto") && (
              <Button
                variant="ghost"
                className={textButton}
                onClick={() => {
                  setSettings(defaults);
                  setDirection("auto");
                  next();
                }}
              >
                Reset
              </Button>
            )}
          </div>
          <Expand open={moreOpen}>
            <div className="[&>*]:border-t [&>*]:border-black/[0.06]">
              {moreControls.map(slider)}
            </div>
          </Expand>
        </Collapsible>
      </section>

      <Sentence motion={motion} />

      <section className="flex min-w-0 flex-col gap-3">
        <h2 className="font-medium">Code</h2>
        <CodeBlock wrap>{toCode(value, formats[format], settings, direction)}</CodeBlock>
      </section>
    </>
  );
}

const textButton = "h-11 cursor-pointer px-0 font-[460] hover:bg-transparent";

// Plain text choices: the selected one is dark, the rest are grey.
const choiceStyle =
  "h-11 min-w-0 cursor-pointer px-1 @max-[25rem]:px-0.5 font-[460] text-neutral-500 capitalize transition-colors hover:bg-transparent hover:text-ink data-[state=on]:bg-transparent data-[state=on]:text-ink";

// Wide controls can drop below their label on narrow screens.
function Row({
  label,
  wrap = false,
  children,
}: {
  label: string;
  wrap?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={`flex min-h-11 items-center justify-between gap-x-3 ${
        wrap ? "@max-[25rem]:flex-col @max-[25rem]:items-start @max-[25rem]:pt-3" : ""
      }`}
    >
      <span aria-hidden="true" className="shrink-0 text-neutral-500">
        {label}
      </span>
      {children}
    </div>
  );
}

function SettingSlider({
  label,
  valueText,
  ...props
}: ComponentProps<typeof SliderPrimitive.Root> & {
  label: string;
  valueText: string;
}) {
  return (
    <SliderPrimitive.Root
      className="relative flex h-11 w-24 cursor-pointer touch-none items-center select-none @min-[25rem]:w-40"
      {...props}
    >
      <SliderPrimitive.Track className="relative h-1 grow rounded-full bg-black/10" />
      <SliderPrimitive.Thumb
        aria-label={label}
        aria-valuetext={valueText}
        className="block size-3.5 rounded-full bg-ink after:absolute after:-inset-3.5 focus-visible:outline-offset-2"
      />
    </SliderPrimitive.Root>
  );
}

function Choices({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <ToggleGroup
      type="single"
      spacing={1}
      aria-label={label}
      className="-mx-1 @max-[25rem]:-mx-0.5"
      value={value}
      // Radix sends an empty string when the active item is pressed again.
      onValueChange={choice => choice && onChange(choice)}
    >
      {options.map(option => (
        <ToggleGroupItem key={option} value={option} className={choiceStyle}>
          {option}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

// Only print what differs from the library's defaults.
function toCode(
  value: string,
  format: Intl.NumberFormatOptions | undefined,
  settings: Settings,
  direction: Direction,
) {
  const literal = String(Number(value)) === value ? `{${value}}` : `"${value}"`;
  const motion = optionNames
    .filter(name => settings[name] !== defaults[name])
    .map(name => `${name}: ${settings[name]}`);
  if (direction !== "auto") motion.push(`direction: "${direction}"`);

  const lines = [`  value=${literal}`];
  if (format) {
    lines.push(
      "  format={{",
      ...Object.entries(format).map(([key, option]) => `    ${key}: ${JSON.stringify(option)},`),
      "  }}",
    );
  }
  if (motion.length) lines.push("  motion={{", ...motion.map(option => `    ${option},`), "  }}");
  return lines.length === 1
    ? `<SoftRoll value=${literal} />`
    : `<SoftRoll\n${lines.join("\n")}\n/>`;
}

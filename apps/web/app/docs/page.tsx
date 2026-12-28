import type { ReactNode } from "react";
import { defaults } from "softroll/core";
import { CodeBlock, InstallCommand } from "../code-block";
import { Contents } from "./contents";
import { MotionExample } from "./motion-example";

export const metadata = {
  title: "Docs",
  description: "Use Softroll in React or vanilla JavaScript, format numbers and control how digits roll.",
};

export default function Docs() {
  return (
    <main className="relative flex flex-col gap-10 [&_section]:scroll-mt-12 text-pretty text-muted [&_h1]:font-medium [&_h1]:text-ink [&_h2]:font-medium [&_h2]:text-ink [&_code]:text-[13px] [&_code]:text-ink [&_section]:flex [&_section]:flex-col [&_section]:gap-3">
      <Contents />
      <section id="getting-started">
        <h1><Title>Getting started</Title></h1>
        <InstallCommand />
        <p>
          Pass a number to <code>SoftRoll</code>. When <code>value</code> changes,
          each new digit rolls into place. Unchanged digits stay put. A new update can interrupt a roll at
          any point.
        </p>
        <CodeBlock wrap>{`import { SoftRoll } from "softroll";

export function Counter({ count }) {
  return <SoftRoll value={count} />;
}`}</CodeBlock>
        <p>
          The component renders a <code>span</code> and inherits your font.
          It uses proportional digits by default. For equal-width digits like
          the ones here, use Tailwind’s <code>tabular-nums</code> class.
        </p>
      </section>
      <section id="props">
        <h2><Title>Props</Title></h2>
        <dl className="divide-y divide-black/[0.06]">
          <Prop name="value" type="number | bigint | string" fallback="required">
            Pass decimal strings without separators or currency symbols.
          </Prop>
          <Prop name="locale" type="string" fallback='"en-US"' />
          <Prop name="format" type="Intl.NumberFormatOptions" fallback="{}">
            Controls how the number appears, including units and decimal places.
          </Prop>
          <Prop name="motion" type="MotionOptions" fallback="built-in defaults">
            Override individual settings like stagger or direction.
          </Prop>
        </dl>
        <p>
          <code>SoftRoll</code> forwards its ref and standard attributes like{" "}
          <code>className</code> and <code>style</code> to the underlying{" "}
          <code>span</code>.
        </p>
      </section>
      <section id="formatting">
        <h2><Title>Formatting</Title></h2>
        <p>
          Pass the raw value and let <code>Intl.NumberFormat</code> add symbols
          and separators. For example, this renders $1,249.50.
        </p>
        <CodeBlock wrap>{`<SoftRoll
  value={1249.5}
  locale="en-US"
  format={{
    style: "currency",
    currency: "USD",
  }}
/>`}</CodeBlock>
        <p>
          The React component defaults to <code>en-US</code>. For percentages,
          use <code>{'format={{ style: "percent" }}'}</code> with a fraction
          like <code>0.72</code> to display 72%.
        </p>
        <p>
          For numbers beyond JavaScript’s safe integer range, pass a bigint
          or a plain decimal string like <code>"9007199254740993.02"</code>.
        </p>
      </section>
      <section id="motion">
        <h2><Title>Motion</Title></h2>
        <p>
          By default, digits start rolling {defaults.stagger} milliseconds apart.
          Switch off stagger to see them move together.
        </p>
        <MotionExample />
        <p>
          Softroll follows the system’s reduced motion setting automatically.
          Digits crossfade together instead of rolling.
        </p>
      </section>
      <section id="motion-options">
        <h2><Title>Motion options</Title></h2>
        <p>
          Pass only the settings you want to change to <code>motion</code>.
          Distances use the height of a capital letter in your font, so{" "}
          <code>0.5</code> means half that height.
        </p>
        <div className="flex flex-col gap-6">
          <OptionGroup title="Movement">
            <Prop name="direction" type='"auto" | "up" | "down"' fallback='"auto"'>
              By default, increases roll up and decreases roll down.
            </Prop>
            <Option name="travel" unit="cap">
              How far from the baseline a new digit starts.
            </Option>
            <Option name="landing" unit="cap">
              Where the digit settles. Positive values shift it below the baseline.
            </Option>
            <Option name="exitTravel" unit="cap">
              How far the outgoing digit moves from the baseline as it fades.
            </Option>
          </OptionGroup>
          <OptionGroup title="Appearance">
            <Option name="scale">
              Starting size of a new digit relative to its full size.
            </Option>
            <Option name="blur" unit="cap">
              Blur radius as digits enter and leave. Set it to 0 for sharp digits throughout.
            </Option>
          </OptionGroup>
          <OptionGroup title="Timing">
            <Option name="crossing" unit="ms">
              Time to the first spring crossing, before the digit settles.
            </Option>
            <Option name="focusDuration" unit="ms">
              Time for a new digit to reach full size, sharpness and opacity.
            </Option>
            <Option name="exitDuration" unit="ms">
              Time for the outgoing digit to fade away.
            </Option>
            <Option name="stagger" unit="ms">
              Delay between digit starts. Set it to 0 to roll all changed digits together.
            </Option>
          </OptionGroup>
          <OptionGroup title="Spring">
            <Option name="dampingRatio">
              Higher values reduce overshoot. Values are clamped to 0.1–0.99.
            </Option>
          </OptionGroup>
        </div>
      </section>
      <section id="vanilla">
        <h2><Title>Vanilla JavaScript</Title></h2>
        <p>
          Start with an empty <code>{'<span id="count"></span>'}</code>.
          Pass the element and its initial value to <code>createSoftRoll</code>,
          then call <code>update</code> whenever the number changes.
        </p>
        <CodeBlock wrap>{`import { createSoftRoll }
  from "softroll/core";

const element =
  document.getElementById("count");
const count =
  createSoftRoll(element, 99);

count.update(100);`}</CodeBlock>
        <p>
          For custom formatting, pass an <code>Intl.NumberFormat</code> instance
          as the third argument to <code>createSoftRoll</code>. Call{" "}
          <code>count.destroy()</code> to cancel animations and clear the element
          when you’re done.
        </p>
      </section>
    </main>
  );
}

function Title({ children }: { children: string }) {
  return (
    <span className="relative inline-block">
      <span
        aria-hidden="true"
        data-highlight
        className="pointer-events-none absolute -inset-x-4 -inset-y-1.5 rounded-lg bg-black/[0.055] opacity-0"
      />
      {children}
    </span>
  );
}

function OptionGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="mb-2 font-medium text-ink">{title}</h3>
      <dl className="divide-y divide-black/[0.06]">{children}</dl>
    </div>
  );
}

function Option({
  name,
  unit,
  children,
}: {
  name: keyof typeof defaults;
  unit?: "cap" | "ms";
  children: string;
}) {
  const fallback = unit ? `${defaults[name]} ${unit}` : String(defaults[name]);
  return (
    <Prop name={name} type="number" fallback={fallback}>
      {children}
    </Prop>
  );
}

function Prop({
  name,
  type,
  fallback,
  children,
}: {
  name: string;
  type: string;
  fallback: string;
  children?: string;
}) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-1.5 py-1.5 text-xs/5">
      <dt className="font-mono text-[13px] text-neutral-800">{name}</dt>
      <dd className="font-mono wrap-anywhere">{type}</dd>
      <dd>
        {fallback !== "required" && <span className="sr-only">Default </span>}
        {fallback}
      </dd>
      {children && <dd className="basis-full text-[13px]">{children}</dd>}
    </div>
  );
}

import { defaults } from "@dazai/softroll/core";
import { Snippet } from "./snippet";

export const metadata = { title: "Documentation" };
const descriptions: Record<keyof typeof defaults, string> = {
  travel: "Incoming distance in cap heights.",
  landing: "Resting offset below the baseline in cap heights.",
  exitTravel: "Outgoing distance in cap heights.",
  scale: "Initial scale of an incoming digit.",
  blur: "Maximum blur radius in cap heights.",
  crossing: "Time for the spring to first cross the target, in ms.",
  dampingRatio: "Higher values reduce position overshoot.",
  focusDuration: "Time to reach full size and clarity, in ms.",
  exitDuration: "Time for the outgoing digit to fade, in ms.",
  stagger: "Delay between changing digits, in ms. Use 0 to start together.",
  playback: "Speed multiplier. Use 0.1 for a tenfold slowdown.",
};

export default function Docs() {
  return (
    <main className="docs">
      <h1>Get started</h1>
      <p>
        Softroll animates changing numbers in React or vanilla JavaScript. The
        core has no runtime dependencies.
      </p>
      <nav aria-label="Documentation">
        <a href="#install">Install</a>
        <a href="#react">React</a>
        <a href="#vanilla">JavaScript</a>
        <a href="#motion">Motion</a>
      </nav>
      <section id="install">
        <h2>Install from source</h2>
        <p>
          Softroll is in preview. Until the first npm release, build a local
          package with Node.js 24.11+ and pnpm 12.31.0.
        </p>
        <Snippet>{`git clone https://github.com/deewakar-k/softroll.git
cd softroll
pnpm install
pnpm --filter @dazai/softroll build
cd packages/softroll
pnpm pack`}</Snippet>
        <p>
          From your app, install the archive using its path on your machine.
        </p>
        <Snippet>
          {"pnpm add /path/to/softroll/packages/softroll/dazai-softroll-0.0.0.tgz"}
        </Snippet>
      </section>
      <section id="react">
        <h2>React</h2>
        <p>
          Pass a new <code>value</code> to start a roll. Keep the same component
          mounted so a second update can pick up the current motion.
        </p>
        <Snippet>{`import { SoftRoll } from "@dazai/softroll";

export function Volume({ level }: { level: number }) {
  return (
    <SoftRoll
      value={level}
      format={{
        style: "unit",
        unit: "percent",
        unitDisplay: "narrow",
      }}
    />
  );
}`}</Snippet>
        <p>
          This displays 72 as 72%. For fractional inputs such as 0.72, use{" "}
          <code>{'format={{ style: "percent" }}'}</code>.
        </p>
        <p>
          <code>locale</code> defaults to <code>en-US</code>.{" "}
          <code>format</code> accepts Intl.NumberFormat options. The component
          forwards its ref and standard span attributes, including{" "}
          <code>className</code> and <code>aria-live</code>.
        </p>
      </section>
      <section id="vanilla">
        <h2>Vanilla JavaScript</h2>
        <p>
          Give <code>createSoftRoll</code> an empty element, an initial number
          and an optional formatter. The first value appears immediately.
        </p>
        <Snippet>{`import { createSoftRoll } from "@dazai/softroll/core";

const host = document.querySelector("#total");
const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const total = createSoftRoll(host, 12, money);
total.update(19, { stagger: 0 });`}</Snippet>
        <p>
          Call <code>total.destroy()</code> when the element leaves the page.
          Allow space around the text for blur and vertical travel.
        </p>
      </section>
      <section id="motion">
        <h2>Motion</h2>
        <p>
          Pass options through the React <code>motion</code> prop or the second
          argument to <code>update</code>. Distances scale with the font’s
          capital letter height.
        </p>
        <Snippet>
          {"<SoftRoll value={count} motion={{ stagger: 0, playback: 0.5 }} />"}
        </Snippet>
        <table>
          <thead>
            <tr>
              <th>Option</th>
              <th>Default</th>
              <th>Effect</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>direction</td>
              <td>auto</td>
              <td>Follows the value. Set up or down to override.</td>
            </tr>
            {(Object.keys(defaults) as (keyof typeof defaults)[]).map((key) => (
              <tr key={key}>
                <td>{key}</td>
                <td>{defaults[key]}</td>
                <td>{descriptions[key]}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          When the device requests reduced motion, digits crossfade. No extra
          setup is needed.
        </p>
      </section>
    </main>
  );
}

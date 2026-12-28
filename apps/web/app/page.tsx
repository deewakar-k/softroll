import { AuthorLink } from "./author-link";
import { CodeBlock } from "./code-block";
import { GitHubIcon } from "./github-icon";
import { MarketChart } from "./market-chart";
import { Passcode } from "./passcode";
import { Spendable } from "./spendable";
import { Stepper } from "./stepper";
import { Usage } from "./usage";
import { VolumeSlider } from "./volume-slider";

export default function Home() {
  return (
    <main className="@container mx-auto flex max-w-[34.375rem] flex-col gap-10 pt-8 pb-6 font-allo text-sm/5 font-[460] tracking-[-0.00563rem] text-ink antialiased min-[60rem]:pt-20">
      <header className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <h1 className="font-medium">Softroll</h1>
          <a
            href="https://github.com/deewakar-k/softroll"
            aria-label="Softroll on GitHub"
            className="-my-3 flex size-11 items-center justify-end text-neutral-400 transition-colors hover:text-ink focus-visible:text-ink"
          >
            <GitHubIcon className="size-5" />
          </a>
        </div>
        <p className="text-pretty text-sm text-muted">
          Softroll animates numbers in React. Each digit rolls into place on a
          spring. If the value changes mid-roll, the digits pick up where they
          are and keep moving.
        </p>
      </header>
      <div className="grid grid-cols-2 grid-rows-[9rem_7rem_12rem_7rem] gap-2 *:rounded-xl *:bg-neutral-100 @min-[29rem]:grid-cols-6 @min-[29rem]:grid-rows-[10rem_7rem_7rem]">
        <div className="col-span-full @min-[29rem]:col-span-4">
          <VolumeSlider />
        </div>
        <div className="@container grid place-items-center @min-[29rem]:col-span-2">
          <Stepper />
        </div>
        <div className="@container grid place-items-center @min-[29rem]:col-span-2">
          <Spendable />
        </div>
        <div className="@container col-span-full grid place-items-center @min-[29rem]:col-span-2">
          <Passcode />
        </div>
        <div className="@container col-span-full row-start-3 @min-[29rem]:col-span-4 @min-[29rem]:col-start-3 @min-[29rem]:row-span-2 @min-[29rem]:row-start-2">
          <MarketChart />
        </div>
      </div>
      <section id="install" className="flex flex-col gap-3">
        <h2 className="font-medium">Install</h2>
        <CodeBlock command>npm i softroll</CodeBlock>
      </section>
      <Usage />
      <section id="related" className="flex flex-col gap-3">
        <h2 className="font-medium">Other projects you might like</h2>
        <div className="flex flex-col gap-2 text-pretty text-muted [&_a]:text-ink [&_a]:decoration-black/20 [&_a]:transition-colors [&_a:hover]:decoration-current">
          <p>
            <a href="https://number-flow.barvian.me/">NumberFlow</a> rolls
            digits like an odometer. It’s a nice fit for prices and live
            counters.
          </p>
          <p>
            <a href="https://torph.lochie.me/">Torph</a> is what turns “Copy”
            into “Copied” on this page. Try it on the snippet above.
          </p>
        </div>
      </section>
      <footer
        id="acknowledgements"
        className="flex flex-col gap-3.5 mt-6 text-xs/4 font-normal tracking-normal text-neutral-400 [&_a]:transition-colors [&_a:hover]:text-ink [&_a:focus-visible]:text-ink"
      >
        <h2>Acknowledgements</h2>
        <p className="text-pretty">
          Softroll’s motion was inspired by Apple’s macOS volume control.
        </p>
        <p>
          Crafted by <AuthorLink />
        </p>
      </footer>
    </main>
  );
}

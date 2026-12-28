import { InstallCommand } from "./code-block";
import { MarketChart } from "./market-chart";
import { CameraZoom } from "./camera-zoom";
import { Countdown } from "./countdown";
import { Stepper } from "./stepper";
import { Usage } from "./usage";
import { VolumeSlider } from "./volume-slider";

export default function Home() {
  return (
    <main className="flex flex-col gap-10">
      <h1 className="sr-only">Softroll</h1>
      <p className="text-pretty text-sm text-muted">
        Softroll animates numbers in React. Each digit rolls into place on a
        spring. If the value changes mid-roll, the digits pick up where they
        are and keep moving.
      </p>
      <div className="grid grid-cols-2 grid-rows-[9rem_7rem_12rem_7rem] gap-2 *:rounded-xl *:bg-neutral-100 @min-[29rem]:grid-cols-6 @min-[29rem]:grid-rows-[10rem_7rem_7rem]">
        <div className="col-span-full @min-[29rem]:col-span-4">
          <VolumeSlider />
        </div>
        <div className="@container grid place-items-center @min-[29rem]:col-span-2">
          <Stepper />
        </div>
        <div className="@container grid place-items-center @min-[29rem]:col-span-2">
          <Countdown />
        </div>
        <div className="@container col-span-full grid place-items-center @min-[29rem]:col-span-2">
          <CameraZoom />
        </div>
        <div className="@container col-span-full row-start-3 @min-[29rem]:col-span-4 @min-[29rem]:col-start-3 @min-[29rem]:row-span-2 @min-[29rem]:row-start-2">
          <MarketChart />
        </div>
      </div>
      <section id="install" className="flex flex-col gap-3">
        <h2 className="font-medium">Install</h2>
        <InstallCommand />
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
    </main>
  );
}

import { Playground } from "./playground";

export const metadata = {
  description: "Type your own numbers and adjust how Softroll rolls them.",
};

export default function Page() {
  return (
    <main className="flex flex-col gap-10">
      <Playground />
    </main>
  );
}

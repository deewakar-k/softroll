import { CodeBlock } from "./code-block";

export function Usage() {
  return (
    <section id="usage" className="flex min-w-0 flex-col gap-3">
      <h2 className="font-medium">Usage</h2>
      <CodeBlock wrap>
        <span className="text-neutral-600">{"import { "}</span>
        SoftRoll
        <span className="text-neutral-600">{" } from "}</span>
        <span className="text-neutral-600">{'"softroll";'}</span>
        {"\n\n<SoftRoll value={72} />"}
      </CodeBlock>
    </section>
  );
}

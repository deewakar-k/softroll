"use client";

import { track } from "@databuddy/sdk";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { TextMorph } from "torph/react";

export function InstallCommand() {
  return (
    <>
      <p className="text-muted">Softroll isn’t on npm yet. This command will work after release.</p>
      <CodeBlock command>npm i softroll</CodeBlock>
    </>
  );
}

export function CodeBlock({
  children,
  command = false,
  wrap = false,
}: {
  children: ReactNode;
  command?: boolean;
  wrap?: boolean;
}) {
  const code = useRef<HTMLElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const [label, setLabel] = useState("Copy");

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    if (!code.current) return;
    try {
      await navigator.clipboard.writeText(code.current.textContent);
      setLabel("Copied");
      track(command ? "install_command_copied" : "code_example_copied");
    } catch {
      const selection = window.getSelection();
      if (selection) {
        selection.selectAllChildren(code.current);
        setLabel("Selected");
      } else {
        setLabel("Failed");
      }
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setLabel("Copy"), 1500);
  }

  return (
    <div
      className={`flex items-start gap-3 rounded-xl bg-neutral-100 pl-4 ${
        wrap ? "@max-[25rem]:flex-col @max-[25rem]:gap-0" : ""
      }`}
    >
      {command && (
        <span aria-hidden="true" className="py-3 font-mono text-neutral-600 select-none">
          $
        </span>
      )}
      <code
        ref={code}
        className={`min-w-0 flex-1 overflow-x-auto py-3 text-[13px] leading-5 whitespace-pre ${
          wrap ? "@max-[25rem]:w-full @max-[25rem]:pr-4 @max-[25rem]:pb-0 @max-[25rem]:whitespace-pre-wrap @max-[25rem]:wrap-anywhere" : ""
        }`}
      >
        {children}
      </code>
      <button
        type="button"
        onClick={copy}
        aria-label={command ? "Copy install command" : "Copy code"}
        className="ml-auto flex h-11 w-18 shrink-0 cursor-pointer items-center justify-end rounded-xl pr-4 text-[13px] font-medium text-neutral-600 transition-colors hover:text-ink active:text-neutral-500"
      >
        <span aria-hidden="true">
          <TextMorph>{label}</TextMorph>
        </span>
      </button>
      <span role="status" className="sr-only">
        {label === "Copy" ? "" : label}
      </span>
    </div>
  );
}

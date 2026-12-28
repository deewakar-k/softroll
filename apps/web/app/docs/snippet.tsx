"use client";
import { useEffect, useRef, useState } from "react";

export function Snippet({ children }: { children: string }) {
  const [status, setStatus] = useState("Copy");
  const timer = useRef<number | undefined>(undefined);
  const code = useRef<HTMLElement>(null);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  async function copy() {
    try {
      await navigator.clipboard.writeText(children);
      setStatus("Copied");
    } catch {
      const selection = window.getSelection();
      selection?.selectAllChildren(code.current!);
      setStatus("Selected");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus("Copy"), 1800);
  }
  return (
    <div className="snippet">
      <pre>
        <code ref={code}>{children}</code>
      </pre>
      <button onClick={copy} aria-live="polite">
        {status}
      </button>
    </div>
  );
}

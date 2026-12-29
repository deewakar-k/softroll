"use client";

import type { KeyboardEvent, MouseEvent } from "react";
import { SectionMenu } from "./section-menu";
import { isPlainActivation, sections, useSections } from "./use-sections";

// A sidebar on wide screens, and a floating menu on narrower ones.
export function Contents() {
  const { active, goTo } = useSections();

  function navigate(
    event: MouseEvent<HTMLAnchorElement> | KeyboardEvent<HTMLAnchorElement>,
    id: string,
  ) {
    if (!isPlainActivation(event)) return;
    event.preventDefault();
    goTo(id, event.detail === 0);
  }

  return (
    <>
      <SectionMenu active={active} goTo={goTo} />
      <nav
        aria-label="On this page"
        className="absolute inset-y-0 right-full hidden w-46 min-[60rem]:block"
      >
        <div className="sticky top-12 -ml-2.5 flex max-h-[calc(100dvh-6rem)] w-40 -translate-y-1 flex-col gap-0.5 overflow-y-auto">
          {sections.map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              aria-current={active === id ? "location" : undefined}
              onKeyDown={event => {
                if (event.key === "Enter") navigate(event, id);
              }}
              onClick={event => navigate(event, id)}
              className="rounded-md px-2.5 py-1 text-[13px] no-underline transition-colors hover:text-ink focus-visible:text-ink focus-visible:-outline-offset-2 aria-[current=location]:bg-neutral-100 aria-[current=location]:font-medium aria-[current=location]:text-ink"
            >
              {label}
            </a>
          ))}
        </div>
      </nav>
    </>
  );
}

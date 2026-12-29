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
        <div className="sticky top-12 max-h-[calc(100dvh-6rem)] -translate-y-1 overflow-y-auto focus-within:[&_a]:outline-offset-[-2px]">
          {sections.map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              aria-current={active === id ? "location" : undefined}
              onKeyDown={event => {
                if (event.key === "Enter") navigate(event, id);
              }}
              onClick={event => navigate(event, id)}
              className="group block py-1 text-[13px] no-underline transition-colors hover:text-ink focus-visible:text-ink aria-[current=location]:font-medium aria-[current=location]:text-ink"
            >
              <span className="inline-block origin-left motion-safe:transition-transform motion-safe:duration-150 motion-safe:ease-[cubic-bezier(0.19,1,0.22,1)] motion-safe:group-hover:scale-[1.02] motion-safe:group-active:scale-[0.97]">
                {label}
              </span>
            </a>
          ))}
        </div>
      </nav>
    </>
  );
}

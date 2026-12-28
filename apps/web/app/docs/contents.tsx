"use client";

import { type KeyboardEvent, type MouseEvent, useEffect, useRef, useState } from "react";

const sections = [
  ["getting-started", "Overview"],
  ["props", "Props"],
  ["formatting", "Formatting"],
  ["motion", "Motion"],
  ["motion-options", "Motion options"],
  ["vanilla", "Vanilla JavaScript"],
];

export function Contents() {
  const [active, setActive] = useState(sections[0][0]);

  const pending = useRef<{ id: string; top: number } | null>(null);
  const highlight = useRef<Animation | null>(null);

  function navigate(
    event: MouseEvent<HTMLAnchorElement> | KeyboardEvent<HTMLAnchorElement>,
    id: string,
  ) {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      ("button" in event && event.button !== 0)
    )
      return;
    const section = document.getElementById(id);
    if (!section) return;
    event.preventDefault();
    event.currentTarget.closest("details")?.removeAttribute("open");
    highlight.current?.cancel();
    if (event.detail === 0) {
      const heading = section.querySelector("h1, h2");
      if (heading instanceof HTMLElement) {
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
      }
    }

    const margin = parseFloat(getComputedStyle(section).scrollMarginTop);
    const top =
      id === sections[0][0]
        ? 0
        : Math.min(
            window.scrollY + section.getBoundingClientRect().top - margin,
            document.documentElement.scrollHeight - window.innerHeight,
          );
    if (location.hash !== `#${id}`) history.pushState(null, "", `#${id}`);

    const instant =
      event.detail === 0 ||
      matchMedia("(prefers-reduced-motion: reduce)").matches;
    pending.current = { id, top };
    window.scrollTo({ top, behavior: instant ? "instant" : "smooth" });
    if (instant || Math.abs(window.scrollY - top) <= 1) {
      arrive(instant);
    }
  }

  function arrive(instant: boolean) {
    if (!pending.current) return;
    const { id } = pending.current;
    pending.current = null;
    const background = document
      .getElementById(id)
      ?.querySelector("[data-highlight]");
    if (!background) return;
    highlight.current = background.animate(
      [
        {
          opacity: 0,
          transform: instant ? "none" : "scale(0.94)",
          easing: "cubic-bezier(0.25, 1, 0.5, 1)",
        },
        { opacity: 1, transform: "none", offset: 0.06 },
        { opacity: 1, transform: "none", offset: 0.25, easing: "ease-in-out" },
        { opacity: 0, transform: "none" },
      ],
      { duration: 1800 },
    );
  }

  useEffect(() => {
    const targets = sections.map(([id]) => document.getElementById(id)!);

    function update() {
      if (
        pending.current &&
        Math.abs(window.scrollY - pending.current.top) <= 1
      ) {
        arrive(false);
      }
      // Short final sections may never reach the top of the viewport.
      const atEnd =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 1;
      const current = atEnd
        ? targets.at(-1)
        : targets.findLast(
            (target) =>
              target.getBoundingClientRect().top <= window.innerHeight * 0.2,
          );
      setActive(current?.id ?? targets[0].id);
    }

    function cancelPending() {
      pending.current = null;
    }

    update();
    window.addEventListener("wheel", cancelPending, { passive: true });
    window.addEventListener("touchstart", cancelPending, { passive: true });
    window.addEventListener("keydown", cancelPending);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("wheel", cancelPending);
      window.removeEventListener("touchstart", cancelPending);
      window.removeEventListener("keydown", cancelPending);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const links = sections.map(([id, label]) => (
    <a
      key={id}
      href={`#${id}`}
      aria-current={active === id ? "location" : undefined}
      onKeyDown={(event) => {
        if (event.key === "Enter") navigate(event, id);
      }}
      onClick={(event) => navigate(event, id)}
      className="group block py-3 text-[13px] no-underline transition-colors hover:text-ink focus-visible:text-ink aria-[current=location]:font-medium aria-[current=location]:text-ink min-[60rem]:py-1"
    >
      <span className="inline-block origin-left motion-safe:transition-transform motion-safe:duration-150 motion-safe:ease-[cubic-bezier(0.19,1,0.22,1)] motion-safe:group-hover:scale-[1.02] motion-safe:group-active:scale-[0.97]">
        {label}
      </span>
    </a>
  ));

  return (
    <nav
      aria-label="On this page"
      className="-mb-6 min-[60rem]:absolute min-[60rem]:inset-y-0 min-[60rem]:right-full min-[60rem]:mb-0 min-[60rem]:w-46"
    >
      <div className="sticky top-12 hidden max-h-[calc(100dvh-6rem)] -translate-y-1 overflow-y-auto focus-within:[&_a]:outline-offset-[-2px] min-[60rem]:block">
        {links}
      </div>
      <details className="min-[60rem]:hidden">
        <summary className="cursor-pointer py-3 text-[13px] text-ink">
          On this page
        </summary>
        {links}
      </details>
    </nav>
  );
}

"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";

export const sections = [
  ["getting-started", "Overview"],
  ["props", "Props"],
  ["formatting", "Formatting"],
  ["motion", "Motion"],
  ["motion-options", "Motion options"],
  ["vanilla", "Vanilla JavaScript"],
];

// Tracks the section being read and scrolls to one on request.
export function useSections() {
  const [active, setActive] = useState(sections[0][0]);

  const pending = useRef<{ id: string; top: number } | null>(null);
  const highlight = useRef<Animation | null>(null);

  function goTo(id: string, keyboard: boolean) {
    const section = document.getElementById(id);
    if (!section) return;
    highlight.current?.cancel();
    if (keyboard) {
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

    const instant = keyboard || matchMedia("(prefers-reduced-motion: reduce)").matches;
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
    const background = document.getElementById(id)?.querySelector("[data-highlight]");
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
    function update() {
      if (pending.current && Math.abs(window.scrollY - pending.current.top) <= 1) {
        arrive(false);
      }
      // On the way to a chosen section, don't report the ones passing by.
      if (pending.current) return;
      const targets = sections.map(([id]) => document.getElementById(id)!);
      // Short final sections may never reach the top of the viewport.
      const atEnd =
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
      const current = atEnd
        ? targets.at(-1)
        : targets.findLast(
            target => target.getBoundingClientRect().top <= window.innerHeight * 0.2,
          );
      setActive(current?.id ?? targets[0].id);
    }

    function cancelPending() {
      pending.current = null;
    }

    // Covers a scroll that was cut short, such as by dragging the scrollbar.
    function settle() {
      cancelPending();
      update();
    }

    update();
    window.addEventListener("wheel", cancelPending, { passive: true });
    window.addEventListener("touchstart", cancelPending, { passive: true });
    window.addEventListener("keydown", cancelPending);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("scrollend", settle);
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("wheel", cancelPending);
      window.removeEventListener("touchstart", cancelPending);
      window.removeEventListener("keydown", cancelPending);
      window.removeEventListener("scroll", update);
      window.removeEventListener("scrollend", settle);
      window.removeEventListener("resize", update);
    };
  }, []);

  return { active, goTo };
}

// Leave new tabs, new windows and downloads to the browser.
export function isPlainActivation(
  event: MouseEvent<HTMLAnchorElement> | KeyboardEvent<HTMLAnchorElement>,
) {
  return (
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey &&
    !("button" in event && event.button !== 0)
  );
}

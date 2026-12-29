"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState, type FocusEvent, type PointerEvent } from "react";
import useMeasure from "react-use-measure";
import { Glass } from "./glass";
import { MorphLabel } from "./morph-label";
import { isPlainActivation, sections } from "./use-sections";

// Everything in the closed pill except its label: padding, ring and gap.
const pillPadding = 55;

// A pill that shows the current section and how far down the page you are. It
// grows into a menu, turning from clear glass to solid white. The links never move: the edges of the surface pass over
// them, so width, height and the edge fade all share one curve.
export function SectionMenu({
  active,
  goTo,
}: {
  active: string;
  goTo: (id: string, keyboard: boolean) => void;
}) {
  const [open, setOpen] = useState(false);
  const [away, setAway] = useState(false);
  const [highlight, setHighlight] = useState({ index: 0, visible: false, slide: false });
  const [labelRef, label] = useMeasure({ offsetSize: true });
  const [listRef, list] = useMeasure({ offsetSize: true });
  const [buttonRef, button] = useMeasure({ offsetSize: true });
  const root = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll();
  // Never quite empty, so the ring always reads as progress.
  const progress = useTransform(scrollYProgress, [0, 1], [0.03, 1]);

  const text = sections.find(([id]) => id === active)![1];
  const pillWidth = Math.ceil(label.width) + pillPadding;
  const ready = label.width > 0;

  // Leaves while the acknowledgements are on screen, so it never covers them.
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setAway(entry.isIntersecting);
      if (entry.isIntersecting) setOpen(false);
    });
    observer.observe(document.getElementById("acknowledgements")!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    function closeOutside(event: Event) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      root.current?.querySelector("button")?.focus();
    }
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  // Fades in under the cursor, then slides after it from link to link.
  function highlightLink(event: PointerEvent | FocusEvent, index: number) {
    if ("pointerType" in event && event.pointerType !== "mouse") return;
    setHighlight(({ visible }) => ({ index, visible: true, slide: visible }));
  }
  const clearHighlight = () => setHighlight(current => ({ ...current, visible: false }));

  return (
    <nav
      ref={root}
      data-away={away}
      inert={away}
      aria-label="On this page"
      className="section-menu-dock pointer-events-none fixed inset-x-0 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-40 flex justify-center text-[13px] min-[60rem]:hidden"
    >
      <div
        data-open={open}
        style={{
          width: open ? Math.max(list.width, pillWidth) : pillWidth,
          height: open ? list.height + button.height : button.height,
        }}
        className={`section-menu pointer-events-auto relative overflow-hidden rounded-2xl text-neutral-700 shadow-[0_0_0_0.5px_rgb(0_0_0/0.14),0_1px_2px_rgb(0_0_0/0.04),0_6px_20px_rgb(0_0_0/0.1)] pointer-coarse:rounded-[1.375rem] ${ready ? "" : "invisible"}`}
      >
        <Glass width={pillWidth} height={button.height} />
        <span aria-hidden="true" className="section-menu-solid absolute inset-0 bg-white" />
        <button
          ref={buttonRef}
          type="button"
          aria-expanded={open}
          aria-controls="section-menu-links"
          aria-label={`On this page: ${text}`}
          onClick={() => setOpen(!open)}
          className="absolute inset-x-0 bottom-0 z-10 flex h-8 cursor-pointer justify-center rounded-2xl focus-visible:-outline-offset-3 pointer-coarse:h-11 pointer-coarse:rounded-[1.375rem]"
        >
          <span
            style={{ width: pillWidth }}
            className="section-menu-pill flex h-full shrink-0 items-center gap-2.5 pl-3.25"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 14 14"
              className="size-3.5 shrink-0 -rotate-90 fill-none"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <circle cx="7" cy="7" r="6" className="stroke-black/20" />
              <motion.circle
                cx="7"
                cy="7"
                r="6"
                className="stroke-ink"
                style={{ pathLength: progress }}
              />
            </svg>
            <MorphLabel ref={labelRef} text={text} />
          </span>
        </button>

        <div className="section-menu-edges absolute inset-0">
          <div
            ref={listRef}
            id="section-menu-links"
            inert={!open}
            onPointerLeave={clearHighlight}
            onBlur={clearHighlight}
            className="absolute bottom-8 left-1/2 w-max min-w-52 -translate-x-1/2 px-1.5 pt-1.5 pb-[7px] pointer-coarse:bottom-11"
          >
            <span
              aria-hidden="true"
              style={{ transform: `translateY(${highlight.index * 100}%)` }}
              className={`absolute inset-x-1.5 h-6.5 rounded-full bg-black/[0.07] ease-out pointer-coarse:h-10 ${
                highlight.visible ? "opacity-100" : "opacity-0"
              } ${highlight.slide ? "transition-[opacity,transform]" : "transition-opacity"} duration-150 motion-reduce:transition-opacity`}
            />
            {sections.map(([id, name], index) => (
              <a
                key={id}
                href={`#${id}`}
                aria-current={active === id ? "location" : undefined}
                onPointerEnter={event => highlightLink(event, index)}
                onFocus={event => {
                  if (event.currentTarget.matches(":focus-visible")) highlightLink(event, index);
                }}
                onClick={event => {
                  if (!isPlainActivation(event)) return;
                  event.preventDefault();
                  setOpen(false);
                  goTo(id, event.detail === 0);
                }}
                className="group relative flex h-6.5 items-center rounded-full pr-4 pl-7.5 whitespace-nowrap no-underline transition-colors hover:text-ink focus-visible:text-ink focus-visible:-outline-offset-2 aria-[current=location]:text-ink pointer-coarse:h-10"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 12 10"
                  className="absolute left-2 hidden w-3 fill-none stroke-current group-aria-[current=location]:block"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M1 5.500 4.200 8.700 11 1.200" />
                </svg>
                {name}
              </a>
            ))}
            <span
              aria-hidden="true"
              className={`absolute inset-x-3 bottom-0 h-px bg-black/10 transition-opacity duration-150 ${open ? "delay-100" : "opacity-0"}`}
            />
          </div>
        </div>
      </div>
    </nav>
  );
}

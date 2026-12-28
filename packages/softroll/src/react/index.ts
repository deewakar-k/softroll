"use client";

import {
  createElement,
  forwardRef,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
} from "react";
import { split } from "../core/format";
import {
  createSoftRoll,
  type MotionOptions,
  type SoftRollValue,
} from "../index";

export { defaults, type MotionOptions, type SoftRollValue } from "../index";

export type SoftRollProps = Omit<
  ComponentPropsWithoutRef<"span">,
  "children" | "dangerouslySetInnerHTML"
> & {
  value: SoftRollValue;
  locale?: string;
  format?: Intl.NumberFormatOptions;
  motion?: MotionOptions;
};

const useBeforePaint =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

export const SoftRoll = forwardRef<HTMLSpanElement, SoftRollProps>(
  function SoftRoll(
    { value, locale = "en-US", format, motion, ...props },
    ref,
  ) {
    const host = useRef<HTMLSpanElement>(null);
    const roll = useRef<ReturnType<typeof createSoftRoll> | null>(null);
    const previous = useRef(value);

    // Inline options with the same settings must not restart an active roll.
    const formatKey =
      format && JSON.stringify(format, Object.keys(format).sort());
    const formatter = useMemo(
      () =>
        new Intl.NumberFormat(
          locale,
          formatKey ? JSON.parse(formatKey) : undefined,
        ),
      [locale, formatKey],
    );

    // Keep React's text child stable once the engine owns the span's contents.
    const [initialText] = useState(() =>
      split(value, formatter)
        .map((part) => part.text)
        .join(""),
    );

    useBeforePaint(() => {
      const instance = createSoftRoll(
        host.current!,
        previous.current,
        formatter,
        motion,
      );
      roll.current = instance;
      return () => {
        instance.destroy();
        roll.current = null;
      };
    }, [formatter]);

    useBeforePaint(() => {
      roll.current?.update(value, motion);
      previous.current = value;
    }, [value, motion, formatter]);

    useImperativeHandle(ref, () => host.current!, []);
    return createElement("span", { ...props, ref: host }, initialText);
  },
);

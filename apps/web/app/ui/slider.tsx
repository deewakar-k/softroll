"use client";

import * as SliderPrimitive from "@radix-ui/react-slider";
import type { ComponentProps, ReactNode } from "react";

// Single-thumb shadcn slider. The readout shares the thumb's positioning
// wrapper, so pointer movement and autoplay use the same coordinate space.
export function Slider({
  children,
  label,
  valueText,
  ...props
}: ComponentProps<typeof SliderPrimitive.Root> & {
  label: string;
  valueText: string;
  children: ReactNode;
}) {
  return (
    <SliderPrimitive.Root
      data-slot="slider"
      thumbAlignment="edge"
      className="group relative flex h-11 w-full min-w-0 cursor-pointer touch-none items-center select-none"
      {...props}
    >
      <SliderPrimitive.Track
        data-slot="slider-track"
        className="relative h-3 grow overflow-hidden rounded-full bg-black/10"
      >
        <SliderPrimitive.Range
          data-slot="slider-range"
          className="absolute h-full bg-[#81adec]"
        />
      </SliderPrimitive.Track>
      <SliderPrimitive.Thumb
        data-slot="slider-thumb"
        aria-label={label}
        aria-valuetext={valueText}
        className="relative flex h-11 w-10 items-center rounded-full focus-visible:outline-none focus-visible:*:first:outline-2 focus-visible:*:first:outline-offset-2 focus-visible:*:first:outline-neutral-500"
      >
        <span className="h-6 w-full rounded-full bg-white shadow-sm motion-safe:transition-transform motion-safe:duration-150 motion-safe:group-active:scale-[1.08]" />
        {children}
      </SliderPrimitive.Thumb>
    </SliderPrimitive.Root>
  );
}

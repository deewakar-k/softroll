"use client";

import * as SliderPrimitive from "@radix-ui/react-slider";
import {
  useState,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
} from "react";

// Single-thumb shadcn slider. The readout shares the thumb's positioning
// wrapper, so pointer movement and autoplay use the same coordinate space.
// Radix moves that wrapper with `left`, which browsers round to whole pixels
// separately for the thumb, pill and digits. Move it with a transform instead,
// so they glide between pixels as one layer.
export function Slider({
  children,
  label,
  valueText,
  value,
  ...props
}: Omit<ComponentProps<typeof SliderPrimitive.Root>, "value" | "min" | "max"> & {
  value: [number];
  label: string;
  valueText: string;
  children: ReactNode;
}) {
  // Whole steps make a dragged thumb wait, then hop. Follow the pointer
  // continuously, and keep whole steps for the keyboard.
  const [dragging, setDragging] = useState(false);

  return (
    <SliderPrimitive.Root
      data-slot="slider"
      thumbAlignment="edge"
      className="group relative flex h-11 w-full min-w-0 cursor-pointer touch-none items-center select-none [container-type:inline-size] *:nth-2:left-0! *:nth-2:transform-[translateX(calc((100cqw-2.5rem)*var(--position)))]! *:nth-2:will-change-transform"
      style={{ "--position": value[0] / 100 } as CSSProperties}
      value={value}
      step={dragging ? 0.01 : 1}
      onPointerDown={() => setDragging(true)}
      onPointerUp={() => setDragging(false)}
      onLostPointerCapture={() => setDragging(false)}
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

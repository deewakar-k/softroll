"use client";

import * as React from "react";
import * as SwitchPrimitive from "@radix-ui/react-switch";

function Switch({
  className = "",
  size = "default",
  ...props
}: React.ComponentProps<typeof SwitchPrimitive.Root> & {
  size?: "sm" | "default";
}) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      className={`peer group/switch relative inline-flex shrink-0 cursor-pointer items-center rounded-full bg-black/10 p-0.5 shadow-[inset_0_0_0_1px_rgb(0_0_0/0.03)] transition-colors duration-150 after:absolute after:top-1/2 after:left-1/2 after:size-11 after:-translate-1/2 disabled:cursor-not-allowed disabled:opacity-50 data-[size=default]:h-5.5 data-[size=default]:w-9.5 data-[size=sm]:h-4.5 data-[size=sm]:w-7.5 data-[state=checked]:bg-[#81adec] ${className}`}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none block rounded-full bg-white shadow-xs group-data-[size=default]/switch:size-4.5 group-data-[size=sm]/switch:size-3.5 data-[state=checked]:translate-x-[calc(100%-2px)] motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-[cubic-bezier(0.25,1,0.5,1)] motion-safe:group-active/switch:scale-95"
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch };

"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import useMeasure from "react-use-measure";
import { CollapsibleContent } from "../ui/collapsible";

// The content stays mounted, so it's still there while the panel closes.
export function Expand({ open, children }: { open: boolean; children: ReactNode }) {
  const [ref, bounds] = useMeasure();
  const reduceMotion = useReducedMotion();

  return (
    <CollapsibleContent forceMount asChild>
      <motion.div
        inert={!open}
        initial={false}
        animate={{ height: open ? bounds.height : 0, opacity: open ? 1 : 0 }}
        transition={{
          height: reduceMotion ? { duration: 0 } : { type: "spring", duration: 0.4, bounce: 0 },
          opacity: { duration: 0.2, ease: "easeOut" },
        }}
        className="overflow-hidden border-t-0!"
      >
        <div ref={ref}>{children}</div>
      </motion.div>
    </CollapsibleContent>
  );
}

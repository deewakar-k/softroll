"use client";

import { motion, useReducedMotion, useSpring } from "motion/react";
import { useState, type PointerEvent } from "react";

const follow = { stiffness: 640, damping: 38, mass: 0.7 };

export function AuthorLink() {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const reduced = useReducedMotion();
  const x = useSpring(0, follow);
  const y = useSpring(0, follow);
  const visible = hovered || focused;

  function track(event: PointerEvent<HTMLAnchorElement>) {
    if (event.pointerType === "touch" || reduced) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const dx = event.clientX - rect.right;
    const dy = event.clientY - rect.top;
    if (event.type === "pointerenter" && !visible) {
      x.jump(dx);
      y.jump(dy);
    } else {
      x.set(dx);
      y.set(dy);
    }
  }

  return (
    <a
      href="https://x.com/deewakar01"
      target="_blank"
      rel="noopener"
      className="relative inline-block underline"
      onPointerEnter={(event) => {
        if (event.pointerType === "touch") return;
        track(event);
        setHovered(true);
      }}
      onPointerMove={track}
      onPointerLeave={() => setHovered(false)}
      onPointerCancel={() => setHovered(false)}
      onFocus={(event) => {
        if (!event.currentTarget.matches(":focus-visible")) return;
        x.jump(0);
        y.jump(0);
        setFocused(true);
      }}
      onBlur={() => setFocused(false)}
    >
      dazai
      <motion.span
        className="pointer-events-none absolute bottom-full left-full mb-1.5 ml-1.5 size-10 motion-reduce:transform-none!"
        style={{ x, y }}
      >
        <motion.img
          src="/dazai.png"
          loading="lazy"
          alt=""
          width={40}
          height={40}
          className="origin-bottom-left rounded-full motion-reduce:transform-none!"
          initial={false}
          animate={{
            opacity: visible ? 1 : 0,
            scale: visible ? 1 : 0.88,
            y: visible ? 0 : 6,
          }}
          transition={{
            type: "spring",
            stiffness: 450,
            damping: 26,
            opacity: { type: "tween", duration: visible ? 0.14 : 0.1 },
          }}
        />
      </motion.span>
    </a>
  );
}

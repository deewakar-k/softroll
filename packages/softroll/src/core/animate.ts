import { increasing, split, type SoftRollValue } from "./format";
import { defaults, type MotionOptions } from "./options";
import { cancelPending, scheduleRoll, type PendingRoll } from "./stagger";
import { positionSpring } from "./spring";

function span(css: string, text = "") {
  const node = document.createElement("span");
  node.style.cssText = css;
  node.textContent = text;
  return node;
}

type Pose = { y: number; size: number; opacity: number; blur: number };
type Face = {
  el: HTMLSpanElement;
  landing?: number;
  motion?: Animation;
  sample?: (time: number) => Pose;
  crossing?: number;
  exitDirection?: number;
  passing?: boolean;
};
type Slot = {
  box: HTMLSpanElement;
  current?: Face;
  leaving: Face[];
  pending: PendingRoll[];
  x?: number;
};
function cancel(slot: Slot) {
  cancelPending(slot.pending);
}

function elapsedTime(face: Face) {
  if (!face.motion) return Infinity;
  const delay = Number(face.motion.effect!.getTiming().delay);
  return Number(face.motion.currentTime) - delay;
}

function centerX(box: HTMLElement) {
  const { left, width } = box.getBoundingClientRect();
  return left + width / 2;
}

// A flex container also centers its absolutely positioned children. This keeps
// outgoing glyphs on the same subpixel origin during the stagger. Combining
// left:50% with translate:-50% rounds the two halves independently in WebKit.
const slotStyle = "display:flex;justify-content:center;flex:none;position:relative";

const rest = { y: 0, size: 1, opacity: 1, blur: 0 };
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => x * x * (3 - 2 * x);

function interrupt(face: Face) {
  const { motion, sample } = face;
  if (!motion || !sample)
    return { start: { ...rest, y: face.landing ?? 0 }, velocity: 0 };
  // WAAPI time follows playback, pauses and inspector scrubbing.
  const t = Math.max(0, elapsedTime(face));
  const start = sample(t);
  const velocity = t > 0 ? start.y - sample(Math.max(0, t - 1)).y : 0;
  motion.cancel();
  return { start, velocity };
}

function play(
  face: Face,
  sample: (t: number) => Pose,
  duration: number,
  delay: number,
  reduced: boolean,
  finish: () => void,
) {
  const count = reduced ? 1 : Math.ceil(duration * 0.12);
  const frames = Array.from({ length: count + 1 }, (_, i) => {
    const { y, size, opacity, blur } = sample((duration * i) / count);
    if (reduced) return { opacity };
    return {
      opacity,
      transform: `translateY(${y}cap) scale(${size})`,
      filter: `blur(${blur}cap)`,
    };
  });
  const motion = face.el.animate(frames, {
    duration,
    delay,
    fill: "both",
    easing: "linear",
  });
  face.motion = motion;
  face.sample = sample;
  motion.onfinish = () => {
    if (face.motion !== motion) return;
    finish();
    motion.cancel();
    face.motion = undefined;
    face.sample = undefined;
  };
}

export function createSoftRoll(
  host: HTMLElement,
  initial: SoftRollValue,
  formatter = new Intl.NumberFormat(),
  initialMotion?: MotionOptions,
) {
  const accessible = span(
    "position:absolute;clip-path:inset(50%);white-space:nowrap",
  );
  // Give static punctuation a stable backing when adjacent filters come and go.
  const row = span(
    "display:inline-flex;position:relative;white-space:pre;user-select:none;will-change:transform",
  );
  row.setAttribute("aria-hidden", "true");
  host.replaceChildren(accessible, row);
  const slots = new Map<number | string, Slot>();
  let previous = initial;
  let places = 0;
  let wasReduced = false;
  let lastChange = -Infinity;

  function update(value: SoftRollValue, options: MotionOptions = {}) {
    const o = { ...defaults, ...options };
    const sign =
      o.direction === "up" ||
      (o.direction !== "down" && increasing(value, previous))
        ? 1
        : -1;
    const lastValue = previous;
    previous = value;
    const parts = split(value, formatter);
    const text = parts.map((p) => p.text).join("");
    if (accessible.textContent === text) return;
    const rect = row.getBoundingClientRect();
    const animate =
      slots.size > 0 &&
      !document.hidden &&
      rect.bottom > 0 &&
      rect.top < innerHeight &&
      rect.right > 0 &&
      rect.left < innerWidth;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced && !wasReduced) {
      // A slowed exit can otherwise outlive the entire crossfade.
      for (const [key, slot] of slots) {
        cancel(slot);
        for (const face of slot.leaving) {
          face.motion?.cancel();
          face.el.remove();
        }
        slot.leaving.length = 0;
        if (slot.current) {
          slot.current.motion?.cancel();
          slot.current.motion = undefined;
          slot.current.sample = undefined;
        } else {
          slot.box.remove();
          slots.delete(key);
        }
      }
    }
    wasReduced = reduced;
    const crossing = Math.max(1, o.crossing);
    const now = performance.now();
    const scrubbing = now - lastChange < crossing * 0.28;
    lastChange = animate ? now : -Infinity;
    const focus = Math.max(1, o.focusDuration);
    const settle = Math.max(focus, (crossing * 500) / 170);
    const exit = Math.max(1, o.exitDuration);
    if (!animate) {
      slots.forEach(cancel);
      row.replaceChildren();
      slots.clear();
    }
    // Sample the visible centers before changing the layout.
    // Integer offsets lose most of the movement at small type sizes.
    function measure() {
      for (const slot of slots.values()) slot.x = centerX(slot.box);
    }
    measure();
    accessible.textContent = text;
    // A multi-step percentage sweep grows from the trailing edge. Normal
    // counters and single-step carries (99 ↔ 100) keep decimal alignment.
    const integers = parts.filter(
      ({ key }) => typeof key === "number" && key >= 0,
    );
    const count = integers.length;
    const alignLeft =
      animate &&
      count !== places &&
      Math.abs(Number(value) - Number(lastValue)) > 1 &&
      parts.some(
        ({ key }) =>
          key === "percentSign" ||
          (key === "unit" && formatter.resolvedOptions().unit === "percent"),
      ) &&
      !integers.some(
        ({ key, text }) => slots.get(key)?.current?.el.textContent === text,
      );
    if (alignLeft) {
      const length = Math.max(count, places);
      const old = Array.from({ length }, (_, i) => slots.get(i));
      for (let i = 0; i < length; i++) {
        const slot = old[(i + places - count + length) % length];
        if (slot) slots.set(i, slot);
        else slots.delete(i);
      }
    }
    // Leave space for the final trailing glyph until its stagger has elapsed.
    const spacingTime = !alignLeft
      ? crossing
      : count < places
        ? crossing + o.stagger
        : crossing * 0.65;
    places = count;
    const remaining = new Map(slots);
    let delay = 0;

    // A sweep can visit the same numeral again before its last exit finishes
    // (49 → 50 → 59). Only a direction reversal should bring that face back.
    function returningFace(slot: Slot, text?: string) {
      return slot.leaving.find(
        (face) => face.exitDirection !== sign && face.el.textContent === text,
      );
    }

    function replace(slot: Slot, key: number | string, next?: string) {
      const { current } = slot;
      // When a drag continues across a carry, start the disappearing column's
      // fade before its neighbors close the gap, even if it was staggered.
      if (scrubbing && next === undefined && !reduced) {
        cancel(slot);
        if (current) roll(slot, key, next, 0);
        else {
          for (const face of slot.leaving) {
            if (face.motion && elapsedTime(face) < 0)
              face.motion.currentTime = Number(face.motion.effect!.getTiming().delay);
          }
        }
        return;
      }
      if (current?.el.textContent === next) {
        cancel(slot);
        return;
      }
      // A second update during a width contraction must not cut short the
      // trailing digit that is still coming into focus.
      if (slot.pending.length && slot.pending.at(-1)?.text === undefined) {
        if (next === undefined && !reduced) return;
        cancel(slot);
      }
      let wait = reduced || typeof key !== "number" ? 0 : delay;
      // A new value can supersede a delayed digit just before it appears.
      // Preserve its start time, and let a passing glyph cross into view.
      if (
        !reduced &&
        !wait &&
        typeof key === "number" &&
        current?.motion &&
        next !== undefined &&
        !returningFace(slot, next)
      ) {
        const elapsed = elapsedTime(current);
        if (elapsed < 0) wait = -elapsed;
        else if (current.passing) wait = Math.max(0, crossing * 0.43 - elapsed);
      }
      if (typeof key === "number") delay += o.stagger;
      // A staggered replacement may never appear during a continuous drag.
      // Keep the previous face in motion until its successor is actually due.
      if (
        wait &&
        typeof key === "number" &&
        current?.motion &&
        (elapsedTime(current) < focus ||
          slot.leaving.length > 0 ||
          slot.pending.length > 0)
      ) {
        scheduleRoll(slot.pending, next, wait, (passing) => {
          measure();
          roll(slot, key, next, 0, passing);
          reflow(new Set([key]));
        });
        return;
      }
      cancel(slot);
      roll(slot, key, next, wait);
    }
    function roll(
      slot: Slot,
      key: number | string,
      next: string | undefined,
      wait: number,
      passing = false,
    ) {
      const { box, current, leaving } = slot;
      const elapsed = current ? elapsedTime(current) : Infinity;
      const rapid = !reduced && (elapsed < focus || leaving.length > 0);
      const returning = returningFace(slot, next);
      // Several pointer events can arrive before the new glyph becomes legible.
      // Keep its spring running instead of restarting at zero opacity every frame.
      if (
        rapid &&
        current &&
        next &&
        !wait &&
        elapsed >= 0 &&
        elapsed < (current.crossing ?? crossing) * 0.6 &&
        !returning
      ) {
        current.el.textContent = next;
        return;
      }
      const exitTime = rapid ? exit * 0.8 : exit;
      // Match the next crossing to the interval between visible rolls. Keep
      // enough overlap for the outgoing and incoming digits to share the center.
      const crossTime = passing ? crossing * 0.8 : crossing;
      const rollCrossing =
        rapid && !wait && !returning && elapsed > 0
          ? Math.min(crossTime, Math.max(crossing * 0.55, elapsed * 0.8))
          : crossTime;
      const focusTime = passing
        ? focus * 0.7
        : rapid
          ? Math.min(focus, crossing * 1.25, rollCrossing + crossing * 0.45)
          : focus;
      function retire() {
        if (!slot.current && !leaving.length) {
          box.remove();
          for (const [id, item] of slots) {
            if (item === slot) slots.delete(id);
          }
        }
      }
      if (returning) leaving.splice(leaving.indexOf(returning), 1);
      if (current) {
        const moving = elapsed < settle * 0.9;
        const { start, velocity } = interrupt(current);
        const slope = moving ? velocity * exitTime : -sign * o.exitTravel;
        current.exitDirection = sign;
        current.el.style.position = "absolute";
        current.el.style.top = "0";
        if (!start.opacity) current.el.remove();
        else {
          leaving.push(current);
          const remove = () => {
            current.el.remove();
            const i = leaving.indexOf(current);
            if (i >= 0) leaving.splice(i, 1);
            retire();
          };
          play(
            current,
            (t) => {
              const p = clamp(t / (reduced ? 110 : exitTime));
              const fade = reduced ? p : 1 - (1 - p) ** 1.65;
              // Cubic departure with the previous velocity and no rebound.
              const y =
                mix(start.y, -sign * o.exitTravel, smooth(p)) +
                slope * p * (1 - p) ** 2;
              return {
                y,
                size: mix(start.size, 0.5, p),
                opacity: start.opacity * (1 - fade),
                blur: mix(start.blur, o.blur, rapid ? fade : Math.sqrt(fade)),
              };
            },
            reduced ? 110 : exitTime,
            wait,
            reduced,
            remove,
          );
        }
      }
      while (leaving.length > 2) {
        const oldest = leaving.shift()!;
        oldest.motion?.cancel();
        oldest.el.remove();
      }
      slot.current = undefined;
      if (next === undefined) {
        retire();
        return;
      }
      const face = returning ?? { el: span("", next) };
      face.el.style.cssText = "display:block";
      box.append(face.el);
      slot.current = face;
      // Reserve the same resting position for initial, offscreen and rolled digits.
      // WAAPI overrides the inline transform until the spring reaches this endpoint.
      const landing = typeof key === "number" ? o.landing : 0;
      face.landing = landing;
      face.passing = passing;
      face.crossing = rollCrossing;
      if (landing) face.el.style.transform = `translateY(${landing}cap)`;
      // The first outgoing digit needs the same rasterization as subsequent rolls,
      // including while it waits for its stagger to start.
      if (!reduced && typeof key === "number") {
        face.el.style.willChange = "transform";
        face.el.style.filter = "blur(0px)";
      }
      if (!animate) return;
      const { start, velocity } = returning
        ? interrupt(face)
        : {
            start: {
              y: sign * o.travel,
              size: o.scale,
              opacity: 0,
              blur: o.blur,
            },
            velocity: 0,
          };
      // On a downward roll the lower landing opposes the return. Let the
      // spring target it directly so the two motions cannot stall each other.
      const target = start.y < 0 && landing > 0 ? landing : 0;
      const spring = positionSpring(
        start.y,
        velocity,
        rollCrossing,
        o.dampingRatio,
        target,
      );
      play(
        face,
        (t) => {
          const p = clamp(t / (reduced ? 110 : focusTime));
          const grow = 1 - (1 - p) ** 2;
          // Let the return travel the last fraction of a cap height without
          // changing the initial crossing or introducing another oscillation.
          const tail = smooth(clamp((settle - t) / (settle * 0.35)));
          const drop = smooth(clamp((t / settle - 0.48) / 0.36));
          return {
            y: target + (spring(t) - target) * tail + (landing - target) * drop,
            size: mix(start.size, 1, grow),
            opacity: mix(
              start.opacity,
              1,
              reduced ? p : mix(p, smooth(p), (2 * p - 1) ** 4),
            ),
            blur: start.blur * (1 - smooth(p)),
          };
        },
        reduced ? 110 : settle,
        wait,
        reduced,
        () => {},
      );
    }
    for (const { key } of parts) remaining.delete(key);
    for (const [key, slot] of remaining) {
      if (!alignLeft) replace(slot, key);
      slot.box.style.position = "absolute";
      slot.box.style.top = "0";
      slot.box.style.left = "0";
    }
    // Flex items do not participate in the Unicode bidi algorithm. Use the
    // browser's layout of the accessible string for visual order in RTL text.
    const rtl = getComputedStyle(host).direction === "rtl";
    const bidi = rtl || /[\u0590-\u08ff\u200f]/.test(text);
    const range = bidi ? document.createRange() : null;
    let offset = 0;
    const order = range
      ? parts.map(({ text }) => {
          range.setStart(accessible.firstChild!, offset);
          offset += text.length;
          range.setEnd(accessible.firstChild!, offset);
          return Math.round(
            range.getBoundingClientRect().left * (rtl ? -100 : 100),
          );
        })
      : null;
    // Leave the live nodes attached on ordinary same-format updates.
    // Retiring columns precede the active ones until their exit finishes.
    const first = row.children.length - parts.length;
    const reorder =
      first < 0 ||
      parts.some(({ key }, i) => slots.get(key)?.box !== row.children[first + i]);
    const changed = new Set<number>();
    for (const [index, { key, text }] of parts.entries()) {
      if (
        typeof key === "number" &&
        slots.get(key)?.current?.el.textContent !== text
      )
        changed.add(key);
      let slot = slots.get(key);
      if (!slot) {
        slot = {
          box: span(slotStyle),
          leaving: [],
          pending: [],
        };
        slots.set(key, slot);
      }
      if (slot.box.style.position === "absolute") slot.box.style.cssText = slotStyle;
      if (order || slot.box.style.order)
        slot.box.style.order = order ? String(order[index]) : "";
      if (reorder) row.append(slot.box);
      replace(slot, key, text);
    }
    if (alignLeft) for (const [key, slot] of remaining) replace(slot, key);
    reflow(changed);
    function reflow(changed: Set<number>) {
      const style = getComputedStyle(row);
      const proportional = !style.fontVariantNumeric.includes("tabular-nums");
      const em = parseFloat(style.fontSize);
      const width = row.getBoundingClientRect().width;
      const localScale = width ? parseFloat(style.width) / width : 1;
      for (const [key, slot] of slots) {
        if (slot.x === undefined) continue;
        const { box } = slot;
        // A slider can update every frame. Restarting the easing on every
        // tick leaves the digits crowded together long after a carry.
        const spacing = box.getAnimations();
        if (spacing.length) {
          if (
            !reduced &&
            box.style.position !== "absolute" &&
            Math.abs(slot.x - centerX(box)) * localScale < 0.01
          )
            continue;
          for (const animation of spacing) animation.cancel();
        }
        const dx = (slot.x - centerX(box)) * localScale;
        if (box.style.position === "absolute")
          box.style.left = parseFloat(box.style.left) + dx + "px";
        else if (reduced) continue;
        // With nearly equal advances the neighboring digit opens a little room
        // during overlap, then returns. Wider swaps already move it by reflow.
        else if (
          proportional &&
          typeof key === "number" &&
          !changed.has(key) &&
          changed.has(key - 1) &&
          Math.abs(dx) < em * 0.04
        ) {
          box.animate(
            [
              { transform: `translateX(${dx}px)`, easing: "ease-out" },
              {
                transform: "translateX(-0.04cap)",
                offset: 0.22,
                easing: "ease-in-out",
              },
              { transform: "translateX(0)" },
            ],
            { duration: crossing * 2 },
          );
        } else if (Math.abs(dx) > 0.01)
          box.animate(
            [
              { transform: `translateX(${dx}px)` },
              { transform: "translateX(0)" },
            ],
            {
              duration: spacingTime,
              easing: "cubic-bezier(.4,0,.6,1)",
            },
          );
      }
    }
  }

  update(initial, initialMotion);
  return {
    update,
    destroy() {
      slots.forEach(cancel);
      host.replaceChildren();
    },
  };
}

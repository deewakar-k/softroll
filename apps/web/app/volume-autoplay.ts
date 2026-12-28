import { spring } from "motion";

// Keep the demo near the middle of the track. After a manual adjustment
// outside that range, ease back in with the same small steps.
const stops = Array.from({ length: 99 }, (_, i) => i + 1).filter(
  (value) => value % 10 !== 0,
);

export function nextVolume(from: number) {
  const options = stops.filter((value) => {
    const distance = Math.abs(value - from);
    if (distance < 4 || distance > 8) return false;
    if (from < 45) return value > from;
    if (from > 84) return value < from;
    return value >= 45 && value <= 84;
  });
  return options[Math.floor(Math.random() * options.length)];
}

// Drive the same spring more slowly while there's still a long way to go.
// Near the target it runs at normal speed, preserving the soft landing.
export function volumeSweep(from: number, target: number) {
  const slide = spring({
    keyframes: [from, target],
    stiffness: 175,
    damping: 22,
    restDelta: 0.025,
    restSpeed: 0.5,
  });
  let elapsed = 0;
  let position = from;

  return (deltaMs: number) => {
    // A late frame should extend the trip, never skip ahead to catch up.
    const remaining = Math.abs(target - position);
    elapsed += Math.min(deltaMs, 1000 / 45) / (1 + remaining / 25);
    const { value, done } = slide.next(elapsed);
    position = Math.max(0, Math.min(100, value));
    // Only the thumb and its attached visuals overshoot.
    const level = Math.round(from < target ? Math.min(value, target) : Math.max(value, target));
    return { position, level, done };
  };
}

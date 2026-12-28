export const defaults = {
  // Distances are fractions of the font's cap height. Times are milliseconds.
  travel: 0.5,
  landing: 0.04,
  exitTravel: 0.56,
  scale: 0.56,
  blur: 0.14,
  crossing: 170,
  dampingRatio: 0.53,
  focusDuration: 250,
  exitDuration: 200,
  stagger: 115,
  playback: 1,
};

export type MotionOptions = Partial<typeof defaults> & {
  direction?: "auto" | "up" | "down";
};

// Displacement in cap heights, velocity in cap heights per millisecond.
// Solve the damped oscillator from the live position and velocity.
export function positionSpring(
  y: number,
  velocity: number,
  crossing: number,
  damping: number,
  landing = 0,
) {
  const ratio = Math.max(0.1, Math.min(0.99, damping));
  const rate = Math.acos(-ratio) / crossing;
  const frequency = rate / Math.sqrt(1 - ratio * ratio);
  const decay = frequency * ratio;
  const b = (velocity + decay * y) / rate;
  const position = (t: number) =>
    Math.exp(-decay * t) * (y * Math.cos(rate * t) + b * Math.sin(rate * t));

  // Once the spring reaches its first far turning point, critical damping
  // returns it to equilibrium without a second bounce. Velocity is zero there.
  const phase = Math.atan2(b, y) - Math.atan(decay / rate);
  const peak = (phase + (y < 0 ? 0 : Math.PI)) / rate;
  const turn = peak > 0 ? peak : peak + (2 * Math.PI) / rate;
  const amplitude = position(turn);
  return (t: number) => {
    if (t <= turn) return position(t);
    const u = (t - turn) * frequency;
    return landing + (amplitude - landing) * (1 + u) * Math.exp(-u);
  };
}

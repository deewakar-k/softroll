// A slot can have one imminent change and one newer target. Keeping the
// entire input history would leave the wheel running after a drag stops.
export type PendingRoll = {
  text: string | undefined;
  due: number;
  timer: ReturnType<typeof setTimeout>;
};

export function cancelPending(pending: PendingRoll[]) {
  for (const { timer } of pending) clearTimeout(timer);
  pending.length = 0;
}

export function scheduleRoll(
  pending: PendingRoll[],
  text: string | undefined,
  delay: number,
  start: (passing: boolean) => void,
) {
  if (pending.length && pending.at(-1)?.text === text) return;
  if (pending.length === 2) clearTimeout(pending.pop()!.timer);
  if (pending.length && pending[0].text === text) return;

  const due = performance.now() + delay;
  // A shorter stagger can put the newest target ahead of the old one.
  if (pending[0]?.due >= due) cancelPending(pending);
  const timer = setTimeout(() => {
    pending.shift();
    start(pending.length > 0);
  }, delay);
  pending.push({ timer, due, text });
}

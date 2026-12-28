"use client";

import { useEffect, useRef, useState } from "react";
import { SoftRoll } from "softroll";

const minute = 60_000;
const cycle = minute + 1000; // Hold 00:00 for one tick before restarting.

function timeLeft(deadline: number) {
  return minute - ((Date.now() - (deadline - minute)) % cycle);
}
const twoDigits = { minimumIntegerDigits: 2 };
const together = { stagger: 0 };
const control =
  "group grid size-11 cursor-pointer touch-manipulation place-items-center rounded-full";
const icon =
  "grid size-8 place-items-center rounded-full motion-safe:transition-transform motion-safe:duration-150 motion-safe:group-active:scale-[0.97]";

export function Countdown() {
  const [seconds, setSeconds] = useState(60);
  const [end, setEnd] = useState<number | null>(() => Date.now() + minute);
  const remaining = useRef(minute);
  const running = end !== null;

  useEffect(() => {
    if (end === null) return;
    // Recompute from the deadline so sleeping tabs catch up on the next tick.
    let timer: number;
    function tick(deadline: number) {
      const left = timeLeft(deadline);
      const next = Math.ceil(left / 1000);
      setSeconds(next);
      timer = window.setTimeout(() => tick(deadline), left - (next - 1) * 1000);
    }
    tick(end);
    return () => window.clearTimeout(timer);
  }, [end]);

  function toggle() {
    if (end === null) {
      setEnd(Date.now() + remaining.current);
    } else {
      remaining.current = timeLeft(end);
      setEnd(null);
    }
  }

  function reset() {
    setEnd(null);
    remaining.current = minute;
    setSeconds(60);
  }

  return (
    <div className="flex flex-col items-center gap-1 pt-1">
      <div
        role="timer"
        aria-label={`${seconds} seconds remaining`}
        className="flex items-baseline text-[min(20cqw,2rem)]/none font-medium tracking-tight tabular-nums"
      >
        <SoftRoll
          value={Math.floor(seconds / 60)}
          format={twoDigits}
          motion={together}
        />
        <span className="mx-0.5">:</span>
        <SoftRoll
          value={seconds % 60}
          format={twoDigits}
          motion={{ ...together, direction: seconds === 60 ? "up" : "down" }}
        />
      </div>
      <div className="flex gap-1">
        <button
          type="button"
          aria-label="Reset timer"
          className={control}
          onClick={reset}
        >
          <span
            className={`${icon} bg-neutral-200 text-neutral-700 group-hover:bg-black/10`}
          >
            <svg
              aria-hidden="true"
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M2.5 2.5v4h4M2.7 6.2a5.5 5.5 0 1 1 .5 4.4" />
            </svg>
          </span>
        </button>
        <button
          type="button"
          aria-label={running ? "Pause timer" : "Start timer"}
          className={control}
          onClick={toggle}
        >
          <span
            className={`${icon} bg-[#81adec] text-neutral-800 group-hover:brightness-95`}
          >
            <svg
              aria-hidden="true"
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="currentColor"
            >
              {running ? (
                <>
                  <rect x="3.5" y="2.5" width="3.4" height="11" rx="1" />
                  <rect x="9.1" y="2.5" width="3.4" height="11" rx="1" />
                </>
              ) : (
                <path d="M4 3.5Q4 1.6 5.7 2.6L13 7Q14.5 8 13 9L5.7 13.4Q4 14.4 4 12.5Z" />
              )}
            </svg>
          </span>
        </button>
      </div>
    </div>
  );
}

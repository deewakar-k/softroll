import { useState, type CSSProperties, type Ref } from "react";

// Letters that match by position hold still. The rest lift out and are replaced
// from below, one after another from left to right.
export function MorphLabel({ ref, text }: { ref: Ref<HTMLSpanElement>; text: string }) {
  const [shown, setShown] = useState({ text, previous: text, change: 0 });
  if (shown.text !== text) {
    setShown({ text, previous: shown.text, change: shown.change + 1 });
  }

  const { previous, change } = shown;
  const delay = (index: number) => ({ "--delay": `${index * 8}ms` }) as CSSProperties;

  return (
    <span aria-hidden="true" className="relative">
      <span ref={ref} className="inline-flex whitespace-pre text-ink/85">
        {[...text].map((letter, i) => {
          const same = letter === previous[i];
          return (
            <span
              key={same ? i : `${change}-${i}`}
              style={delay(i)}
              className={same ? undefined : "letter-in"}
            >
              {letter}
            </span>
          );
        })}
      </span>
      {previous !== text && (
        <span key={change} className="absolute top-0 left-0 inline-flex whitespace-pre text-ink/85">
          {[...previous].map((letter, i) => (
            <span
              key={i}
              style={delay(i)}
              className={letter === text[i] ? "opacity-0" : "letter-out"}
            >
              {letter}
            </span>
          ))}
        </span>
      )}
    </span>
  );
}

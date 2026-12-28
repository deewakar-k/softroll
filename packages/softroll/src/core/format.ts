export type SoftRollValue = number | bigint | string;

// Number comparison is sufficient unless two distinct decimal inputs round
// to the same float. Compare those at a common precision without rounding.
export function increasing(next: SoftRollValue, previous: SoftRollValue) {
  if (typeof next !== "string" && typeof previous !== "string")
    return next > previous;
  const a = Number(next);
  const b = Number(previous);
  if (a !== b) return a > b;
  const x = String(next).trim();
  const y = String(previous).trim();
  const plain = /^[+-]?(?:\d+\.?\d*|\.\d+)$/;
  if (!plain.test(x) || !plain.test(y)) return false;
  const [i, f = ""] = x.split(".");
  const [j, g = ""] = y.split(".");
  return (
    BigInt(i + f.padEnd(g.length, "0")) > BigInt(j + g.padEnd(f.length, "0"))
  );
}

// Integer places count from the right, fractions from the left.
export function split(value: SoftRollValue, formatter: Intl.NumberFormat) {
  // Intl accepts decimal strings directly. The ES2022 typings only list
  // numbers and bigints, so widen the signature without coercing the input.
  const parts = (
    formatter as Intl.NumberFormat & {
      formatToParts(value: SoftRollValue): Intl.NumberFormatPart[];
    }
  ).formatToParts(value);
  let place = parts.reduce(
    (n, part) => n + (part.type === "integer" ? [...part.value].length : 0),
    0,
  );
  let fraction = 0;
  return parts.flatMap<{ key: string | number; text: string }>(
    ({ type, value }, index) => {
      if (type === "integer" || type === "fraction") {
        return [...value].map((text) => ({
          key: type === "integer" ? --place : --fraction,
          text,
        }));
      }
      return [
        {
          key:
            type === "group"
              ? "group" + place
              : type === "literal"
                ? "literal" + index
                : type,
          text: value,
        },
      ];
    },
  );
}

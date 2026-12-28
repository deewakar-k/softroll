// Integer places count from the right, fractions from the left.
export function split(value: number, formatter: Intl.NumberFormat) {
  const parts = formatter.formatToParts(value);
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

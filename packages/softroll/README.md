# Softroll

Animated numbers for React. Only changed digits roll.
If a new value arrives mid-roll, the animation continues from the current position.

```sh
npm i softroll
```

## React

Pass a new `value` to animate. This example displays `72` as `72%`.

```tsx
import { SoftRoll } from "softroll";

export function Volume({ level }: { level: number }) {
  return (
    <SoftRoll
      value={level}
      format={{ style: "unit", unit: "percent", unitDisplay: "narrow" }}
    />
  );
}
```

The component supports React 18 and later. It renders a formatted `span` on the
server, forwards its ref and accepts standard span attributes. It inherits your
font. For equal-width digits, set `font-variant-numeric: tabular-nums`.

| Prop | Type | Default |
| --- | --- | --- |
| `value` | `number \| bigint \| string` | Required |
| `locale` | `string` | `"en-US"` |
| `format` | `Intl.NumberFormatOptions` | Decimal formatting |
| `motion` | `MotionOptions` | Built-in spring settings |

Use a bigint or a plain decimal string like `"9007199254740993.02"` to avoid
losing precision before formatting. Leave grouping and currency symbols to
`Intl.NumberFormat`.

## Vanilla JavaScript

The `softroll/core` entry works without React. Start with an empty
`<span id="price"></span>` and run this code after the element mounts.

```js
import { createSoftRoll } from "softroll/core";

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});
const price = createSoftRoll(document.getElementById("price"), 19.99, usd);

price.update(24.99, { stagger: 0 });
```

Call `price.destroy()` when removing the element. This cancels pending rolls
and clears the span.

## Motion and accessibility

By default, digits start 115 ms apart. Use `motion={{ stagger: 0 }}` in React
or pass `{ stagger: 0 }` to `update` to roll them together. Both entry points
export `defaults` and the TypeScript types `MotionOptions` and `SoftRollValue`.

Softroll respects reduced motion with a crossfade. Screen readers receive the
formatted value once, without the outgoing digits. For a counter that changes
on user input, add `aria-live="polite"` and `aria-atomic="true"` to the span.

## License

MIT

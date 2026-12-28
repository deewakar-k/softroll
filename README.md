# Softroll

Animated numbers for the web. This initial workspace connects the Next.js app
in `apps/web` to the TypeScript package in `packages/softroll`.

Use Node.js 24.11+ and pnpm 12.31.0.

```sh
pnpm install
pnpm dev
```

Open http://localhost:3000. Run `pnpm build` to build the library and site.

## React

```tsx
import { SoftRoll } from "@dazai/softroll";

export function Volume({ level }: { level: number }) {
  return (
    <SoftRoll
      value={level}
      format={{ style: "unit", unit: "percent", unitDisplay: "narrow" }}
    />
  );
}
```

Pass a new `value` to animate. The example displays `12` as `12%`. The component
renders a span, forwards its ref and accepts standard span attributes.
Use `locale` (default `en-US`) and `format` for number formatting, and
`motion={{ stagger: 0 }}` to roll changed digits together.

Both APIs accept numbers, bigints, and plain decimal strings. For values beyond
JavaScript’s safe integer range, pass a string like `"9007199254740993.02"`
or a bigint. Leave grouping separators and currency symbols to the formatter.

The vanilla entry point `@dazai/softroll/core` works without React.

## Tests

```sh
pnpm --filter @dazai/softroll test
pnpm --filter @dazai/softroll exec playwright install --only-shell chromium webkit firefox
pnpm --filter @dazai/softroll test:browser
```

## License

MIT

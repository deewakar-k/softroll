<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/softroll-dark.png">
    <img src=".github/assets/softroll-light.png" width="260" alt="Softroll">
  </picture>
</p>

## Install

```sh
npm i softroll
```

## React usage

```tsx
import { SoftRoll } from "softroll";

export function Counter({ count }: { count: number }) {
  return <SoftRoll value={count} />;
}
```

Only the digits that change roll. If a new value arrives mid-roll, the animation
continues from the current position.

[Documentation](packages/softroll/README.md) · [MIT license](LICENSE)

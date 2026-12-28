# Local development

Use Node.js 24.11+ and pnpm 12.31.0. From the repository root, run

```sh
pnpm install
pnpm --filter softroll build
pnpm --filter web dev:site
```

Open http://localhost:3001 for the homepage and docs. For the separate motion
playground, run `pnpm dev` and open http://localhost:3000.

## Tests

```sh
pnpm --filter softroll test
pnpm --filter softroll exec playwright install --only-shell chromium webkit firefox
pnpm --filter softroll test:browser
```

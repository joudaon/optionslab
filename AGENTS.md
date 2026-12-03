# AGENTS.md

## Project

OptionsLab is a static React 19 + Vite 6 + TypeScript SPA that simulates options strategies. There is **no backend, database, auth, cookies, storage, or runtime network access**. All market data is deterministic demo data generated in `src/lib/market.ts`.

Single package at the repo root; no monorepo, no test suite, no lint script. `npm run build` (`tsc --noEmit && vite build`) is the verification gate.

## Commands

This workspace may not have `node`/`npm` on the host. Use Docker, which is available:

```bash
# Build + type-check + bundle (the main verification step)
docker build -t optionslab .

# Serve the built image
docker run --rm -p 8080:80 optionslab

# Dev server (only if node/npm exist on the host)
npm ci && npm run dev

# Dependency audit
docker run --rm -v "$PWD":/app -w /app node:22-alpine npm audit --json

# Type-check only
docker run --rm -v "$PWD":/app -w /app node:22-alpine \
  sh -c "npm ci --no-audit --no-fund && npx tsc --noEmit"
```

TypeScript is strict with `noUnusedLocals` and `noUnusedParameters`; unused imports/vars fail the build.

## Architecture

- `src/App.tsx` — top-level state: symbol, expiration, legs, preset, view (`simulator`/`learn`), chart view/unit. `INITIAL_PRESET` is `bull-call-spread`.
- `src/lib/market.ts` — symbols, expirations, deterministic chain generation (`generateChain`), quote/strike helpers.
- `src/lib/blackScholes.ts` — pricing and greeks.
- `src/lib/strategy.ts` — the core engine: leg types, `PRESETS` (58), `BUILD_GROUPS`, payoff (`payoffAtDate`, `theoreticalAt`), metrics (`calculateMetrics`), calendar pricing.
- `src/components/` — `StrategyBuilder` (leg editor), `BuildMenu` (mega menu + hover detail), `StrategyPreview` (mini payoff SVG), `PayoffChart` (money/% chart), `PayoffTable`, `MetricsGrid`, `OptionChain`, `LearnPage`, `Icon`.
- `src/styles.css` — the only stylesheet (design tokens + all components). No CSS modules or Tailwind.

## Strategy engine rules

- Every preset needs `id`, `name`, `level`, `group`, `category`, `description`, `build`. `category` drives the Build-menu color and the Bullish/Bearish/Neutral/Volatility badge.
- `BUILD_GROUPS` must list every `(level, group)` pair used by `PRESETS`. A preset whose group is missing is silently filtered out of the Build menu. Verify with a count: `grep -c '^    id: ' src/lib/strategy.ts` should equal the menu item count (currently 58).
- Use `optionLeg(..., extraDays)` / `daysOffset` for calendars and diagonals, never absolute expiration days. `optionPremium` prices the longer-dated leg with Black-Scholes; `repriceLeg` and the leg editor preserve `daysOffset`.
- New payoff/percent behavior must reuse `payoffAtDate` / `theoreticalAt` / `calculateMetrics` so the chart, table, metrics, and previews stay consistent. Percent mode is relative to `metrics.capital` (labeled by `capitalLabel`).
- "Unlimited" profit/loss is detected from the far-upside slope in `calculateMetrics`; calendars have flat tails and should not be marked unlimited.

## UI conventions

- The Build menu is a full-width mega menu positioned with measured `left`/`width` (inline `menuBox` in `BuildMenu.tsx`) because it lives inside the sticky, backdrop-filtered topbar. `max-width` prevents mobile overflow; do not switch it to `position: fixed` without checking the containing block.
- Responsive breakpoints live at the end of `styles.css`: 1120px, 900px, 720px, 560px. The Build menu collapses from 4 columns to 2 to 1; the detail panel stacks and puts the chart first on mobile.
- SVG previews use viewBox scaling; keep IDs (`mini-fill`) unique or add `useId` if multiple previews can render at once.
- Icons are hand-written paths in `Icon.tsx`; add new names to the `IconName` union.

## Security / deployment

- `nginx.conf` sets security headers once at `server` level. Do **not** add `add_header` inside `location` blocks — it suppresses inheritance. Use `expires` for cache control instead (this was a past bug).
- CSP allows `style-src 'unsafe-inline'` because React uses inline `style` attributes. Adding external scripts, fonts, or images requires updating the CSP in `nginx.conf`.
- The runtime image ships only nginx + `dist/`; `npm ci` happens in the build stage. Keep `node_modules`, `dist`, and `.git` out of the build context (`.dockerignore`).
- Security scope, checks, and residual risks are documented in `SECURITY.md`; update it when changing headers or adding network/storage behavior.
- Inputs are clamped in `App.tsx` (`updateLeg`): quantity ≤ 10,000, premium ≤ 1,000,000.

## Notes

- `README.md` documents features and usage; keep it in sync with new components/controls.
- `Screenshot from 2026-12-03 20-56-37.png` is a user-provided UI reference, not an app asset.
- No test runner exists; verify changes by building the Docker image and, when relevant, exercising the built app with headless Chrome.

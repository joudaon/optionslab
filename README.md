# OptionsLab

An interactive options strategy simulator inspired by [OptionStrat](https://optionstrat.com/). It combines a simulated option chain, a strategy builder, an expiration payoff diagram and a risk dashboard in a single responsive web app.

![OptionsLab](https://img.shields.io/badge/data-simulated-2dd4bf) ![React](https://img.shields.io/badge/React-19-61dafb) ![Vite](https://img.shields.io/badge/Vite-6-646cff) ![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6) ![Docker](https://img.shields.io/badge/Docker-ready-2496ed)

## Features

- **Options 101 tutorial**: a dedicated view in the header explaining calls, puts, the four basic positions with a house-buying example, the Greeks, beta, implied volatility and FAQs.
- **Option chain** for AAPL, SPY, NVDA, TSLA, MSFT and AMZN across 6 expirations, with strikes, bid/ask, last, implied volatility, delta, volume and open interest.
- **Black-Scholes pricing** with an implied-volatility smile/skew, generating consistent premiums and greeks (`delta`, `gamma`, `theta`, `vega`, `rho`) for every contract.
- **Build menu with 58 strategies**: a prominent **Build** button opens a full-width library grouped by experience level (Novice, Intermediate, Advanced, Expert) and strategy family (basic, income, credit spreads, neutral, calendars, ratio spreads, synthetic, arbitrage and more). Hovering a strategy reveals a detailed panel with sentiment and risk badges (bullish/bearish, limited/unlimited profit and loss), a plain-language explanation, the leg breakdown, max profit/loss, and a live mini payoff chart with red loss and green profit zones before you apply it.
- **Strategy insights**: after selecting a preset, a row of plain-language "knowledge pills" explains what the position does, the market view it needs, profit and loss, risk, time and volatility, plus a beginner tip. The copy adapts automatically to the chosen strategy and its metrics.
- **Calendar and diagonal support**: longer-dated legs carry a `+30D` badge and are priced with Black-Scholes at the front expiration, so term-structure strategies behave correctly.
- **Custom strategies**: add, edit and remove option or stock legs; change side, strike, quantity and entry premium. Quantity and premium inputs are clamped to safe ranges.
- **Interactive payoff diagram**: expiration P/L, today's theoretical value, spot, break-even markers and a hover tooltip. Toggle between **dollars** and **percent of capital at risk**.
- **Payoff table view**: the same curve as a scrollable table with underlying price, move, expiration P/L and today's theoretical P/L — each shown in both dollars and percent.
- **Risk metrics**: max profit, max loss, break-even, probability of profit, net cash flow and risk/reward, each with a labeled icon.
- **Light and dark themes**: a sun/moon toggle in the header switches the whole interface, including charts, cards and the strategy library.
- **English and Spanish**: EN/ES buttons translate the simulator, option chain, risk labels, strategy library and the full Options 101 tutorial. Expiration dates localize too.
- **Responsive UI** designed for desktop and mobile, including a compact Build library on small screens.
- **No backend required**: everything runs in the browser with deterministic demo data.
- **Hardened static deployment**: strict Content-Security-Policy and companion security headers, `server_tokens off`, and a dependency-free nginx runtime. See [`SECURITY.md`](./SECURITY.md).

## Run with Docker

You only need Docker and Docker Compose installed. No Node.js or npm is required on the host.

> For a detailed Docker guide, see [`DOCKER.md`](./DOCKER.md).

```bash
# Build the image and start the container
docker compose up -d --build

# Check that it is running
docker compose ps

# Follow the logs
docker compose logs -f

# Stop and remove the container
docker compose down
```

Open **http://localhost:8080** in your browser.

The `Dockerfile` is a multi-stage build:

1. **Build stage** (`node:22-alpine`): installs dependencies with `npm ci` and runs `npm run build`.
2. **Runtime stage** (`nginx:1.27-alpine-slim`): receives only the compiled `dist/` files and serves them with nginx. The final image is around **12 MB** and contains no Node.js, npm or `node_modules`.

To build and run without Compose:

```bash
docker build -t optionslab .
docker run --rm -p 8080:80 optionslab
```

### Docker files

| File | Purpose |
| --- | --- |
| `Dockerfile` | Multi-stage build: compile with Node, serve with nginx. |
| `docker-compose.yml` | Builds the image and exposes the app on port `8080`. |
| `nginx.conf` | SPA fallback, gzip and cache headers. |
| `.dockerignore` | Keeps `node_modules`, `dist` and `.git` out of the build context. |

## How to use it

1. Pick an underlying from the top navigation.
2. Choose an expiration.
3. Open the **Build** menu in the header to browse the strategy library by level and family. Hover a strategy to see a mini payoff preview, then click to apply it.
4. Or build a custom position:
   - Click the `+` next to a call or put in the option chain to **buy** it.
   - Hold `Shift` and click `+` to **sell** it.
   - Edit side, instrument, strike, quantity or entry premium directly in the leg editor.
5. Use the **Chart / Table** switch to view the payoff as a diagram or as a table, and the **$ / %** switch to show P/L in dollars or as a percent of capital at risk.
6. Hover over the payoff chart to inspect the P/L at any underlying price.
7. Review max profit, max loss, break-evens, probability of profit and risk/reward in the **Risk Profile** panel, and read the **Strategy Insights** pills below the builder for a plain-language summary.
8. Use the **EN / ES** buttons to switch language and the **sun / moon** button to switch between light and dark themes.

Click **Learn options** in the header (or open `/#learn`) for the bilingual Options 101 tutorial.

## Tech stack

- [React 19](https://react.dev/)
- [Vite 6](https://vite.dev/)
- [TypeScript 5](https://www.typescriptlang.org/)
- Custom SVG chart (no charting library)
- Plain CSS with design tokens and responsive breakpoints
- Multi-stage Docker build with nginx as the runtime

## Project structure

```
.
├── Dockerfile
├── docker-compose.yml
├── nginx.conf
├── SECURITY.md
├── src/
│   ├── components/
│   │   ├── BuildMenu.tsx        # Grouped strategy library with hover previews
│   │   ├── StrategyPreview.tsx  # Mini payoff chart for the Build menu
│   │   ├── StrategyKnowledge.tsx # Plain-language insights for the active strategy
│   │   ├── MetricsGrid.tsx      # Risk dashboard with metric icons
│   │   ├── OptionChain.tsx      # Interactive option chain
│   │   ├── PayoffChart.tsx      # SVG payoff diagram (money / percent)
│   │   ├── PayoffTable.tsx      # Payoff table (money and percent)
│   │   └── StrategyBuilder.tsx  # Presets and leg editor
│   ├── lib/
│   │   ├── blackScholes.ts      # Pricing and greeks
│   │   ├── format.ts            # Number/currency/percent formatting
│   │   ├── i18n.tsx             # Language/theme context and EN/ES dictionary
│   │   ├── learnContent.ts      # Bilingual Options 101 content
│   │   ├── market.ts            # Symbols, expirations and simulated chains
│   │   ├── presetCopy.ts        # Spanish strategy names and labels
│   │   └── strategy.ts          # Legs, presets, payoff and metrics
│   ├── App.tsx
│   ├── main.tsx
│   └── styles.css
└── ...
```

## Simulated data notice

OptionsLab is an educational simulator. Prices, implied volatility, volume and open interest are generated locally with a Black-Scholes model and deterministic pseudo-random values. They are **not** live market data and nothing in the app is investment advice.

To connect a real data provider, replace `generateChain` in `src/lib/market.ts` with an adapter for your provider (Polygon, Tradier, Yahoo Finance, etc.) while keeping the `Chain`/`Quote` interfaces.

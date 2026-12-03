# OptionsLab

An interactive options strategy simulator inspired by [OptionStrat](https://optionstrat.com/). It combines a simulated option chain, a strategy builder, an expiration payoff diagram and a risk dashboard in a single responsive web app.

![OptionsLab](https://img.shields.io/badge/data-simulated-2dd4bf) ![React](https://img.shields.io/badge/React-19-61dafb) ![Vite](https://img.shields.io/badge/Vite-6-646cff) ![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6) ![Docker](https://img.shields.io/badge/Docker-ready-2496ed)

## Features

- **Options 101 tutorial**: a dedicated view in the header explaining calls, puts, the four basic positions with a house-buying example, the Greeks, beta, implied volatility and FAQs.
- **Option chain** for AAPL, SPY, NVDA, TSLA, MSFT and AMZN across 6 expirations, with strikes, bid/ask, last, implied volatility, delta, volume and open interest.
- **Black-Scholes pricing** with an implied-volatility smile/skew, generating consistent premiums and greeks (`delta`, `gamma`, `theta`, `vega`, `rho`) for every contract.
- **Strategy presets**: Bull Call Spread, Long Call, Long Put, Bear Put Spread, Covered Call, Collar, Iron Condor, Long Straddle, Short Strangle and Call Butterfly.
- **Custom strategies**: add, edit and remove option or stock legs; change side, strike, quantity and entry premium.
- **Interactive payoff diagram**: expiration P/L, today's theoretical value, spot, break-even markers and a hover tooltip.
- **Risk metrics**: max profit, max loss, break-even, probability of profit, net cash flow and risk/reward.
- **Responsive dark UI** designed for desktop and mobile.
- **No backend required**: everything runs in the browser with deterministic demo data.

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
3. Select a preset from the **Strategy Builder** dropdown, or build a custom position:
   - Click the `+` next to a call or put in the option chain to **buy** it.
   - Hold `Shift` and click `+` to **sell** it.
   - Edit side, instrument, strike, quantity or entry premium directly in the leg editor.
4. Hover over the payoff chart to inspect the P/L at any underlying price.
5. Review max profit, max loss, break-evens, probability of profit and risk/reward in the **Risk Profile** panel.

Click **Learn options** in the header (or open `/#learn`) for the Options 101 tutorial.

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
├── src/
│   ├── components/
│   │   ├── MetricsGrid.tsx      # Risk dashboard
│   │   ├── OptionChain.tsx      # Interactive option chain
│   │   ├── PayoffChart.tsx      # SVG payoff diagram
│   │   └── StrategyBuilder.tsx  # Presets and leg editor
│   ├── lib/
│   │   ├── blackScholes.ts      # Pricing and greeks
│   │   ├── format.ts            # Number/currency formatting
│   │   ├── market.ts            # Symbols, expirations and simulated chains
│   │   └── strategy.ts          # Legs, presets, payoff and metrics
│   ├── App.tsx
│   ├── main.tsx
│   └── styles.css
└── ...
```

## Simulated data notice

OptionsLab is an educational simulator. Prices, implied volatility, volume and open interest are generated locally with a Black-Scholes model and deterministic pseudo-random values. They are **not** live market data and nothing in the app is investment advice.

To connect a real data provider, replace `generateChain` in `src/lib/market.ts` with an adapter for your provider (Polygon, Tradier, Yahoo Finance, etc.) while keeping the `Chain`/`Quote` interfaces.

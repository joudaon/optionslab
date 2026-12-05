# OptionsLab

An interactive options strategy simulator inspired by [OptionStrat](https://optionstrat.com/). It combines a simulated option chain, a strategy builder, an expiration payoff diagram and a risk dashboard in a single responsive web app.

![OptionsLab](https://img.shields.io/badge/data-simulated-2dd4bf) ![React](https://img.shields.io/badge/React-19-61dafb) ![Vite](https://img.shields.io/badge/Vite-6-646cff) ![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6) ![Docker](https://img.shields.io/badge/Docker-ready-2496ed)

## Features

- **Options 101 tutorial**: available after sign-in; explains calls, puts, the four basic positions, the usual 100-share US equity-option multiplier, premium credits/debits, assignment, margin, the Greeks, implied volatility and FAQs. It includes a buyer/seller contract-flow illustration and an interactive payoff explorer with selectable positions and an underlying-price slider.
- **Option chain** for AAPL, SPY, NVDA, TSLA, MSFT and AMZN across 6 expirations, with strikes, bid/ask, last, implied volatility, delta, volume and open interest.
- **Guest strategy access**: visitors can try Buy Call, Sell Call, Buy Put and Sell Put. Sign in with Google to unlock the full strategy library.
- **Black-Scholes pricing** with an implied-volatility smile/skew, generating consistent premiums and greeks (`delta`, `gamma`, `theta`, `vega`, `rho`) for every contract.
- **Build menu with 58 strategies for signed-in users**: a prominent **Build** button opens a full-width library grouped by experience level (Novice, Intermediate, Advanced, Expert) and strategy family (basic, income, credit spreads, neutral, calendars, ratio spreads, synthetic, arbitrage and more). Hovering a strategy reveals a detailed panel with sentiment and risk badges (bullish/bearish, limited/unlimited profit and loss), a plain-language explanation, the leg breakdown, max profit/loss, and a live mini payoff chart with red loss and green profit zones before you apply it.
- **Strategy insights**: after selecting a preset, a row of plain-language "knowledge pills" explains what the position does, the market view it needs, profit and loss, risk, time and volatility, plus a beginner tip. The copy adapts automatically to the chosen strategy and its metrics.
- **Calendar and diagonal support**: longer-dated legs carry a `+30D` badge and are priced with Black-Scholes at the front expiration, so term-structure strategies behave correctly.
- **Custom strategies**: add, edit and remove option or stock legs; change side, strike, quantity and entry premium. Option premiums are quoted per share and total cash is scaled by 100 shares per standard contract; the UI labels premium paid or received. Quantity and premium inputs are clamped to safe ranges.
- **Interactive payoff diagram**: expiration P/L, today's theoretical value, spot, break-even markers and a hover tooltip. Toggle between **dollars** and **percent of capital at risk**.
- **Payoff table view**: a color heatmap of estimated P/L by underlying price and trading day, with strategy metrics, break-even and spot markers. Toggle between dollars and percent of capital at risk.
- **Risk metrics**: max profit, max loss, break-even, probability of profit, net cash flow and risk/reward, each with a labeled icon.
- **Light and dark themes**: choose a default theme in account Settings; it applies across charts, cards and the strategy library.
- **Google sign-in** with a server-managed session, account display and sign-out.
- **Saved account preferences**: choose English or Spanish and a light or dark theme in Settings; both preferences are loaded on your next login.
- **Login history**: each successful Google login is recorded with its timestamp in MySQL.
- **English and Spanish**: the simulator, option chain, risk labels, strategy library and the full Options 101 tutorial are translated. Expiration dates localize too.
- **Responsive UI** designed for desktop and mobile, including a compact Build library on small screens.
- **Hardened deployment**: nginx serves the frontend and proxies the API; MySQL stores accounts, login timestamps and preferences. See [`SECURITY.md`](./SECURITY.md).

## Run with Docker

You only need Docker and Docker Compose installed. No Node.js or npm is required on the host.

> For a detailed Docker guide, see [`DOCKER.md`](./DOCKER.md).

Before starting, copy `.env.example` to `.env`, set unique database passwords, and add your Google OAuth client ID and secret. The Google OAuth callback URL must be registered as `http://localhost:8080/api/auth/google/callback` for local use.

```bash
cp .env.example .env
# Edit .env and set MYSQL_ROOT_PASSWORD, DB_PASSWORD,
# GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.
#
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

Docker Compose starts three services:

1. **optionslab** builds the React app and serves its static files with nginx.
2. **api** runs the Node.js OAuth/API service; nginx proxies `/api/` requests to it.
3. **db** runs MySQL 8.4. A named Docker volume keeps account data across container restarts.

The first login requires Google OAuth credentials. Create an OAuth 2.0 Web application in Google Cloud Console and add the callback URL above to its authorized redirect URIs.

### Docker files

| File | Purpose |
| --- | --- |
| `Dockerfile` | Multi-stage build: compile with Node, serve with nginx. |
| `Dockerfile.api` | Node.js API image. |
| `docker-compose.yml` | Frontend, API and MySQL services; database port is bound to localhost for local tools. |
| `nginx.conf` | SPA fallback, API reverse proxy, gzip and cache headers. |
| `database/init.sql` | Creates the users, login-history and sessions tables. |
| `.dockerignore` | Keeps `node_modules`, `dist` and `.git` out of the build context. |
| `docker-delete.sh` | Interactively removes the OptionsLab containers, networks, volumes and project images. |

## How to use it

1. Pick an underlying from the market strip below the header.
2. Choose an expiration.
3. As a guest, choose one of the four basic strategies shown above the builder. Sign in with Google to browse and apply strategies from the full **Build** library.
4. Build a custom position:
   - Click the `+` next to a call or put in the option chain to **buy** it.
   - Hold `Shift` and click `+` to **sell** it.
   - Edit side, instrument, strike, quantity or entry premium directly in the leg editor.
5. Use the **Chart / Table** switch to view the payoff as a diagram or a date-by-price heatmap, and the money / percent switch to choose the displayed P/L units.
6. Hover over the payoff chart to inspect the P/L at any underlying price.
7. Review max profit, max loss, break-evens, probability of profit and risk/reward in the **Risk Profile** panel, and read the **Strategy Insights** pills below the builder for a plain-language summary.
8. Sign in with Google. Use **Settings** beside your account to choose the default language and theme; save to apply and store them for your next login.

After signing in, click **Learn options** in the header (or open `/#learn`) for the bilingual Options 101 tutorial.

## Tech stack

- [React 19](https://react.dev/)
- [Vite 6](https://vite.dev/)
- [TypeScript 5](https://www.typescriptlang.org/)
- [Express](https://expressjs.com/) API and [MySQL](https://www.mysql.com/) persistence
- Custom SVG chart (no charting library)
- Plain CSS with design tokens and responsive breakpoints
- Docker Compose with nginx, Node.js and MySQL services

## Project structure

```
.
├── Dockerfile
├── Dockerfile.api
├── docker-compose.yml
├── nginx.conf
├── SECURITY.md
├── database/
│   └── init.sql
├── server/
│   └── index.mjs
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
│   │   ├── account.ts           # Account and saved-preference API calls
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

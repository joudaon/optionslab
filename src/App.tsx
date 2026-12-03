import { useEffect, useMemo, useState } from "react";
import { Icon } from "./components/Icon";
import { LearnPage } from "./components/LearnPage";
import { MetricsGrid } from "./components/MetricsGrid";
import { OptionChain } from "./components/OptionChain";
import { PayoffChart } from "./components/PayoffChart";
import { StrategyBuilder } from "./components/StrategyBuilder";
import {
  formatMoney,
  formatSignedMoney,
  formatSignedPercent,
} from "./lib/format";
import {
  atmStrike,
  EXPIRATIONS,
  generateChain,
  SYMBOLS,
} from "./lib/market";
import {
  buildCustomLeg,
  buildPreset,
  calculateMetrics,
  repriceLeg,
  type Leg,
  type LegAction,
} from "./lib/strategy";

const INITIAL_SYMBOL = 0;
const INITIAL_DAYS = 30;
const INITIAL_PRESET = "bull-call-spread";
const initialChain = generateChain(SYMBOLS[INITIAL_SYMBOL], INITIAL_DAYS);

export default function App() {
  const [view, setView] = useState<"simulator" | "learn">(() =>
    typeof window !== "undefined" && window.location.hash === "#learn"
      ? "learn"
      : "simulator",
  );
  const [symbolIndex, setSymbolIndex] = useState(INITIAL_SYMBOL);
  const [days, setDays] = useState(INITIAL_DAYS);
  const [presetId, setPresetId] = useState(INITIAL_PRESET);
  const [legs, setLegs] = useState<Leg[]>(() =>
    buildPreset(INITIAL_PRESET, initialChain),
  );

  const info = SYMBOLS[symbolIndex];
  const chain = useMemo(() => generateChain(info, days), [info, days]);
  const metrics = useMemo(
    () => calculateMetrics(legs, chain.spot, days, info.baseIV),
    [legs, chain, days, info.baseIV],
  );

  useEffect(() => {
    const syncView = () => {
      setView(window.location.hash === "#learn" ? "learn" : "simulator");
    };
    window.addEventListener("hashchange", syncView);
    return () => window.removeEventListener("hashchange", syncView);
  }, []);

  function selectSymbol(index: number) {
    if (index === symbolIndex) return;
    const nextInfo = SYMBOLS[index];
    const nextChain = generateChain(nextInfo, days);
    setSymbolIndex(index);
    setLegs((current) =>
      presetId === "custom"
        ? current.map((leg) => repriceLeg(leg, nextChain))
        : buildPreset(presetId, nextChain),
    );
  }

  function selectExpiration(nextDays: number) {
    if (nextDays === days) return;
    const nextChain = generateChain(info, nextDays);
    setDays(nextDays);
    setLegs((current) =>
      presetId === "custom"
        ? current.map((leg) => repriceLeg(leg, nextChain))
        : buildPreset(presetId, nextChain),
    );
  }

  function selectPreset(id: string) {
    if (id === "custom") return;
    setPresetId(id);
    setLegs(buildPreset(id, chain));
  }

  function addLeg(
    type: "call" | "put" | "stock",
    action: LegAction,
    strike: number,
  ) {
    setPresetId("custom");
    setLegs((current) => [
      ...current,
      buildCustomLeg(chain, type, action, strike),
    ]);
  }

  function addAtm(type: "call" | "put") {
    addLeg(type, "buy", atmStrike(chain));
  }

  function updateLeg(id: string, patch: Partial<Leg>) {
    setPresetId("custom");
    setLegs((current) =>
      current.map((leg) => (leg.id === id ? { ...leg, ...patch } : leg)),
    );
  }

  function removeLeg(id: string) {
    setPresetId("custom");
    setLegs((current) => current.filter((leg) => leg.id !== id));
  }

  function resetStrategy() {
    setPresetId(INITIAL_PRESET);
    setLegs(buildPreset(INITIAL_PRESET, chain));
  }

  function openLearn() {
    setView("learn");
    window.location.hash = "learn";
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function openSimulator() {
    setView("simulator");
    window.history.replaceState(
      null,
      "",
      window.location.pathname + window.location.search,
    );
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  const positive = info.change >= 0;

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <svg
            className="brand-mark"
            viewBox="0 0 40 40"
            fill="none"
            aria-hidden="true"
          >
            <rect width="40" height="40" rx="11" fill="#0f766e" />
            <path
              d="M7 27 L15 27 L18 20 L23 14 L28 20 L33 13"
              stroke="#5eead4"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="15" cy="27" r="2.1" fill="#5eead4" />
            <circle cx="23" cy="14" r="2.1" fill="#5eead4" />
            <circle cx="33" cy="13" r="2.1" fill="#5eead4" />
          </svg>
          <div className="brand-text">
            <span className="brand-name">OptionsLab</span>
            <span className="brand-sub">Options strategy simulator</span>
          </div>
          <span className="beta-badge">BETA</span>
        </div>

        {view === "simulator" ? (
          <nav className="symbol-tabs" aria-label="Underlying symbols">
            {SYMBOLS.map((symbol, index) => (
              <button
                key={symbol.symbol}
                className={index === symbolIndex ? "active" : ""}
                onClick={() => selectSymbol(index)}
              >
                <span className="sym">{symbol.symbol}</span>
                <span
                  className={
                    symbol.change >= 0 ? "text-profit tiny" : "text-loss tiny"
                  }
                >
                  {formatSignedPercent(symbol.changePct)}
                </span>
              </button>
            ))}
          </nav>
        ) : (
          <div className="learn-header-label">
            <Icon name="book" size={15} />
            Options 101
          </div>
        )}

        <div className="topbar-actions">
          <button
            className={`learn-toggle ${view === "learn" ? "active" : ""}`}
            onClick={view === "learn" ? openSimulator : openLearn}
          >
            <Icon
              name={view === "learn" ? "arrow-left" : "book"}
              size={15}
            />
            {view === "learn" ? "Back to simulator" : "Learn options"}
          </button>
          {view === "simulator" && (
            <div className="sim-badge">
              <span className="pulse" />
              Simulated market
            </div>
          )}
        </div>
      </header>

      {view === "learn" ? (
        <LearnPage onStart={openSimulator} />
      ) : (
        <>
          <div className="ticker-bar">
        <div className="ticker-main">
          <div className="ticker-symbol">{info.symbol}</div>
          <div className="ticker-name">
            {info.name} <span>·</span> {info.exchange}
          </div>
        </div>

        <div className="ticker-price">
          <strong>{formatMoney(info.spot)}</strong>
          <span className={`change-pill ${positive ? "profit" : "loss"}`}>
            {formatSignedMoney(info.change)} ({formatSignedPercent(info.changePct)})
          </span>
        </div>

        <div className="expiry-picker">
          <span className="picker-label">Expiration</span>
          <div className="expiry-pills">
            {EXPIRATIONS.map((expiration) => (
              <button
                key={expiration.days}
                className={expiration.days === days ? "active" : ""}
                onClick={() => selectExpiration(expiration.days)}
              >
                <strong>{expiration.dteLabel}</strong>
                <span>{expiration.dateLabel}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <main className="content">
        <div className="top-grid">
          <StrategyBuilder
            chain={chain}
            legs={legs}
            presetId={presetId}
            onPresetChange={selectPreset}
            onLegChange={updateLeg}
            onRemoveLeg={removeLeg}
            onAddAtm={addAtm}
            onAddStock={() => addLeg("stock", "buy", 0)}
            onReset={resetStrategy}
          />
          <MetricsGrid metrics={metrics} />
        </div>

        <section className="panel chart-panel">
          <div className="panel-head">
            <div>
              <h2>Payoff Diagram</h2>
              <p className="panel-sub">
                Profit and loss at expiration vs. today&apos;s theoretical value
              </p>
            </div>
            <div className="chart-stats">
              <div>
                <span>Spot</span>
                <strong>{formatMoney(info.spot)}</strong>
              </div>
              <div>
                <span>DTE</span>
                <strong>{days}</strong>
              </div>
              <div>
                <span>Legs</span>
                <strong>{legs.length}</strong>
              </div>
            </div>
          </div>
          <PayoffChart
            legs={legs}
            spot={info.spot}
            days={days}
            metrics={metrics}
          />
        </section>

        <OptionChain chain={chain} onAddLeg={addLeg} />

        <footer className="footer">
          <span>
            OptionsLab is an educational simulator. Quotes, implied volatility
            and greeks are generated with a Black-Scholes model — they are not
            live market data.
          </span>
          <span>Not investment advice.</span>
        </footer>
      </main>
        </>
      )}
    </div>
  );
}

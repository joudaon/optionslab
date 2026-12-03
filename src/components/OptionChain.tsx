import { useMemo, useState } from "react";
import {
  formatDecimal,
  formatNumber,
  formatPercent,
} from "../lib/format";
import { nearestStrike, type Chain, type Quote } from "../lib/market";
import type { LegAction } from "../lib/strategy";

interface OptionChainProps {
  chain: Chain;
  onAddLeg: (
    type: "call" | "put",
    action: LegAction,
    strike: number,
  ) => void;
}

type StrikeFilter = "5" | "10" | "all";

function quoteFor(chain: Chain, type: "call" | "put", strike: number): Quote {
  const quote = chain.quotes.find(
    (item) => item.type === type && item.strike === strike,
  );
  if (quote) return quote;
  // Fallback: nearest strike for the requested side.
  let best = chain.quotes.find((item) => item.type === type) ?? chain.quotes[0];
  for (const item of chain.quotes) {
    if (item.type !== type) continue;
    if (Math.abs(item.strike - strike) < Math.abs(best.strike - strike)) {
      best = item;
    }
  }
  return best;
}

export function OptionChain({ chain, onAddLeg }: OptionChainProps) {
  const [filter, setFilter] = useState<StrikeFilter>("10");
  const atm = nearestStrike(chain, chain.spot);

  const rows = useMemo(() => {
    if (filter === "all") return chain.strikes;
    const pct = filter === "5" ? 0.05 : 0.1;
    return chain.strikes.filter(
      (strike) =>
        strike >= chain.spot * (1 - pct) && strike <= chain.spot * (1 + pct),
    );
  }, [chain, filter]);

  return (
    <section className="panel chain-panel">
      <div className="panel-head chain-head">
        <div>
          <h2>Option Chain</h2>
          <p className="panel-sub">
            {chain.symbol} · {chain.days} DTE · Simulated quotes
          </p>
        </div>
        <div className="chain-controls">
          <div className="segmented" role="group" aria-label="Strike range">
            <button
              className={filter === "5" ? "active" : ""}
              onClick={() => setFilter("5")}
            >
              ±5%
            </button>
            <button
              className={filter === "10" ? "active" : ""}
              onClick={() => setFilter("10")}
            >
              ±10%
            </button>
            <button
              className={filter === "all" ? "active" : ""}
              onClick={() => setFilter("all")}
            >
              All
            </button>
          </div>
          <span className="chain-hint">
            <kbd>+</kbd> buy · <kbd>Shift</kbd> + click to sell
          </span>
          <span className="chain-swipe">
            Swipe horizontally to see puts →
          </span>
        </div>
      </div>

      <div className="chain-scroll">
        <table className="chain-table">
          <thead>
            <tr className="chain-groups">
              <th colSpan={8} className="group-call">
                CALLS
              </th>
              <th className="group-strike">STRIKE</th>
              <th colSpan={8} className="group-put">
                PUTS
              </th>
            </tr>
            <tr>
              <th aria-label="Add call" />
              <th>Last</th>
              <th>Bid</th>
              <th>Ask</th>
              <th>IV</th>
              <th>Delta</th>
              <th>Vol</th>
              <th>OI</th>
              <th className="strike-head">Price</th>
              <th>OI</th>
              <th>Vol</th>
              <th>Delta</th>
              <th>IV</th>
              <th>Ask</th>
              <th>Bid</th>
              <th>Last</th>
              <th aria-label="Add put" />
            </tr>
          </thead>
          <tbody>
            {rows.map((strike) => {
              const call = quoteFor(chain, "call", strike);
              const put = quoteFor(chain, "put", strike);
              const isAtm = strike === atm;
              return (
                <tr key={strike} className={isAtm ? "atm-row" : ""}>
                  <td className="add-cell">
                    <button
                      className="add-btn call"
                      title="Buy call (Shift-click to sell)"
                      onClick={(event) =>
                        onAddLeg(
                          "call",
                          event.shiftKey ? "sell" : "buy",
                          strike,
                        )
                      }
                    >
                      +
                    </button>
                  </td>
                  <td className={call.inTheMoney ? "itm" : ""}>
                    {formatDecimal(call.last)}
                  </td>
                  <td className={`bid ${call.inTheMoney ? "itm" : ""}`}>
                    {formatDecimal(call.bid)}
                  </td>
                  <td className={`ask ${call.inTheMoney ? "itm" : ""}`}>
                    {formatDecimal(call.ask)}
                  </td>
                  <td className={call.inTheMoney ? "itm" : ""}>
                    {formatPercent(call.iv)}
                  </td>
                  <td
                    className={`${call.inTheMoney ? "itm" : ""} text-profit`}
                  >
                    {call.delta.toFixed(2)}
                  </td>
                  <td className={call.inTheMoney ? "itm muted-cell" : "muted-cell"}>
                    {formatNumber(call.volume)}
                  </td>
                  <td className={call.inTheMoney ? "itm muted-cell" : "muted-cell"}>
                    {formatNumber(call.openInterest)}
                  </td>

                  <td className={`strike-cell ${isAtm ? "atm" : ""}`}>
                    {strike % 1 === 0 ? strike.toFixed(0) : strike.toFixed(2)}
                    {isAtm && <span className="atm-tag">ATM</span>}
                  </td>

                  <td className={put.inTheMoney ? "itm muted-cell" : "muted-cell"}>
                    {formatNumber(put.openInterest)}
                  </td>
                  <td className={put.inTheMoney ? "itm muted-cell" : "muted-cell"}>
                    {formatNumber(put.volume)}
                  </td>
                  <td
                    className={`${put.inTheMoney ? "itm" : ""} text-loss`}
                  >
                    {put.delta.toFixed(2)}
                  </td>
                  <td className={put.inTheMoney ? "itm" : ""}>
                    {formatPercent(put.iv)}
                  </td>
                  <td className={`ask ${put.inTheMoney ? "itm" : ""}`}>
                    {formatDecimal(put.ask)}
                  </td>
                  <td className={`bid ${put.inTheMoney ? "itm" : ""}`}>
                    {formatDecimal(put.bid)}
                  </td>
                  <td className={put.inTheMoney ? "itm" : ""}>
                    {formatDecimal(put.last)}
                  </td>
                  <td className="add-cell">
                    <button
                      className="add-btn put"
                      title="Buy put (Shift-click to sell)"
                      onClick={(event) =>
                        onAddLeg(
                          "put",
                          event.shiftKey ? "sell" : "buy",
                          strike,
                        )
                      }
                    >
                      +
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="chain-footer">
        <span>
          ITM options are shaded. IV, greeks and premiums are generated with a
          Black-Scholes model for demo purposes.
        </span>
        <span>Spot {chain.spot.toFixed(2)}</span>
      </div>
    </section>
  );
}

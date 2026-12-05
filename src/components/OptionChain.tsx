import { useMemo, useState } from "react";
import {
  formatDecimal,
  formatNumber,
  formatPercent,
} from "../lib/format";
import { useSettings } from "../lib/i18n";
import { nearestStrike, type Chain, type Quote } from "../lib/market";
import type { LegAction } from "../lib/strategy";
import { Icon } from "./Icon";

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
  const { t } = useSettings();
  const [filter, setFilter] = useState<StrikeFilter>("10");
  const [selectedSide, setSelectedSide] = useState<LegAction>("buy");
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
          <h2>{t("chain.title")}</h2>
          <p className="panel-sub">
            {t("chain.sub", { symbol: chain.symbol, days: chain.days })}
          </p>
        </div>
        <div className="chain-controls">
          <div
            className="segmented"
            role="group"
            aria-label={t("chain.rangeAria")}
          >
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
              {t("chain.all")}
            </button>
          </div>
          <div
            className="segmented chain-action-toggle"
            role="group"
            aria-label={t("chain.actionAria")}
          >
            <button
              className={selectedSide === "buy" ? "active" : ""}
              onClick={() => setSelectedSide("buy")}
              aria-pressed={selectedSide === "buy"}
            >
              {t("chain.buySide")}
            </button>
            <button
              className={`chain-sell-choice ${selectedSide === "sell" ? "active" : ""}`}
              onClick={() => setSelectedSide("sell")}
              aria-pressed={selectedSide === "sell"}
            >
              <Icon name="coin" size={13} />
              <span>{t("chain.sellAndCollect")}</span>
            </button>
          </div>
          <span className="chain-hint">
            {t("chain.hint")}
          </span>
          <span className="chain-swipe">{t("chain.swipe")}</span>
        </div>
      </div>

      <div className="chain-scroll">
        <table className="chain-table">
          <thead>
            <tr className="chain-groups">
              <th colSpan={8} className="group-call">
                {t("chain.calls")}
              </th>
              <th className="group-strike">{t("chain.strike")}</th>
              <th colSpan={8} className="group-put">
                {t("chain.puts")}
              </th>
            </tr>
            <tr>
              <th aria-label={t("chain.addCall")} />
              <th>{t("chain.last")}</th>
              <th>{t("chain.bid")}</th>
              <th>{t("chain.ask")}</th>
              <th>{t("chain.iv")}</th>
              <th>{t("chain.delta")}</th>
              <th>{t("chain.vol")}</th>
              <th>{t("chain.oi")}</th>
              <th className="strike-head">{t("chain.price")}</th>
              <th>{t("chain.oi")}</th>
              <th>{t("chain.vol")}</th>
              <th>{t("chain.delta")}</th>
              <th>{t("chain.iv")}</th>
              <th>{t("chain.ask")}</th>
              <th>{t("chain.bid")}</th>
              <th>{t("chain.last")}</th>
              <th aria-label={t("chain.addPut")} />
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
                      className={`add-btn call ${selectedSide === "sell" ? "sell" : ""}`}
                      title={t(
                        selectedSide === "sell"
                          ? "chain.sellCallTitle"
                          : "chain.buyCallTitle",
                      )}
                      aria-label={t(
                        selectedSide === "sell"
                          ? "chain.sellCallTitle"
                          : "chain.buyCallTitle",
                      )}
                      onClick={(event) =>
                        onAddLeg(
                          "call",
                          event.shiftKey ? "sell" : selectedSide,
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
                    {isAtm && <span className="atm-tag">{t("chain.atm")}</span>}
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
                      className={`add-btn put ${selectedSide === "sell" ? "sell" : ""}`}
                      title={t(
                        selectedSide === "sell"
                          ? "chain.sellPutTitle"
                          : "chain.buyPutTitle",
                      )}
                      aria-label={t(
                        selectedSide === "sell"
                          ? "chain.sellPutTitle"
                          : "chain.buyPutTitle",
                      )}
                      onClick={(event) =>
                        onAddLeg(
                          "put",
                          event.shiftKey ? "sell" : selectedSide,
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
        <span>{t("chain.footer")}</span>
        <span>{t("chain.spot", { value: chain.spot.toFixed(2) })}</span>
      </div>
    </section>
  );
}

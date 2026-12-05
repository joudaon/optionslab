import { useMemo } from "react";
import {
  formatMoney,
  formatSignedMoney,
  formatSignedPercent,
  formatSignedPercentValue,
} from "../lib/format";
import { useSettings } from "../lib/i18n";
import {
  payoffAtDate,
  theoreticalAt,
  type Leg,
  type StrategyMetrics,
} from "../lib/strategy";

interface PayoffTableProps {
  legs: Leg[];
  spot: number;
  days: number;
  metrics: StrategyMetrics;
}

const ROW_COUNT = 21;

function tone(value: number): string {
  if (value > 0.005) return "text-profit";
  if (value < -0.005) return "text-loss";
  return "text-muted";
}

export function PayoffTable({ legs, spot, days, metrics }: PayoffTableProps) {
  const { t } = useSettings();
  const capital = metrics.capital > 0 ? metrics.capital : 1;
  const capitalLabel = t(`capital.${metrics.capitalLabel}`);

  const rows = useMemo(() => {
    const [low, high] = metrics.range;
    const prices = Array.from(
      { length: ROW_COUNT },
      (_, index) => low + ((high - low) * index) / (ROW_COUNT - 1),
    );

    // Make sure the current spot is visible even when it does not fall on a
    // sampled row.
    if (!prices.some((price) => Math.abs(price - spot) / spot < 0.004)) {
      prices.push(spot);
      prices.sort((a, b) => a - b);
    }

    return prices.map((price) => {
      const payoff = payoffAtDate(legs, price, days, days);
      const theoretical = theoreticalAt(legs, price, days);
      return {
        price,
        move: (price / spot - 1) * 100,
        payoff,
        theoretical,
        payoffPct: (payoff / capital) * 100,
        theoreticalPct: (theoretical / capital) * 100,
      };
    });
  }, [legs, spot, days, metrics.range, capital]);

  const closestSpot = useMemo(() => {
    let best = 0;
    let distance = Number.POSITIVE_INFINITY;
    rows.forEach((row, index) => {
      const next = Math.abs(row.price - spot);
      if (next < distance) {
        distance = next;
        best = index;
      }
    });
    return best;
  }, [rows, spot]);

  return (
    <div className="payoff-table-wrap">
      <div className="payoff-table-note">
        <span>{t("table.note")}</span>
        <span>
          {t("table.notePct", {
            capital: capitalLabel,
            value: formatMoney(metrics.capital),
          })}
        </span>
      </div>

      <div className="payoff-table-scroll">
        <table className="payoff-table">
          <thead>
            <tr>
              <th rowSpan={2} scope="col">
                {t("table.underlying")}
              </th>
              <th rowSpan={2} scope="col">
                {t("table.move")}
              </th>
              <th colSpan={2} scope="colgroup">
                {t("table.atExpiration")}
              </th>
              <th colSpan={2} scope="colgroup">
                {t("table.today")}
              </th>
            </tr>
            <tr>
              <th scope="col">{t("table.plDollar")}</th>
              <th scope="col">{t("table.plPercent")}</th>
              <th scope="col">{t("table.valueDollar")}</th>
              <th scope="col">{t("table.valuePercent")}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr
                key={`${row.price}-${index}`}
                className={index === closestSpot ? "spot-row" : ""}
              >
                <td className="price-cell">
                  {formatMoney(row.price)}
                  {index === closestSpot && (
                    <span className="spot-tag">{t("table.spot")}</span>
                  )}
                </td>
                <td className={tone(row.move)}>
                  {formatSignedPercent(row.move)}
                </td>
                <td className={tone(row.payoff)}>
                  {formatSignedMoney(row.payoff)}
                </td>
                <td className={tone(row.payoffPct)}>
                  {formatSignedPercentValue(row.payoffPct, 1)}
                </td>
                <td className={tone(row.theoretical)}>
                  {formatSignedMoney(row.theoretical)}
                </td>
                <td className={tone(row.theoreticalPct)}>
                  {formatSignedPercentValue(row.theoreticalPct, 1)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

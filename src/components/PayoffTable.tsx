import { useMemo } from "react";
import {
  formatMoney,
  formatNumber,
  formatPercent,
  formatPercentValue,
  formatSignedPercentValue,
} from "../lib/format";
import { useSettings } from "../lib/i18n";
import { getTradingDates } from "../lib/market";
import {
  payoffAtDate,
  type Leg,
  type StrategyMetrics,
} from "../lib/strategy";
import { Icon, type IconName } from "./Icon";
import type { PayoffUnit } from "./PayoffChart";

interface PayoffTableProps {
  legs: Leg[];
  spot: number;
  days: number;
  metrics: StrategyMetrics;
  unit: PayoffUnit;
}

const ROW_COUNT = 21;

interface ScenarioRow {
  price: number;
  move: number;
  values: number[];
  isSpot: boolean;
  isBreakEven: boolean;
}

interface MonthGroup {
  key: string;
  label: string;
  count: number;
}

interface SummaryMetric {
  label: string;
  value: string;
  tone: string;
  icon: IconName;
}

function cellTone(value: number): string {
  if (value > 0.005) return "profit";
  if (value < -0.005) return "loss";
  return "flat";
}

export function PayoffTable({
  legs,
  spot,
  days,
  metrics,
  unit,
}: PayoffTableProps) {
  const { t, language } = useSettings();
  const locale = language === "es" ? "es-ES" : "en-US";
  const capital = metrics.capital > 0 ? metrics.capital : 1;
  const capitalLabel = t(`capital.${metrics.capitalLabel}`);
  const columns = useMemo(() => getTradingDates(days), [days]);
  const dateFormatters = useMemo(
    () => ({
      month: new Intl.DateTimeFormat(locale, { month: "short" }),
      weekday: new Intl.DateTimeFormat(locale, { weekday: "short" }),
      day: new Intl.DateTimeFormat(locale, { day: "numeric" }),
      full: new Intl.DateTimeFormat(locale, {
        dateStyle: "full",
      }),
    }),
    [locale],
  );

  const monthGroups = useMemo<MonthGroup[]>(() => {
    const groups: MonthGroup[] = [];
    columns.forEach(({ date }) => {
      const key = `${date.getFullYear()}-${date.getMonth()}`;
      const previous = groups[groups.length - 1];
      if (previous?.key === key) {
        previous.count += 1;
      } else {
        groups.push({
          key,
          label: dateFormatters.month.format(date),
          count: 1,
        });
      }
    });
    return groups;
  }, [columns, dateFormatters]);

  const rows = useMemo<ScenarioRow[]>(() => {
    const [low, high] = metrics.range;
    const prices = new Set(
      Array.from(
        { length: ROW_COUNT },
        (_, index) => low + ((high - low) * index) / (ROW_COUNT - 1),
      ),
    );
    prices.add(spot);
    metrics.breakEvens.forEach((breakEven) => {
      if (breakEven >= low && breakEven <= high) prices.add(breakEven);
    });

    return [...prices]
      .sort((left, right) => left - right)
      .map((price) => ({
        price,
        move: (price / spot - 1) * 100,
        values: columns.map(({ elapsedDays }) =>
          payoffAtDate(legs, price, days, elapsedDays),
        ),
        isSpot: Math.abs(price - spot) < 0.0001,
        isBreakEven: metrics.breakEvens.some(
          (breakEven) => Math.abs(price - breakEven) < 0.0001,
        ),
      }));
  }, [legs, spot, days, metrics.range, metrics.breakEvens, columns]);

  const displayValue = (value: number) =>
    unit === "percent" ? (value / capital) * 100 : value;

  const scale = useMemo(
    () =>
      Math.max(
        0,
        ...rows.flatMap((row) =>
          row.values.map((value) => Math.abs(displayValue(value))),
        ),
      ),
    [rows, unit, capital],
  );

  function formatCellValue(rawValue: number): string {
    const value = Math.abs(rawValue) < 0.005 ? 0 : rawValue;
    const shown = displayValue(value);
    return unit === "percent"
      ? formatPercentValue(shown, 0)
      : formatNumber(Math.round(shown));
  }

  function cellBackground(value: number): string {
    const shown = displayValue(value);
    if (Math.abs(shown) < 0.005) return "var(--surface-3)";
    const intensity = scale > 0 ? Math.abs(shown) / scale : 0;
    const opacity = 0.12 + intensity * 0.62;
    return shown > 0
      ? `rgba(0, 168, 64, ${opacity})`
      : `rgba(218, 0, 48, ${opacity})`;
  }

  const summary: SummaryMetric[] = [
    {
      label: t(metrics.netCash >= 0 ? "table.netCredit" : "table.netDebit"),
      value: formatMoney(Math.abs(metrics.netCash)),
      tone: metrics.netCash >= 0 ? "profit" : "loss",
      icon: "coin",
    },
    {
      label: t("table.estimatedCapital"),
      value: formatMoney(metrics.capital),
      tone: "capital",
      icon: "shield",
    },
    {
      label: t("common.maxLoss"),
      value:
        metrics.maxLoss === null
          ? t("common.unlimited")
          : formatMoney(metrics.maxLoss),
      tone: "loss",
      icon: "trend-down",
    },
    {
      label: t("common.maxProfit"),
      value:
        metrics.maxProfit === null
          ? t("common.unlimited")
          : formatMoney(metrics.maxProfit),
      tone: "profit",
      icon: "trend-up",
    },
    {
      label: t("table.chanceProfit"),
      value: formatPercent(metrics.pop, 0),
      tone: "accent",
      icon: "target",
    },
    {
      label: t("common.breakEven"),
      value:
        metrics.breakEvens.length > 0
          ? metrics.breakEvens.map(formatMoney).join(" · ")
          : "—",
      tone: "breakeven",
      icon: "arrow-right",
    },
  ];

  return (
    <div className="payoff-table-wrap">
      <div className="payoff-table-summary">
        {summary.map((item) => (
          <div
            className={`payoff-table-summary-item ${item.tone}`}
            key={item.label}
          >
            <div className="payoff-table-summary-label">
              <Icon name={item.icon} size={14} />
              <span>{item.label}</span>
            </div>
            <strong>{item.value}</strong>
          </div>
        ))}
      </div>
      <div className="payoff-table-toolbar">
        <div className="payoff-table-note">
          <span>{t("table.note")}</span>
          {unit === "percent" && (
            <span>
              {t("table.notePct", {
                capital: capitalLabel,
                value: formatMoney(metrics.capital),
              })}
            </span>
          )}
        </div>
        <div className="payoff-table-legend" aria-label={t("app.payoffView")}>
          <span>
            <i className="legend-swatch loss" />
            {t("common.loss")}
          </span>
          <span>
            <i className="legend-swatch flat" />
            {t("common.flat")}
          </span>
          <span>
            <i className="legend-swatch profit" />
            {t("common.profit")}
          </span>
        </div>
      </div>

      <div className="payoff-table-scroll">
        <table className="payoff-table" aria-label={t("table.matrixAria")}>
          <thead>
            <tr className="payoff-month-row">
              <th
                scope="col"
                rowSpan={2}
                className="payoff-price-heading"
              >
                {t("table.price")}
              </th>
              {monthGroups.map((month) => (
                <th
                  key={month.key}
                  scope="colgroup"
                  colSpan={month.count}
                  className="payoff-month-heading"
                >
                  {month.label}
                </th>
              ))}
            </tr>
            <tr className="payoff-date-row">
              {columns.map(({ date, elapsedDays }) => (
                <th
                  key={elapsedDays}
                  scope="col"
                  className="payoff-date-heading"
                  title={dateFormatters.full.format(date)}
                >
                  <span>{dateFormatters.day.format(date)}</span>
                  <small>{dateFormatters.weekday.format(date)}</small>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.price}
                className={[
                  row.isSpot ? "spot-row" : "",
                  row.isBreakEven ? "breakeven-row" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <th scope="row" className="payoff-price-cell">
                  <span className="payoff-price-values">
                    <strong>{formatMoney(row.price)}</strong>
                    <small>{formatSignedPercentValue(row.move, 1)}</small>
                  </span>
                  {row.isSpot && (
                    <span className="table-tag spot">{t("table.spot")}</span>
                  )}
                  {row.isBreakEven && (
                    <span className="table-tag breakeven">
                      {t("common.breakEven")}
                    </span>
                  )}
                </th>
                {row.values.map((value, index) => (
                  <td
                    key={columns[index].elapsedDays}
                    className={`payoff-value-cell ${cellTone(value)}`}
                    style={{ backgroundColor: cellBackground(value) }}
                    title={`${dateFormatters.full.format(columns[index].date)} · ${formatMoney(value)}`}
                  >
                    {formatCellValue(value)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

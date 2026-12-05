import {
  useEffect,
  useMemo,
  useState,
  type MouseEvent as ReactMouseEvent,
} from "react";
import {
  formatAxisMoney,
  formatAxisPercent,
  formatMoney,
  formatPercentValue,
  formatSignedMoney,
  formatSignedPercentValue,
} from "../lib/format";
import { useSettings } from "../lib/i18n";
import type { Leg, StrategyMetrics } from "../lib/strategy";
import { payoffAtDate, theoreticalAt } from "../lib/strategy";
import { Icon } from "./Icon";

export type PayoffUnit = "money" | "percent";

interface PayoffChartProps {
  legs: Leg[];
  spot: number;
  days: number;
  metrics: StrategyMetrics;
  unit: PayoffUnit;
}

interface CurvePoint {
  price: number;
  payoff: number;
  theoretical: number;
}

function niceStep(range: number, count: number): number {
  const rough = range / count;
  const power = 10 ** Math.floor(Math.log10(rough));
  const normalized = rough / power;
  const step =
    normalized < 1.5 ? 1 : normalized < 3 ? 2 : normalized < 7 ? 5 : 10;
  return step * power;
}

export function PayoffChart({
  legs,
  spot,
  days,
  metrics,
  unit,
}: PayoffChartProps) {
  const { t } = useSettings();
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [narrow, setNarrow] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(max-width: 640px)").matches,
  );
  const [low, high] = metrics.range;
  const isPercent = unit === "percent";
  const capital = metrics.capital > 0 ? metrics.capital : 1;
  const capitalLabel = t(`capital.${metrics.capitalLabel}`);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 640px)");
    const handler = (event: MediaQueryListEvent) => setNarrow(event.matches);
    query.addEventListener("change", handler);
    return () => query.removeEventListener("change", handler);
  }, []);

  const W = narrow ? 400 : 900;
  const H = narrow ? 300 : 360;
  const PAD = narrow
    ? { top: 20, right: 12, bottom: 32, left: 48 }
    : { top: 24, right: 20, bottom: 38, left: 72 };

  const curve = useMemo<CurvePoint[]>(() => {
    const samples = 240;
    const points: CurvePoint[] = [];
    for (let i = 0; i <= samples; i += 1) {
      const price = low + ((high - low) * i) / samples;
      points.push({
        price,
        payoff: payoffAtDate(legs, price, days, days),
        theoretical: theoreticalAt(legs, price, days),
      });
    }
    return points;
  }, [legs, low, high, days]);

  const { yMin, yMax } = useMemo(() => {
    const values = curve.flatMap((point) => [point.payoff, point.theoretical]);
    let min = Math.min(0, ...values);
    let max = Math.max(0, ...values);
    if (min === max) max = min + 1;
    const padding = (max - min) * 0.12;
    min -= padding;
    max += padding;
    return { yMin: min, yMax: max };
  }, [curve]);

  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;

  const xScale = (price: number) =>
    PAD.left + ((price - low) / (high - low)) * plotW;
  const yScale = (value: number) =>
    PAD.top + ((yMax - value) / (yMax - yMin)) * plotH;
  const zeroY = yScale(0);
  const zeroOffset = (zeroY - PAD.top) / plotH;
  const gradientBlend = Math.min(0.12, zeroOffset, 1 - zeroOffset);

  const linePath = (key: "payoff" | "theoretical") =>
    curve
      .map(
        (point, index) =>
          `${index === 0 ? "M" : "L"} ${xScale(point.price)} ${yScale(point[key])}`,
      )
      .join(" ");

  const areaPath = `${linePath("payoff")} L ${xScale(high)} ${zeroY} L ${xScale(low)} ${zeroY} Z`;

  const yStep = niceStep(yMax - yMin, narrow ? 4 : 5);
  const yTicks: number[] = [];
  for (
    let tick = Math.ceil(yMin / yStep) * yStep;
    tick <= yMax;
    tick += yStep
  ) {
    yTicks.push(tick);
  }

  const xTicks = Array.from({ length: narrow ? 4 : 7 }, (_, index) =>
    low + ((high - low) * index) / (narrow ? 3 : 6),
  );

  const hover = hoverIndex !== null ? curve[hoverIndex] : null;
  const hoverXPct = hover ? (xScale(hover.price) / W) * 100 : 0;

  const displayValue = (value: number) =>
    isPercent ? (value / capital) * 100 : value;

  const formatValue = (value: number, signed = false) => {
    if (isPercent) {
      const percent = displayValue(value);
      return signed
        ? formatSignedPercentValue(percent, 1)
        : formatPercentValue(percent, 1);
    }
    return signed ? formatSignedMoney(value) : formatMoney(value);
  };

  const formatAxisValue = (value: number) =>
    isPercent
      ? formatAxisPercent(displayValue(value))
      : formatAxisMoney(value);

  const formatAlternate = (value: number) =>
    isPercent
      ? formatSignedMoney(value)
      : formatSignedPercentValue(displayValue(value), 1);

  function handleMove(event: ReactMouseEvent<SVGSVGElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const svgX = ((event.clientX - rect.left) / rect.width) * W;
    if (svgX < PAD.left || svgX > W - PAD.right) {
      setHoverIndex(null);
      return;
    }
    const price = low + ((svgX - PAD.left) / plotW) * (high - low);
    const index = Math.round(
      ((price - low) / (high - low)) * (curve.length - 1),
    );
    setHoverIndex(Math.min(curve.length - 1, Math.max(0, index)));
  }

  const maxProfitLabel =
    metrics.maxProfit === null
      ? t("common.unlimited")
      : formatValue(metrics.maxProfit);
  const maxLossLabel =
    metrics.maxLoss === null
      ? t("common.unlimited")
      : formatValue(-metrics.maxLoss, true);

  return (
    <div className="chart-wrap">
      <div className="chart-extremes">
        <span className="extreme-pill profit">
          <Icon name="target" size={13} />
          <em>{t("common.maxProfit")}</em>
          <strong>{maxProfitLabel}</strong>
        </span>
        <span className="extreme-pill loss">
          <Icon name="shield" size={13} />
          <em>{t("common.maxLoss")}</em>
          <strong>{maxLossLabel}</strong>
        </span>
        {metrics.breakEvens.map((breakEven, index) => (
          <span className="extreme-pill breakeven" key={`${breakEven}-${index}`}>
            <Icon name="scale" size={13} />
            <em>{t("common.breakEven")}</em>
            <strong>{formatMoney(breakEven)}</strong>
          </span>
        ))}
      </div>

      <div className="chart-legend">
        <span>
          <i className="legend-swatch profit" />{" "}
          {isPercent
            ? t("chart.legendPayoffPct", { capital: capitalLabel })
            : t("chart.legendPayoff")}
        </span>
        <span>
          <i className="legend-swatch theoretical" />{" "}
          {t("chart.legendTheoretical")}
        </span>
        <span>
          <i className="legend-swatch spot" /> {t("chart.legendSpot")}
        </span>
      </div>
      <div className="chart-canvas">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="chart-svg"
          style={{ aspectRatio: `${W} / ${H}` }}
          onMouseMove={handleMove}
          onMouseLeave={() => setHoverIndex(null)}
          role="img"
          aria-label={t("chart.aria", {
            unit: isPercent
              ? t("chart.percentCapital")
              : t("chart.dollars"),
          })}
        >
          <defs>
            <clipPath id="profit-clip">
              <rect x={0} y={0} width={W} height={Math.max(0, zeroY)} />
            </clipPath>
            <clipPath id="loss-clip">
              <rect
                x={0}
                y={zeroY}
                width={W}
                height={Math.max(0, H - zeroY)}
              />
            </clipPath>
            <linearGradient id="profit-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22c55e" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#22c55e" stopOpacity="0.08" />
            </linearGradient>
            <linearGradient id="loss-fill" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#ef4444" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#ef4444" stopOpacity="0.07" />
            </linearGradient>
            <linearGradient
              id="payoff-line-gradient"
              gradientUnits="userSpaceOnUse"
              x1="0"
              x2="0"
              y1={PAD.top}
              y2={H - PAD.bottom}
            >
              <stop offset="0%" stopColor="#4ade80" />
              <stop
                offset={`${(zeroOffset - gradientBlend) * 100}%`}
                stopColor="#4ade80"
              />
              <stop offset={`${zeroOffset * 100}%`} stopColor="#fbbf24" />
              <stop
                offset={`${(zeroOffset + gradientBlend) * 100}%`}
                stopColor="#ef4444"
              />
              <stop offset="100%" stopColor="#ef4444" />
            </linearGradient>
          </defs>

          {yTicks.map((tick) => (
            <g key={`y-${tick}`}>
              <line
                x1={PAD.left}
                x2={W - PAD.right}
                y1={yScale(tick)}
                y2={yScale(tick)}
                className={tick === 0 ? "grid-line zero" : "grid-line"}
              />
              <text
                x={PAD.left - 12}
                y={yScale(tick) + 4}
                textAnchor="end"
                className="axis-label"
              >
                {formatAxisValue(tick)}
              </text>
            </g>
          ))}

          {xTicks.map((price, index) => (
            <text
              key={`x-${index}`}
              x={xScale(price)}
              y={H - 14}
              textAnchor={
                narrow
                  ? index === 0
                    ? "start"
                    : index === xTicks.length - 1
                      ? "end"
                      : "middle"
                  : "middle"
              }
              className="axis-label"
            >
              {formatAxisMoney(price)}
            </text>
          ))}

          <path d={areaPath} fill="url(#profit-fill)" clipPath="url(#profit-clip)" />
          <path d={areaPath} fill="url(#loss-fill)" clipPath="url(#loss-clip)" />

          <line
            x1={xScale(spot)}
            x2={xScale(spot)}
            y1={PAD.top}
            y2={H - PAD.bottom}
            className="spot-line"
          />
          <text
            x={xScale(spot)}
            y={PAD.top - 8}
            textAnchor="middle"
            className="spot-label"
          >
            {t("chart.spotLabel", { value: formatMoney(spot) })}
          </text>

          {metrics.breakEvens.map((breakEven) => (
            <g key={`be-${breakEven}`}>
              <line
                x1={xScale(breakEven)}
                x2={xScale(breakEven)}
                y1={zeroY}
                y2={H - PAD.bottom}
                className="breakeven-line"
              />
              <circle
                cx={xScale(breakEven)}
                cy={zeroY}
                r={4}
                className="breakeven-dot"
              >
                <title>
                  {t("chart.breakevenTitle", {
                    value: formatMoney(breakEven),
                  })}
                </title>
              </circle>
            </g>
          ))}

          <path d={linePath("theoretical")} className="theoretical-line" />
          <path
            d={linePath("payoff")}
            className="payoff-line"
            stroke="url(#payoff-line-gradient)"
          />

          {hover && (
            <g>
              <line
                x1={xScale(hover.price)}
                x2={xScale(hover.price)}
                y1={PAD.top}
                y2={H - PAD.bottom}
                className="hover-line"
              />
              <circle
                cx={xScale(hover.price)}
                cy={yScale(hover.theoretical)}
                r={3.5}
                className="hover-dot theoretical"
              />
              <circle
                cx={xScale(hover.price)}
                cy={yScale(hover.payoff)}
                r={4.5}
                className="hover-dot payoff"
              />
            </g>
          )}
        </svg>

        {hover && (
          <div
            className="chart-tooltip"
            style={{
              left: `${hoverXPct}%`,
              top: `${(yScale(hover.payoff) / H) * 100}%`,
              transform:
                hoverXPct > 68
                  ? "translate(-100%, calc(-100% - 14px))"
                  : hoverXPct < 32
                    ? "translate(0%, calc(-100% - 14px))"
                    : "translate(-50%, calc(-100% - 14px))",
            }}
          >
            <div className="tooltip-price">@ {formatMoney(hover.price)}</div>
            <div className="tooltip-row">
              <span>{t("common.atExpiration")}</span>
              <strong
                className={
                  hover.payoff >= 0 ? "text-profit" : "text-loss"
                }
              >
                {formatValue(hover.payoff, true)}
              </strong>
            </div>
            <div className="tooltip-alt">
              {formatAlternate(hover.payoff)}
            </div>
            <div className="tooltip-row">
              <span>{t("common.today")}</span>
              <strong
                className={
                  hover.theoretical >= 0 ? "text-profit" : "text-loss"
                }
              >
                {formatValue(hover.theoretical, true)}
              </strong>
            </div>
            <div className="tooltip-alt">
              {formatAlternate(hover.theoretical)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

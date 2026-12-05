import { useId, useMemo } from "react";
import type { Chain } from "../lib/market";
import { useSettings } from "../lib/i18n";
import { presetText } from "../lib/presetCopy";
import {
  buildPreset,
  calculateMetrics,
  payoffAtDate,
  theoreticalAt,
  type Preset,
} from "../lib/strategy";

interface StrategyPreviewProps {
  preset: Preset;
  chain: Chain;
  /** Adds Profit/Loss and stock-price labels plus strike markers. */
  detailed?: boolean;
}

interface PreviewPoint {
  price: number;
  payoff: number;
  theoretical: number;
}

/**
 * A compact payoff preview used in the strategy library hover card. It
 * intentionally reuses the same payoff engine as the main chart so calendars,
 * ratios and stock legs preview accurately.
 */
export function StrategyPreview({
  preset,
  chain,
  detailed = false,
}: StrategyPreviewProps) {
  const { t, language } = useSettings();
  const legs = useMemo(() => buildPreset(preset.id, chain), [preset.id, chain]);
  const metrics = useMemo(
    () => calculateMetrics(legs, chain.spot, chain.days, 0.3),
    [legs, chain.spot, chain.days],
  );
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const profitFillId = `mini-profit-fill-${uid}`;
  const lossFillId = `mini-loss-fill-${uid}`;
  const profitClipId = `mini-profit-clip-${uid}`;
  const lossClipId = `mini-loss-clip-${uid}`;

  const W = detailed ? 380 : 280;
  const H = detailed ? 200 : 132;
  const PAD = detailed
    ? { top: 22, right: 16, bottom: 34, left: 44 }
    : { top: 12, right: 10, bottom: 16, left: 10 };
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const [low, high] = metrics.range;

  const curve = useMemo<PreviewPoint[]>(() => {
    const samples = 100;
    const points: PreviewPoint[] = [];
    for (let i = 0; i <= samples; i += 1) {
      const price = low + ((high - low) * i) / samples;
      points.push({
        price,
        payoff: payoffAtDate(legs, price, chain.days, chain.days),
        theoretical: theoreticalAt(legs, price, chain.days),
      });
    }
    return points;
  }, [legs, low, high, chain.days]);

  const { yMin, yMax } = useMemo(() => {
    const values = curve.flatMap((point) => [point.payoff, point.theoretical]);
    let min = Math.min(0, ...values);
    let max = Math.max(0, ...values);
    if (min === max) max = min + 1;
    const padding = (max - min) * 0.14;
    min -= padding;
    max += padding;
    return { yMin: min, yMax: max };
  }, [curve]);

  const strikes = useMemo(
    () =>
      Array.from(
        new Set(
          legs.filter((leg) => leg.type !== "stock").map((leg) => leg.strike),
        ),
      )
        .sort((a, b) => a - b)
        .slice(0, 3),
    [legs],
  );

  const xScale = (price: number) =>
    PAD.left + ((price - low) / (high - low)) * plotW;
  const yScale = (value: number) =>
    PAD.top + ((yMax - value) / (yMax - yMin)) * plotH;
  const zeroY = yScale(0);

  const pathFor = (key: "payoff" | "theoretical") =>
    curve
      .map(
        (point, index) =>
          `${index === 0 ? "M" : "L"} ${xScale(point.price).toFixed(2)} ${yScale(point[key]).toFixed(2)}`,
      )
      .join(" ");

  const payoffPath = pathFor("payoff");
  const areaPath = `${payoffPath} L ${xScale(high)} ${zeroY} L ${xScale(low)} ${zeroY} Z`;

  return (
    <svg
      className="mini-chart"
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`${presetText(preset, language).name} ${t("build.previewAt")}`}
    >
      <defs>
        <clipPath id={profitClipId}>
          <rect x={0} y={0} width={W} height={Math.max(0, zeroY)} />
        </clipPath>
        <clipPath id={lossClipId}>
          <rect
            x={0}
            y={zeroY}
            width={W}
            height={Math.max(0, H - zeroY)}
          />
        </clipPath>
        <linearGradient id={profitFillId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#22c55e" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#22c55e" stopOpacity="0.08" />
        </linearGradient>
        <linearGradient id={lossFillId} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#ef4444" stopOpacity="0.36" />
          <stop offset="100%" stopColor="#ef4444" stopOpacity="0.06" />
        </linearGradient>
      </defs>

      <path
        d={areaPath}
        fill={`url(#${lossFillId})`}
        clipPath={`url(#${lossClipId})`}
      />
      <path
        d={areaPath}
        fill={`url(#${profitFillId})`}
        clipPath={`url(#${profitClipId})`}
      />

      {detailed && (
        <>
          <text
            x={6}
            y={PAD.top + 7}
            className="mini-axis-label profit"
          >
            {t("common.profit")}
          </text>
          <text
            x={6}
            y={H - PAD.bottom - 2}
            className="mini-axis-label loss"
          >
            {t("common.loss")}
          </text>
          <text
            x={W - PAD.right}
            y={H - 8}
            textAnchor="end"
            className="mini-axis-label price"
          >
            {t("chart.stockPrice")}
          </text>
          {strikes.map((strike, index) => (
            <g key={strike}>
              <line
                x1={xScale(strike)}
                x2={xScale(strike)}
                y1={PAD.top}
                y2={H - PAD.bottom}
                className="mini-strike"
              />
              <text
                x={xScale(strike)}
                y={H - PAD.bottom + 13}
                textAnchor="middle"
                className="mini-strike-label"
              >
                {String.fromCharCode(65 + index)}
              </text>
            </g>
          ))}
        </>
      )}

      <line
        x1={PAD.left}
        x2={W - PAD.right}
        y1={zeroY}
        y2={zeroY}
        className="mini-zero"
      />
      <line
        x1={xScale(chain.spot)}
        x2={xScale(chain.spot)}
        y1={PAD.top}
        y2={H - PAD.bottom}
        className="mini-spot"
      />
      {metrics.breakEvens.map((breakEven) => (
        <circle
          key={breakEven}
          cx={xScale(breakEven)}
          cy={zeroY}
          r={2.6}
          className="mini-breakeven"
        />
      ))}
      <path d={pathFor("theoretical")} className="mini-theoretical" />
      <path
        d={payoffPath}
        className="mini-payoff profit"
        clipPath={`url(#${profitClipId})`}
      />
      <path
        d={payoffPath}
        className="mini-payoff loss"
        clipPath={`url(#${lossClipId})`}
      />
    </svg>
  );
}

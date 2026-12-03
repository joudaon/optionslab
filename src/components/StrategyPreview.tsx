import { useMemo } from "react";
import type { Chain } from "../lib/market";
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
}

interface PreviewPoint {
  price: number;
  payoff: number;
  theoretical: number;
}

/**
 * A compact, axis-free payoff preview used in the strategy library hover
 * card. It intentionally reuses the same payoff engine as the main chart so
 * calendars, ratios and stock legs preview accurately.
 */
export function StrategyPreview({ preset, chain }: StrategyPreviewProps) {
  const legs = useMemo(() => buildPreset(preset.id, chain), [preset.id, chain]);
  const metrics = useMemo(
    () => calculateMetrics(legs, chain.spot, chain.days, 0.3),
    [legs, chain.spot, chain.days],
  );

  const W = 280;
  const H = 132;
  const PAD = { top: 12, right: 10, bottom: 16, left: 10 };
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
      aria-label={`${preset.name} payoff preview`}
    >
      <defs>
        <linearGradient id="mini-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#2dd4bf" stopOpacity="0.02" />
        </linearGradient>
      </defs>

      <path d={areaPath} fill="url(#mini-fill)" />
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
      <path d={payoffPath} className="mini-payoff" />
    </svg>
  );
}

import { formatMoney, formatPercent } from "../lib/format";
import type { StrategyMetrics } from "../lib/strategy";

interface MetricsGridProps {
  metrics: StrategyMetrics;
}

export function MetricsGrid({ metrics }: MetricsGridProps) {
  const breakEvens =
    metrics.breakEvens.length > 0
      ? metrics.breakEvens.map((value) => formatMoney(value)).join(" · ")
      : "—";

  const netCashLabel =
    Math.abs(metrics.netCash) < 0.01
      ? "Flat"
      : metrics.netCash > 0
        ? `${formatMoney(metrics.netCash)} credit`
        : `${formatMoney(-metrics.netCash)} debit`;

  return (
    <section className="panel metrics-panel">
      <div className="panel-head">
        <div>
          <h2>Risk Profile</h2>
          <p className="panel-sub">
            Expiration metrics at the selected strike range
          </p>
        </div>
      </div>

      <div className="metric-grid">
        <article className="metric-card profit">
          <span className="metric-label">Max profit</span>
          <strong className="metric-value">
            {metrics.maxProfit === null
              ? "Unlimited"
              : formatMoney(metrics.maxProfit)}
          </strong>
          <span className="metric-sub">
            {metrics.maxProfit === null
              ? "Upside is open-ended"
              : "At expiration"}
          </span>
        </article>

        <article className="metric-card loss">
          <span className="metric-label">Max loss</span>
          <strong className="metric-value">
            {metrics.maxLoss === null
              ? "Unlimited"
              : `-${formatMoney(metrics.maxLoss)}`}
          </strong>
          <span className="metric-sub">
            {metrics.maxLoss === null
              ? "Tail risk is not capped"
              : "Defined at expiration"}
          </span>
        </article>

        <article className="metric-card">
          <span className="metric-label">Break-even</span>
          <strong className="metric-value small">{breakEvens}</strong>
          <span className="metric-sub">Underlying price at 0 P/L</span>
        </article>

        <article className="metric-card">
          <span className="metric-label">Prob. of profit</span>
          <strong className="metric-value">
            {formatPercent(metrics.pop, 1)}
          </strong>
          <div className="pop-bar">
            <span style={{ width: `${metrics.pop * 100}%` }} />
          </div>
        </article>

        <article className="metric-card">
          <span className="metric-label">Net cash flow</span>
          <strong
            className={`metric-value small ${
              metrics.netCash > 0 ? "text-profit" : metrics.netCash < 0 ? "text-loss" : ""
            }`}
          >
            {netCashLabel}
          </strong>
          <span className="metric-sub">Premium paid or received</span>
        </article>

        <article className="metric-card">
          <span className="metric-label">Risk / reward</span>
          <strong className="metric-value">
            {metrics.riskReward === null
              ? "—"
              : `${metrics.riskReward.toFixed(2)} : 1`}
          </strong>
          <span className="metric-sub">Max profit vs. max loss</span>
        </article>
      </div>
    </section>
  );
}

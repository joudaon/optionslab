import type { ReactNode } from "react";
import { formatMoney, formatPercent } from "../lib/format";
import { useSettings } from "../lib/i18n";
import type { StrategyMetrics } from "../lib/strategy";
import { Icon, type IconName } from "./Icon";

interface MetricsGridProps {
  metrics: StrategyMetrics;
}

function MetricLabel({
  icon,
  children,
  tone,
}: {
  icon: IconName;
  children: ReactNode;
  tone?: "profit" | "loss" | "neutral" | "accent";
}) {
  return (
    <span className="metric-label-row">
      <span className={`metric-icon ${tone ?? "neutral"}`}>
        <Icon name={icon} size={13} />
      </span>
      <span className="metric-label">{children}</span>
    </span>
  );
}

export function MetricsGrid({ metrics }: MetricsGridProps) {
  const { t } = useSettings();
  const breakEvens =
    metrics.breakEvens.length > 0
      ? metrics.breakEvens.map((value) => formatMoney(value)).join(" · ")
      : "—";

  const netCashLabel =
    Math.abs(metrics.netCash) < 0.01
      ? t("common.flat")
      : metrics.netCash > 0
        ? t("metrics.credit", { value: formatMoney(metrics.netCash) })
        : t("metrics.debit", { value: formatMoney(-metrics.netCash) });

  return (
    <section className="panel metrics-panel">
      <div className="panel-head">
        <div>
          <h2>{t("metrics.title")}</h2>
          <p className="panel-sub">{t("metrics.sub")}</p>
        </div>
      </div>

      <div className="metric-grid">
        <article className="metric-card profit">
          <MetricLabel icon="target" tone="profit">
            {t("metrics.maxProfit")}
          </MetricLabel>
          <strong className="metric-value">
            {metrics.maxProfit === null
              ? t("common.unlimited")
              : formatMoney(metrics.maxProfit)}
          </strong>
          <span className="metric-sub">
            {metrics.maxProfit === null
              ? t("metrics.maxProfitSubUnlimited")
              : t("metrics.maxProfitSub")}
          </span>
        </article>

        <article className="metric-card loss">
          <MetricLabel icon="shield" tone="loss">
            {t("metrics.maxLoss")}
          </MetricLabel>
          <strong className="metric-value">
            {metrics.maxLoss === null
              ? t("common.unlimited")
              : `-${formatMoney(metrics.maxLoss)}`}
          </strong>
          <span className="metric-sub">
            {metrics.maxLoss === null
              ? t("metrics.maxLossSubUnlimited")
              : t("metrics.maxLossSub")}
          </span>
        </article>

        <article className="metric-card">
          <MetricLabel icon="scale" tone="accent">
            {t("metrics.breakEven")}
          </MetricLabel>
          <strong className="metric-value small">{breakEvens}</strong>
          <span className="metric-sub">{t("metrics.breakEvenSub")}</span>
        </article>

        <article className="metric-card">
          <MetricLabel icon="spark" tone="accent">
            {t("metrics.pop")}
          </MetricLabel>
          <strong className="metric-value">
            {formatPercent(metrics.pop, 1)}
          </strong>
          <div className="pop-bar">
            <span style={{ width: `${metrics.pop * 100}%` }} />
          </div>
        </article>

        <article className="metric-card">
          <MetricLabel icon="coin" tone="neutral">
            {t("metrics.netCash")}
          </MetricLabel>
          <strong
            className={`metric-value small ${
              metrics.netCash > 0
                ? "text-profit"
                : metrics.netCash < 0
                  ? "text-loss"
                  : ""
            }`}
          >
            {netCashLabel}
          </strong>
          <span className="metric-sub">{t("metrics.netCashSub")}</span>
        </article>

        <article className="metric-card">
          <MetricLabel icon="chart" tone="neutral">
            {t("metrics.riskReward")}
          </MetricLabel>
          <strong className="metric-value">
            {metrics.riskReward === null
              ? "—"
              : `${metrics.riskReward.toFixed(2)} : 1`}
          </strong>
          <span className="metric-sub">{t("metrics.riskRewardSub")}</span>
        </article>
      </div>
    </section>
  );
}

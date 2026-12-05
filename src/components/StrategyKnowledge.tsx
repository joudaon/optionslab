import { formatMoney } from "../lib/format";
import { useSettings } from "../lib/i18n";
import { categoryLabel, presetText } from "../lib/presetCopy";
import {
  getPreset,
  type Leg,
  type StrategyCategory,
  type StrategyMetrics,
} from "../lib/strategy";
import { Icon, type IconName } from "./Icon";

interface StrategyKnowledgeProps {
  presetId: string;
  legs: Leg[];
  metrics: StrategyMetrics;
  symbol: string;
  spot: number;
}

interface KnowledgePill {
  key: string;
  icon: IconName;
  tone: string;
  title: string;
  body: string;
}

const CATEGORY_ICON: Record<StrategyCategory, IconName> = {
  Bullish: "trend-up",
  Bearish: "trend-down",
  Neutral: "scale",
  Volatility: "volatility",
};

/**
 * Plain-language "knowledge pills" that explain the selected position. The
 * text is derived from the preset category, the payoff metrics and the net
 * cash flow so it refreshes automatically when the user edits a strategy.
 */
export function StrategyKnowledge({
  presetId,
  legs,
  metrics,
  symbol,
  spot,
}: StrategyKnowledgeProps) {
  const { t, language } = useSettings();
  const preset = presetId === "custom" ? null : getPreset(presetId);
  const category = preset?.category ?? deriveCategory(legs);

  const breakEvens =
    metrics.breakEvens.length > 0
      ? metrics.breakEvens.map((value) => formatMoney(value)).join(" / ")
      : null;

  const profitLabel =
    metrics.maxProfit === null
      ? t("common.unlimited")
      : formatMoney(metrics.maxProfit);
  const lossLabel =
    metrics.maxLoss === null
      ? t("common.unlimited")
      : formatMoney(metrics.maxLoss);

  const viewText = (() => {
    if (category === "Bullish") {
      return breakEvens
        ? t("knowledge.viewBullish", { symbol, breakeven: breakEvens })
        : t("knowledge.viewBullishNoBe", { symbol });
    }
    if (category === "Bearish") {
      return breakEvens
        ? t("knowledge.viewBearish", { symbol, breakeven: breakEvens })
        : t("knowledge.viewBearishNoBe", { symbol });
    }
    if (category === "Volatility") {
      return t("knowledge.viewVolatility", { symbol });
    }
    return t("knowledge.viewNeutral", {
      symbol,
      spot: formatMoney(spot),
    });
  })();

  const timeText = (() => {
    if (legs.some((leg) => leg.type === "stock")) {
      return t("knowledge.timeStock");
    }
    if (legs.some((leg) => (leg.daysOffset ?? 0) > 0)) {
      return t("knowledge.timeCalendar");
    }
    if (metrics.netCash > 0.01) {
      return t("knowledge.timeCredit", {
        value: formatMoney(metrics.netCash),
      });
    }
    if (metrics.netCash < -0.01) {
      return t("knowledge.timeDebit", {
        value: formatMoney(-metrics.netCash),
      });
    }
    return t("knowledge.timeFlat");
  })();

  const tipKey = `knowledge.tip${category}` as const;
  const description = preset
    ? presetText(preset, language).description
    : t("knowledge.custom");

  const pills: KnowledgePill[] = [
    {
      key: "do",
      icon: "info",
      tone: "accent",
      title: t("knowledge.do"),
      body: description,
    },
    {
      key: "view",
      icon: CATEGORY_ICON[category],
      tone: category.toLowerCase(),
      title: t("knowledge.view"),
      body: viewText,
    },
    {
      key: "pnl",
      icon: "target",
      tone: "profit",
      title: t("knowledge.pnl"),
      body: t("knowledge.pnlText", { profit: profitLabel, loss: lossLabel }),
    },
    {
      key: "risk",
      icon: "shield",
      tone: metrics.maxLoss === null ? "loss" : "safe",
      title: t("knowledge.risk"),
      body:
        metrics.maxLoss === null
          ? t("knowledge.riskUnlimited")
          : t("knowledge.riskLimited", { value: lossLabel }),
    },
    {
      key: "time",
      icon: "clock",
      tone: "blue",
      title: t("knowledge.time"),
      body: timeText,
    },
    {
      key: "tip",
      icon: "spark",
      tone: "amber",
      title: t("knowledge.tip"),
      body: t(tipKey),
    },
  ];

  return (
    <section className="knowledge-panel" aria-label={t("knowledge.title")}>
      <div className="knowledge-head">
        <div>
          <span className="knowledge-eyebrow">
            <Icon name="spark" size={13} />
            {t("knowledge.title")}
          </span>
          <p>{t("knowledge.sub")}</p>
        </div>
        <span className={`category-badge ${category.toLowerCase()}`}>
          {categoryLabel(category, language)}
        </span>
      </div>

      <div className="knowledge-grid">
        {pills.map((pill) => (
          <article className={`knowledge-pill ${pill.tone}`} key={pill.key}>
            <span className="knowledge-icon">
              <Icon name={pill.icon} size={16} />
            </span>
            <div>
              <h3>{pill.title}</h3>
              <p>{pill.body}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function deriveCategory(legs: Leg[]): StrategyCategory {
  if (legs.length === 0) return "Neutral";

  const score = legs.reduce((total, leg) => {
    if (leg.type === "stock") {
      return total + (leg.action === "buy" ? 1 : -1) * leg.quantity / 100;
    }
    const direction = leg.type === "call" ? 1 : -1;
    const side = leg.action === "buy" ? 1 : -1;
    return total + direction * side * leg.quantity;
  }, 0);

  if (Math.abs(score) < 0.001) {
    const hasCall = legs.some((leg) => leg.type === "call");
    const hasPut = legs.some((leg) => leg.type === "put");
    const allSameSide = legs.every(
      (leg) => leg.action === legs[0].action,
    );
    if (hasCall && hasPut && allSameSide) return "Volatility";
    return "Neutral";
  }
  return score > 0 ? "Bullish" : "Bearish";
}

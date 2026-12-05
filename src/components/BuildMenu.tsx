import { useEffect, useMemo, useRef, useState } from "react";
import { formatMoney } from "../lib/format";
import { useSettings } from "../lib/i18n";
import type { Chain } from "../lib/market";
import {
  categoryLabel,
  groupLabel,
  levelLabel,
  presetText,
} from "../lib/presetCopy";
import {
  BUILD_GROUPS,
  PRESETS,
  buildPreset,
  calculateMetrics,
  type Leg,
  type Preset,
  type StrategyCategory,
} from "../lib/strategy";
import { Icon, type IconName } from "./Icon";
import { StrategyPreview } from "./StrategyPreview";

interface BuildMenuProps {
  chain: Chain;
  activePresetId: string;
  onSelect: (id: string) => void;
}

type Translate = (
  key: string,
  vars?: Record<string, string | number>,
) => string;

interface Sentiment {
  icon: IconName;
  className: string;
}

const SENTIMENTS: Record<StrategyCategory, Sentiment> = {
  Bullish: { icon: "trend-up", className: "bullish" },
  Bearish: { icon: "trend-down", className: "bearish" },
  Neutral: { icon: "scale", className: "neutral" },
  Volatility: { icon: "volatility", className: "volatility" },
};

const OUTLOOK_KEY: Record<StrategyCategory, string> = {
  Bullish: "build.outlook.bullish",
  Bearish: "build.outlook.bearish",
  Neutral: "build.outlook.neutral",
  Volatility: "build.outlook.volatility",
};

function moneyOrUnlimited(value: number | null, t: Translate): string {
  return value === null ? t("common.unlimited") : formatMoney(value);
}

function describeLeg(leg: Leg, t: Translate): string {
  if (leg.type === "stock") {
    return t(leg.action === "buy" ? "build.own" : "build.short", {
      qty: leg.quantity,
    });
  }
  const verb = t(leg.action === "buy" ? "build.buy" : "build.sell");
  const quantity = leg.quantity === 1 ? "" : `${leg.quantity} `;
  const type = t(`builder.${leg.type}`);
  const term = leg.daysOffset
    ? t("build.term", { days: leg.daysOffset })
    : "";
  return t("build.option", {
    verb,
    qty: quantity,
    type,
    strike: `$${leg.strike.toFixed(2)}`,
    term,
  });
}

export function BuildMenu({ chain, activePresetId, onSelect }: BuildMenuProps) {
  const { t, language } = useSettings();
  const [open, setOpen] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [menuBox, setMenuBox] = useState({ left: 0, width: 640 });
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const activePreset = useMemo(
    () => PRESETS.find((preset) => preset.id === activePresetId),
    [activePresetId],
  );
  const hovered = useMemo<Preset>(() => {
    return (
      PRESETS.find((preset) => preset.id === hoveredId) ??
      activePreset ??
      PRESETS[0]
    );
  }, [hoveredId, activePreset]);

  const previewLegs = useMemo(
    () => buildPreset(hovered.id, chain),
    [hovered.id, chain],
  );
  const previewMetrics = useMemo(
    () => calculateMetrics(previewLegs, chain.spot, chain.days, 0.3),
    [previewLegs, chain.spot, chain.days],
  );
  const sentiment = SENTIMENTS[hovered.category];
  const limitedProfit = previewMetrics.maxProfit !== null;
  const limitedLoss = previewMetrics.maxLoss !== null;
  const text = presetText(hovered, language);
  const legsMeta = t("build.legsMeta", {
    count: previewLegs.length,
    legWord:
      previewLegs.length === 1 ? t("common.leg") : t("common.legsLower"),
    symbol: chain.symbol,
  });

  useEffect(() => {
    if (!open) return;

    setHoveredId(activePresetId);

    const measure = () => {
      const rect = wrapRef.current?.getBoundingClientRect();
      if (!rect) return;
      const margin = window.innerWidth < 720 ? 8 : 16;
      setMenuBox({
        left: margin - rect.left,
        width: window.innerWidth - margin * 2,
      });
    };
    measure();
    window.addEventListener("resize", measure);

    const handlePointerDown = (event: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("resize", measure);
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, activePresetId]);

  function choose(id: string) {
    onSelect(id);
    setOpen(false);
  }

  return (
    <div className="build-menu-wrap" ref={wrapRef}>
      <button
        ref={buttonRef}
        type="button"
        className={`build-toggle ${open ? "active" : ""}`}
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <Icon name="build" size={16} />
        <span>{t("build.label")}</span>
        <Icon
          name="chevron-down"
          size={13}
          className={`build-caret ${open ? "open" : ""}`}
        />
      </button>

      {open && (
        <div
          className="build-menu"
          role="dialog"
          aria-label={t("build.library")}
          style={{ left: menuBox.left, width: menuBox.width }}
        >
          <button
            type="button"
            className="build-close"
            onClick={() => setOpen(false)}
            aria-label={t("build.close")}
          >
            <Icon name="close" size={16} />
          </button>

          <div className="build-columns">
            {BUILD_GROUPS.map(({ level, groups }) => {
              const levelGroups = groups
                .map((group) => ({
                  group,
                  items: PRESETS.filter(
                    (preset) =>
                      preset.level === level && preset.group === group,
                  ),
                }))
                .filter((entry) => entry.items.length > 0);
              if (levelGroups.length === 0) return null;

              return (
                <section className="build-level" key={level}>
                  <h3>{levelLabel(level, language)}</h3>
                  {levelGroups.map(({ group, items }) => (
                    <div className="build-group" key={`${level}-${group}`}>
                      <h4>{groupLabel(group, language)}</h4>
                      <div className="build-items">
                        {items.map((preset) => {
                          const isActive = preset.id === activePresetId;
                          const isHovered = preset.id === hovered.id;
                          return (
                            <button
                              type="button"
                              key={preset.id}
                              className={`build-item ${preset.category.toLowerCase()} ${
                                isActive ? "active" : ""
                              } ${isHovered ? "hovered" : ""}`}
                              onMouseEnter={() => setHoveredId(preset.id)}
                              onFocus={() => setHoveredId(preset.id)}
                              onClick={() => choose(preset.id)}
                            >
                              {presetText(preset, language).name}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </section>
              );
            })}
          </div>

          <div className="build-detail" aria-live="polite">
            <div className="build-detail-text">
              <div className="build-detail-head">
                <h3>{text.name}</h3>
                <div className="strategy-badges">
                  <span className={`strategy-badge ${sentiment.className}`}>
                    <Icon name={sentiment.icon} size={12} />
                    {categoryLabel(hovered.category, language)}
                  </span>
                  <span
                    className={`strategy-badge ${
                      limitedProfit ? "limited-profit" : "unlimited-profit"
                    }`}
                  >
                    <Icon
                      name={limitedProfit ? "target" : "spark"}
                      size={12}
                    />
                    {limitedProfit
                      ? t("build.limitedProfit")
                      : t("build.unlimitedProfit")}
                  </span>
                  <span
                    className={`strategy-badge ${
                      limitedLoss ? "limited-loss" : "unlimited-loss"
                    }`}
                  >
                    <Icon name={limitedLoss ? "shield" : "alert"} size={12} />
                    {limitedLoss
                      ? t("build.limitedLoss")
                      : t("build.unlimitedLoss")}
                  </span>
                </div>
              </div>

              <div className="build-detail-copy">
                <span className="build-detail-kicker">
                  {t("build.whatItDoes")}
                </span>
                <p className="build-detail-desc">{text.description}</p>
              </div>

              <div className={`build-outlook ${sentiment.className}`}>
                <span className="build-outlook-icon">
                  <Icon name={sentiment.icon} size={16} />
                </span>
                <div>
                  <span className="build-detail-kicker">
                    {t("build.outlookLabel")}
                  </span>
                  <p>{t(OUTLOOK_KEY[hovered.category])}</p>
                </div>
              </div>

              <div className="build-detail-meta">
                <span className="meta-chip">
                  <Icon name="chart" size={12} />
                  {levelLabel(hovered.level, language)} ·{" "}
                  {groupLabel(hovered.group, language)}
                </span>
                <span className="meta-chip">
                  <Icon name="contract" size={12} />
                  {legsMeta}
                </span>
              </div>

              <div className="build-detail-stats">
                <div className="build-stat profit">
                  <span>{t("common.maxProfit")}</span>
                  <strong>
                    {moneyOrUnlimited(previewMetrics.maxProfit, t)}
                  </strong>
                </div>
                <div className="build-stat loss">
                  <span>{t("common.maxLoss")}</span>
                  <strong>
                    {moneyOrUnlimited(previewMetrics.maxLoss, t)}
                  </strong>
                </div>
              </div>

              <ul className="build-legs">
                {previewLegs.map((leg) => (
                  <li key={leg.id} className={leg.action}>
                    {describeLeg(leg, t)}
                  </li>
                ))}
              </ul>
            </div>

            <div className="build-detail-chart">
              <StrategyPreview preset={hovered} chain={chain} detailed />
              <div className="build-detail-actions">
                <span>{t("build.previewAt")}</span>
                <button
                  type="button"
                  className="preview-apply"
                  onClick={() => choose(hovered.id)}
                >
                  {t("build.use")}
                  <Icon name="arrow-right" size={13} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import { useEffect, useMemo, useRef, useState } from "react";
import { formatMoney } from "../lib/format";
import type { Chain } from "../lib/market";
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

interface Sentiment {
  label: string;
  icon: IconName;
  className: string;
}

const SENTIMENTS: Record<StrategyCategory, Sentiment> = {
  Bullish: { label: "Bullish", icon: "trend-up", className: "bullish" },
  Bearish: { label: "Bearish", icon: "trend-down", className: "bearish" },
  Neutral: { label: "Neutral", icon: "scale", className: "neutral" },
  Volatility: { label: "Volatility", icon: "volatility", className: "volatility" },
};

const OUTLOOK: Record<StrategyCategory, string> = {
  Bullish: "Profits when the underlying rises.",
  Bearish: "Profits when the underlying falls.",
  Neutral: "Profits when the underlying stays near its current price.",
  Volatility:
    "Profits from a large move in either direction or from rising volatility.",
};

function moneyOrUnlimited(value: number | null): string {
  return value === null ? "Unlimited" : formatMoney(value);
}

function describeLeg(leg: Leg): string {
  if (leg.type === "stock") {
    return `${leg.action === "buy" ? "Own" : "Short"} ${leg.quantity} shares`;
  }
  const verb = leg.action === "buy" ? "Buy" : "Sell";
  const quantity = leg.quantity === 1 ? "" : `${leg.quantity} `;
  const term = leg.daysOffset ? ` · +${leg.daysOffset}D` : "";
  return `${verb} ${quantity}${leg.type} at $${leg.strike.toFixed(2)}${term}`;
}

export function BuildMenu({ chain, activePresetId, onSelect }: BuildMenuProps) {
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
        <span>Build</span>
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
          aria-label="Strategy library"
          style={{ left: menuBox.left, width: menuBox.width }}
        >
          <button
            type="button"
            className="build-close"
            onClick={() => setOpen(false)}
            aria-label="Close strategy library"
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
                  <h3>{level}</h3>
                  {levelGroups.map(({ group, items }) => (
                    <div className="build-group" key={`${level}-${group}`}>
                      <h4>{group}</h4>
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
                              {preset.name}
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
                <h3>{hovered.name}</h3>
                <div className="strategy-badges">
                  <span className={`strategy-badge ${sentiment.className}`}>
                    <Icon name={sentiment.icon} size={12} />
                    {sentiment.label}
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
                    {limitedProfit ? "Limited Profit" : "Unlimited Profit"}
                  </span>
                  <span
                    className={`strategy-badge ${
                      limitedLoss ? "limited-loss" : "unlimited-loss"
                    }`}
                  >
                    <Icon name={limitedLoss ? "shield" : "alert"} size={12} />
                    {limitedLoss ? "Limited Loss" : "Unlimited Loss"}
                  </span>
                </div>
              </div>

              <p className="build-detail-desc">{hovered.description}</p>
              <p className="build-detail-outlook">
                {OUTLOOK[hovered.category]}
              </p>

              <div className="build-detail-meta">
                <span>
                  {hovered.level} · {hovered.group}
                </span>
                <span>
                  {previewLegs.length} leg
                  {previewLegs.length === 1 ? "" : "s"} · {chain.symbol}
                </span>
              </div>

              <div className="build-detail-stats">
                <span>
                  Max profit{" "}
                  <strong>{moneyOrUnlimited(previewMetrics.maxProfit)}</strong>
                </span>
                <span>
                  Max loss{" "}
                  <strong>{moneyOrUnlimited(previewMetrics.maxLoss)}</strong>
                </span>
              </div>

              <ul className="build-legs">
                {previewLegs.map((leg) => (
                  <li key={leg.id}>{describeLeg(leg)}</li>
                ))}
              </ul>
            </div>

            <div className="build-detail-chart">
              <StrategyPreview preset={hovered} chain={chain} detailed />
              <div className="build-detail-actions">
                <span>Preview at expiration</span>
                <button
                  type="button"
                  className="preview-apply"
                  onClick={() => choose(hovered.id)}
                >
                  Use strategy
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

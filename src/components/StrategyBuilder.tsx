import {
  findQuote,
  nearestStrike,
  type Chain,
} from "../lib/market";
import { formatMoney } from "../lib/format";
import { useSettings } from "../lib/i18n";
import {
  categoryLabel,
  groupLabel,
  levelLabel,
  presetText,
} from "../lib/presetCopy";
import type { Leg, LegAction, LegType } from "../lib/strategy";
import { BUILD_GROUPS, PRESETS, optionPremium } from "../lib/strategy";

const PRESET_GROUPS = BUILD_GROUPS.flatMap(({ level, groups }) =>
  groups
    .map((group) => ({
      key: `${level}-${group}`,
      level,
      group,
      presets: PRESETS.filter(
        (preset) => preset.level === level && preset.group === group,
      ),
    }))
    .filter((group) => group.presets.length > 0),
);

interface StrategyBuilderProps {
  chain: Chain;
  legs: Leg[];
  presetId: string;
  onPresetChange: (id: string) => void;
  onLegChange: (id: string, patch: Partial<Leg>) => void;
  onRemoveLeg: (id: string) => void;
  onAddAtm: (type: "call" | "put") => void;
  onAddStock: () => void;
  onReset: () => void;
}

export function StrategyBuilder({
  chain,
  legs,
  presetId,
  onPresetChange,
  onLegChange,
  onRemoveLeg,
  onAddAtm,
  onAddStock,
  onReset,
}: StrategyBuilderProps) {
  const { t, language } = useSettings();
  const activePreset = PRESETS.find((preset) => preset.id === presetId);
  const isCustom = presetId === "custom";

  function handleTypeChange(leg: Leg, type: LegType) {
    if (type === "stock") {
      onLegChange(leg.id, {
        type,
        strike: 0,
        premium: chain.spot,
        iv: 0,
        quantity: 100,
      });
      return;
    }
    const target = leg.strike > 0 ? leg.strike : nearestStrike(chain, chain.spot);
    const quote = findQuote(chain, type, target);
    onLegChange(leg.id, {
      type,
      strike: quote.strike,
      premium: optionPremium(chain, quote, leg.daysOffset ?? 0),
      iv: quote.iv,
    });
  }

  function handleStrikeChange(leg: Leg, strike: number) {
    if (leg.type === "stock") return;
    const quote = findQuote(chain, leg.type, strike);
    onLegChange(leg.id, {
      strike: quote.strike,
      premium: optionPremium(chain, quote, leg.daysOffset ?? 0),
      iv: quote.iv,
    });
  }

  function handleSideChange(leg: Leg, action: LegAction) {
    onLegChange(leg.id, { action });
  }

  return (
    <section className="panel strategy-panel">
      <div className="panel-head">
        <div>
          <h2>{t("builder.title")}</h2>
          <p className="panel-sub">{t("builder.sub")}</p>
        </div>
        <select
          className="preset-select"
          value={presetId}
          onChange={(event) => onPresetChange(event.target.value)}
          aria-label={t("builder.presetAria")}
        >
          {PRESET_GROUPS.map((group) => (
            <optgroup
              key={group.key}
              label={`${levelLabel(group.level, language)} · ${groupLabel(
                group.group,
                language,
              )}`}
            >
              {group.presets.map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {presetText(preset, language).name}
                </option>
              ))}
            </optgroup>
          ))}
          {isCustom && (
            <option value="custom">{t("builder.custom")}</option>
          )}
        </select>
      </div>

      <div className="strategy-summary">
        <span
          className={`category-badge ${
            activePreset?.category.toLowerCase() ?? "custom"
          }`}
        >
          {activePreset
            ? categoryLabel(activePreset.category, language)
            : t("builder.customBadge")}
        </span>
        <p>
          {activePreset
            ? presetText(activePreset, language).description
            : t("builder.customDesc")}
        </p>
      </div>

      <div className="legs">
        <div className="leg-row leg-head">
          <span>{t("builder.side")}</span>
          <span>{t("builder.instrument")}</span>
          <span>{t("builder.strike")}</span>
          <span>{t("builder.qty")}</span>
          <span>{t("builder.entry")}</span>
          <span>{t("builder.iv")}</span>
          <span />
        </div>
        {legs.length === 0 && (
          <p className="empty-legs">{t("builder.empty")}</p>
        )}
        {legs.map((leg) => {
          const isBuy = leg.action === "buy";
          const multiplier = leg.type === "stock" ? 1 : 100;
          const cash = leg.premium * multiplier * leg.quantity;
          return (
            <div className={`leg-row ${leg.action}`} key={leg.id}>
              <select
                className="leg-side"
                value={leg.action}
                onChange={(event) =>
                  handleSideChange(leg, event.target.value as LegAction)
                }
                aria-label={t("builder.side")}
              >
                <option value="buy">{t("builder.buy")}</option>
                <option value="sell">{t("builder.sell")}</option>
              </select>

              <select
                className="leg-type"
                value={leg.type}
                onChange={(event) =>
                  handleTypeChange(leg, event.target.value as LegType)
                }
                aria-label={t("builder.instrument")}
              >
                <option value="call">{t("builder.call")}</option>
                <option value="put">{t("builder.put")}</option>
                <option value="stock">{t("builder.stock")}</option>
              </select>

              {leg.type === "stock" ? (
                <span className="leg-strike shares">
                  {t("builder.shares", { qty: leg.quantity })}
                </span>
              ) : (
                <select
                  className="leg-strike"
                  value={leg.strike}
                  onChange={(event) =>
                    handleStrikeChange(leg, Number(event.target.value))
                  }
                  aria-label={t("builder.strike")}
                >
                  {chain.strikes.map((strike) => (
                    <option key={strike} value={strike}>
                      {strike}
                    </option>
                  ))}
                </select>
              )}

              <input
                className="leg-qty"
                type="number"
                min={1}
                max={10000}
                step={leg.type === "stock" ? 100 : 1}
                value={leg.quantity}
                onChange={(event) =>
                  onLegChange(leg.id, {
                    quantity: Math.min(
                      10000,
                      Math.max(1, Number(event.target.value) || 1),
                    ),
                  })
                }
                aria-label={t("builder.qty")}
              />

              <div
                className={`premium-field leg-premium ${isBuy ? "pay" : "receive"}`}
                title={t(isBuy ? "builder.payTitle" : "builder.receiveTitle", {
                  value: formatMoney(cash),
                })}
              >
                <div className="premium-input">
                  <span className="cash-sign">{isBuy ? "−" : "+"}</span>
                  <span>$</span>
                  <input
                    type="number"
                    min={0}
                    max={1000000}
                    step={0.01}
                    value={leg.premium}
                    onChange={(event) =>
                      onLegChange(leg.id, {
                        premium: Math.min(
                          1000000,
                          Math.max(0, Number(event.target.value) || 0),
                        ),
                      })
                    }
                    aria-label={t("builder.entry")}
                  />
                </div>
                <span className="premium-caption">
                  {t(isBuy ? "builder.pay" : "builder.receive", {
                    value: formatMoney(cash),
                  })}
                </span>
              </div>

              <span
                className="iv-value leg-iv"
                title={
                  leg.daysOffset
                    ? t("builder.expiryHint", { days: leg.daysOffset })
                    : undefined
                }
              >
                {leg.type === "stock" ? "—" : `${(leg.iv * 100).toFixed(0)}%`}
                {leg.daysOffset ? (
                  <em className="expiry-flag">+{leg.daysOffset}D</em>
                ) : null}
              </span>

              <button
                className="remove-btn leg-remove"
                onClick={() => onRemoveLeg(leg.id)}
                title={t("builder.remove")}
                aria-label={t("builder.remove")}
              >
                ×
              </button>
            </div>
          );
        })}
      </div>

      <div className="leg-actions">
        <button className="ghost-btn" onClick={() => onAddAtm("call")}>
          {t("builder.addCall")}
        </button>
        <button className="ghost-btn" onClick={() => onAddAtm("put")}>
          {t("builder.addPut")}
        </button>
        <button className="ghost-btn" onClick={onAddStock}>
          {t("builder.addStock")}
        </button>
        <button className="ghost-btn reset" onClick={onReset}>
          {t("builder.reset")}
        </button>
      </div>
    </section>
  );
}

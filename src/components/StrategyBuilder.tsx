import {
  findQuote,
  nearestStrike,
  type Chain,
} from "../lib/market";
import type { Leg, LegAction, LegType } from "../lib/strategy";
import { BUILD_GROUPS, PRESETS, optionPremium } from "../lib/strategy";

const PRESET_GROUPS = BUILD_GROUPS.flatMap(({ level, groups }) =>
  groups
    .map((group) => ({
      key: `${level}-${group}`,
      label: `${level} · ${group}`,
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
          <h2>Strategy Builder</h2>
          <p className="panel-sub">Build, compare and stress-test a position</p>
        </div>
        <select
          className="preset-select"
          value={presetId}
          onChange={(event) => onPresetChange(event.target.value)}
          aria-label="Strategy preset"
        >
          {PRESET_GROUPS.map((group) => (
            <optgroup key={group.key} label={group.label}>
              {group.presets.map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.name}
                </option>
              ))}
            </optgroup>
          ))}
          {isCustom && <option value="custom">Custom strategy</option>}
        </select>
      </div>

      <div className="strategy-summary">
        <span className={`category-badge ${activePreset?.category.toLowerCase() ?? "custom"}`}>
          {activePreset?.category ?? "Custom"}
        </span>
        <p>
          {activePreset?.description ??
            "Custom position built from the option chain."}
        </p>
      </div>

      <div className="legs">
        <div className="leg-row leg-head">
          <span>Side</span>
          <span>Instrument</span>
          <span>Strike</span>
          <span>Qty</span>
          <span>Entry</span>
          <span>IV</span>
          <span />
        </div>
        {legs.length === 0 && (
          <p className="empty-legs">
            No legs yet. Pick a preset or click a <strong>+</strong> in the
            option chain.
          </p>
        )}
        {legs.map((leg) => (
          <div className={`leg-row ${leg.action}`} key={leg.id}>
            <select
              value={leg.action}
              onChange={(event) =>
                handleSideChange(leg, event.target.value as LegAction)
              }
              aria-label="Buy or sell"
            >
              <option value="buy">Buy</option>
              <option value="sell">Sell</option>
            </select>

            <select
              value={leg.type}
              onChange={(event) =>
                handleTypeChange(leg, event.target.value as LegType)
              }
              aria-label="Instrument type"
            >
              <option value="call">Call</option>
              <option value="put">Put</option>
              <option value="stock">Stock</option>
            </select>

            {leg.type === "stock" ? (
              <span className="leg-strike shares">
                {leg.quantity} sh
              </span>
            ) : (
              <select
                value={leg.strike}
                onChange={(event) =>
                  handleStrikeChange(leg, Number(event.target.value))
                }
                aria-label="Strike"
              >
                {chain.strikes.map((strike) => (
                  <option key={strike} value={strike}>
                    {strike}
                  </option>
                ))}
              </select>
            )}

            <input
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
              aria-label="Quantity"
            />

            <div className="premium-input">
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
                aria-label="Entry premium"
              />
            </div>

            <span
              className="iv-value"
              title={
                leg.daysOffset
                  ? `This leg expires ${leg.daysOffset} days after the selected expiration`
                  : undefined
              }
            >
              {leg.type === "stock" ? "—" : `${(leg.iv * 100).toFixed(0)}%`}
              {leg.daysOffset ? (
                <em className="expiry-flag">+{leg.daysOffset}D</em>
              ) : null}
            </span>

            <button
              className="remove-btn"
              onClick={() => onRemoveLeg(leg.id)}
              title="Remove leg"
              aria-label="Remove leg"
            >
              ×
            </button>
          </div>
        ))}
      </div>

      <div className="leg-actions">
        <button className="ghost-btn" onClick={() => onAddAtm("call")}>
          + Call ATM
        </button>
        <button className="ghost-btn" onClick={() => onAddAtm("put")}>
          + Put ATM
        </button>
        <button className="ghost-btn" onClick={onAddStock}>
          + 100 shares
        </button>
        <button className="ghost-btn reset" onClick={onReset}>
          Reset
        </button>
      </div>
    </section>
  );
}

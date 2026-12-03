import { useEffect, useMemo, useRef, useState } from "react";
import type { Chain } from "../lib/market";
import { BUILD_GROUPS, PRESETS, type Preset } from "../lib/strategy";
import { Icon } from "./Icon";
import { StrategyPreview } from "./StrategyPreview";

interface BuildMenuProps {
  chain: Chain;
  activePresetId: string;
  onSelect: (id: string) => void;
}

export function BuildMenu({ chain, activePresetId, onSelect }: BuildMenuProps) {
  const [open, setOpen] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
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

  useEffect(() => {
    if (!open) return;

    setHoveredId(activePresetId);

    const handlePointerDown = (event: PointerEvent) => {
      if (
        wrapRef.current &&
        !wrapRef.current.contains(event.target as Node)
      ) {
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
        <Icon name="build" size={15} />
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
        >
          <div className="build-menu-list">
            <div className="build-menu-head">
              <div>
                <strong>Strategy library</strong>
                <span>
                  {PRESETS.length} presets · hover to preview
                </span>
              </div>
              <button
                type="button"
                className="build-close"
                onClick={() => setOpen(false)}
                aria-label="Close strategy library"
              >
                <Icon name="close" size={15} />
              </button>
            </div>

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
                              className={`build-item ${
                                isActive ? "active" : ""
                              } ${isHovered ? "hovered" : ""}`}
                              onMouseEnter={() => setHoveredId(preset.id)}
                              onFocus={() => setHoveredId(preset.id)}
                              onClick={() => choose(preset.id)}
                            >
                              <span>{preset.name}</span>
                              <span
                                className={`build-dot ${preset.category.toLowerCase()}`}
                                aria-hidden="true"
                              />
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

          <aside className="build-preview" aria-live="polite">
            <div className="preview-head">
              <span
                className={`category-badge ${hovered.category.toLowerCase()}`}
              >
                {hovered.category}
              </span>
              <span className="preview-level">
                {hovered.level} · {hovered.group}
              </span>
            </div>
            <h3>{hovered.name}</h3>
            <p>{hovered.description}</p>
            <StrategyPreview preset={hovered} chain={chain} />
            <div className="preview-foot">
              <span>Preview at expiration · {chain.symbol}</span>
              <button
                type="button"
                className="preview-apply"
                onClick={() => choose(hovered.id)}
              >
                Use strategy
                <Icon name="arrow-right" size={13} />
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

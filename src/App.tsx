import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { BuildMenu } from "./components/BuildMenu";
import { Icon } from "./components/Icon";
import { LearnPage } from "./components/LearnPage";
import { MetricsGrid } from "./components/MetricsGrid";
import { OptionChain } from "./components/OptionChain";
import { PayoffChart, type PayoffUnit } from "./components/PayoffChart";
import { PayoffTable } from "./components/PayoffTable";
import { StrategyBuilder } from "./components/StrategyBuilder";
import { StrategyKnowledge } from "./components/StrategyKnowledge";
import {
  formatMoney,
  formatSignedMoney,
  formatSignedPercent,
} from "./lib/format";
import {
  getCurrentAccount,
  saveAccountPreferences,
  signOut,
  type Account,
} from "./lib/account";
import { useSettings, type Language, type Theme } from "./lib/i18n";
import {
  atmStrike,
  generateChain,
  getExpirations,
  SYMBOLS,
} from "./lib/market";
import {
  buildCustomLeg,
  buildPreset,
  calculateMetrics,
  repriceLeg,
  type Leg,
  type LegAction,
} from "./lib/strategy";

const INITIAL_SYMBOL = 0;
const INITIAL_DAYS = getExpirations()[4].days;
const INITIAL_PRESET = "long-call";
const initialChain = generateChain(SYMBOLS[INITIAL_SYMBOL], INITIAL_DAYS);
const GUEST_STRATEGIES = [
  { id: "long-call", label: "guest.buyCall", icon: "call", action: "buy" },
  { id: "short-call", label: "guest.sellCall", icon: "call", action: "sell" },
  { id: "long-put", label: "guest.buyPut", icon: "put", action: "buy" },
  {
    id: "cash-secured-put",
    label: "guest.sellPut",
    icon: "put",
    action: "sell",
  },
] as const;

const DATE_LOCALES: Record<Language, string> = {
  en: "en-US",
  es: "es-ES",
};

export default function App() {
  const { t, language, theme, setTheme, setLanguage } = useSettings();
  const [account, setAccount] = useState<Account | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const profileMenuTriggerRef = useRef<HTMLButtonElement>(null);
  const [settingsDraft, setSettingsDraft] = useState<{
    language: Language;
    theme: Theme;
  }>({ language, theme });
  const [accountNotice, setAccountNotice] = useState("");
  const [view, setView] = useState<"simulator" | "learn">(() =>
    typeof window !== "undefined" && window.location.hash === "#learn"
      ? "learn"
      : "simulator",
  );
  const [symbolIndex, setSymbolIndex] = useState(INITIAL_SYMBOL);
  const [days, setDays] = useState(INITIAL_DAYS);
  const [presetId, setPresetId] = useState(INITIAL_PRESET);
  const [legs, setLegs] = useState<Leg[]>(() =>
    buildPreset(INITIAL_PRESET, initialChain),
  );
  const [chartView, setChartView] = useState<"chart" | "table">("chart");
  const [chartUnit, setChartUnit] = useState<PayoffUnit>("money");

  const info = SYMBOLS[symbolIndex];
  const chain = useMemo(() => generateChain(info, days), [info, days]);
  const metrics = useMemo(
    () => calculateMetrics(legs, chain.spot, days, info.baseIV),
    [legs, chain, days, info.baseIV],
  );
  const expirations = useMemo(
    () => getExpirations(DATE_LOCALES[language]),
    [language],
  );

  useEffect(() => {
    const syncView = () => {
      setView(window.location.hash === "#learn" ? "learn" : "simulator");
    };
    window.addEventListener("hashchange", syncView);
    return () => window.removeEventListener("hashchange", syncView);
  }, []);

  useEffect(() => {
    getCurrentAccount()
      .then((currentAccount) => {
        setAccount(currentAccount);
        if (currentAccount) {
          setLanguage(currentAccount.language);
          setTheme(currentAccount.theme);
        }
      })
      .catch(() => setAccountNotice("auth.loadError"))
      .finally(() => setAuthLoading(false));

    const authResult = new URLSearchParams(window.location.search).get("auth");
    if (authResult === "failed" || authResult === "unavailable") {
      setAccountNotice(
        authResult === "unavailable" ? "auth.unavailable" : "auth.loginFailed",
      );
      window.history.replaceState(
        null,
        "",
        window.location.pathname + window.location.hash,
      );
    }
  }, [setLanguage, setTheme]);

  useEffect(() => {
    if (authLoading || account || view !== "learn") return;
    setView("simulator");
    window.history.replaceState(
      null,
      "",
      window.location.pathname + window.location.search,
    );
  }, [account, authLoading, view]);

  useEffect(() => {
    if (!profileMenuOpen) return;

    profileMenuRef.current
      ?.querySelector<HTMLButtonElement>('[role="menuitem"]')
      ?.focus();

    function closeOnOutsidePointer(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !profileMenuRef.current?.contains(event.target)
      ) {
        setProfileMenuOpen(false);
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setProfileMenuOpen(false);
      profileMenuTriggerRef.current?.focus();
    }

    document.addEventListener("pointerdown", closeOnOutsidePointer);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [profileMenuOpen]);

  function openSettings() {
    if (!account) return;
    setProfileMenuOpen(false);
    setSettingsDraft({ language, theme });
    setAccountNotice("");
    setSettingsOpen(true);
  }

  async function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSettingsSaving(true);
    setAccountNotice("");
    try {
      const saved = await saveAccountPreferences(
        settingsDraft.language,
        settingsDraft.theme,
      );
      setLanguage(saved.language);
      setTheme(saved.theme);
      setAccount((current) =>
        current ? { ...current, ...saved } : current,
      );
      setSettingsOpen(false);
      setAccountNotice("auth.saved");
    } catch {
      setAccountNotice("auth.saveError");
    } finally {
      setSettingsSaving(false);
    }
  }

  async function handleSignOut() {
    setAccountNotice("");
    try {
      await signOut();
      setAccount(null);
      setSettingsOpen(false);
      setProfileMenuOpen(false);
      setLanguage("en");
      setTheme("dark");
      setPresetId(INITIAL_PRESET);
      setLegs(buildPreset(INITIAL_PRESET, chain));
    } catch {
      setAccountNotice("auth.logoutError");
    }
  }

  function selectSymbol(index: number) {
    if (index === symbolIndex) return;
    const nextInfo = SYMBOLS[index];
    const nextChain = generateChain(nextInfo, days);
    setSymbolIndex(index);
    setLegs((current) =>
      presetId === "custom"
        ? current.map((leg) => repriceLeg(leg, nextChain))
        : buildPreset(presetId, nextChain),
    );
  }

  function selectExpiration(nextDays: number) {
    if (nextDays === days) return;
    const nextChain = generateChain(info, nextDays);
    setDays(nextDays);
    setLegs((current) =>
      presetId === "custom"
        ? current.map((leg) => repriceLeg(leg, nextChain))
        : buildPreset(presetId, nextChain),
    );
  }

  function selectPreset(id: string) {
    if (id === "custom") return;
    setPresetId(id);
    setLegs(buildPreset(id, chain));
  }

  function applyPreset(id: string) {
    if (view === "learn") openSimulator();
    selectPreset(id);
  }

  function addLeg(
    type: "call" | "put" | "stock",
    action: LegAction,
    strike: number,
  ) {
    setPresetId("custom");
    setLegs((current) => [
      ...current,
      buildCustomLeg(chain, type, action, strike),
    ]);
  }

  function addAtm(type: "call" | "put") {
    addLeg(type, "buy", atmStrike(chain));
  }

  function updateLeg(id: string, patch: Partial<Leg>) {
    setPresetId("custom");
    setLegs((current) =>
      current.map((leg) => {
        if (leg.id !== id) return leg;
        const next = { ...leg, ...patch };
        if (typeof next.quantity === "number") {
          next.quantity = Math.min(
            10000,
            Math.max(1, Number.isFinite(next.quantity) ? next.quantity : 1),
          );
        }
        if (typeof next.premium === "number") {
          next.premium = Math.min(
            1000000,
            Math.max(0, Number.isFinite(next.premium) ? next.premium : 0),
          );
        }
        return next;
      }),
    );
  }

  function removeLeg(id: string) {
    setPresetId("custom");
    setLegs((current) => current.filter((leg) => leg.id !== id));
  }

  function resetStrategy() {
    setPresetId(INITIAL_PRESET);
    setLegs(buildPreset(INITIAL_PRESET, chain));
  }

  function openLearn() {
    if (!account) return;
    setView("learn");
    window.location.hash = "learn";
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function openSimulator() {
    setView("simulator");
    window.history.replaceState(
      null,
      "",
      window.location.pathname + window.location.search,
    );
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  const positive = info.change >= 0;
  const capitalLabel = t(`capital.${metrics.capitalLabel}`);
  const showingLearn = account !== null && view === "learn";

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <svg
            className="brand-mark"
            viewBox="0 0 40 40"
            fill="none"
            aria-hidden="true"
          >
            <rect width="40" height="40" rx="11" fill="#0f766e" />
            <path
              d="M7 27 L15 27 L18 20 L23 14 L28 20 L33 13"
              stroke="#5eead4"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="15" cy="27" r="2.1" fill="#5eead4" />
            <circle cx="23" cy="14" r="2.1" fill="#5eead4" />
            <circle cx="33" cy="13" r="2.1" fill="#5eead4" />
          </svg>
          <div className="brand-text">
            <span className="brand-name">OptionsLab</span>
            <span className="brand-sub">{t("app.brandSub")}</span>
          </div>
          <span className="beta-badge">BETA</span>
        </div>

        {account && (
          <BuildMenu
            chain={chain}
            activePresetId={presetId}
            onSelect={applyPreset}
          />
        )}

        {showingLearn && (
          <div className="learn-header-label">
            <Icon name="book" size={15} />
            {t("app.options101")}
          </div>
        )}

        <div className="topbar-actions">
          {!showingLearn && (
            <div className="sim-badge">
              <span className="pulse" />
              {t("app.simulated")}
            </div>
          )}
          {account && (
            <button
              className={`learn-toggle ${showingLearn ? "active" : ""}`}
              onClick={showingLearn ? openSimulator : openLearn}
            >
              <Icon
                name={showingLearn ? "arrow-left" : "book"}
                size={15}
              />
              {showingLearn ? t("app.back") : t("app.learn")}
            </button>
          )}
          <div className="account-controls">
            {authLoading ? (
              <span className="account-loading" aria-label="Loading account" />
            ) : account ? (
              <>
                <div className="account-identity">
                  <div
                    className="profile-menu-wrap"
                    ref={profileMenuRef}
                    onBlur={(event) => {
                      if (
                        event.relatedTarget instanceof Node &&
                        !profileMenuRef.current?.contains(event.relatedTarget)
                      ) {
                        setProfileMenuOpen(false);
                      }
                    }}
                  >
                    <button
                      ref={profileMenuTriggerRef}
                      type="button"
                      className="account-avatar profile-menu-trigger"
                      aria-label={t("auth.profileMenu")}
                      aria-haspopup="menu"
                      aria-expanded={profileMenuOpen}
                      aria-controls="profile-menu"
                      title={t("auth.profileMenu")}
                      onClick={() =>
                        setProfileMenuOpen((isOpen) => !isOpen)
                      }
                    >
                      {account.displayName.slice(0, 1).toUpperCase()}
                    </button>
                    {profileMenuOpen && (
                      <div
                        id="profile-menu"
                        className="profile-menu"
                        role="menu"
                        aria-label={t("auth.profileMenu")}
                      >
                        <button
                          type="button"
                          className="profile-menu-item"
                          role="menuitem"
                          onClick={openSettings}
                        >
                          <span className="profile-menu-icon" aria-hidden="true">
                            <Icon name="settings" size={16} />
                          </span>
                          {t("auth.settings")}
                        </button>
                      </div>
                    )}
                  </div>
                  <span className="account-copy">
                    <strong>{account.displayName}</strong>
                    <span>{account.email}</span>
                  </span>
                </div>
                <button
                  type="button"
                  className="account-signout-button"
                  onClick={handleSignOut}
                  title={t("auth.signOut")}
                >
                  {t("auth.signOut")}
                </button>
              </>
            ) : (
              <button
                type="button"
                className="google-signin-button"
                onClick={() => window.location.assign("/api/auth/google")}
              >
                <span className="google-mark" aria-hidden="true">
                  G
                </span>
                {t("auth.googleSignIn")}
              </button>
            )}
            {accountNotice && (
              <span
                className={`account-notice ${accountNotice.endsWith("Error") || accountNotice === "auth.loginFailed" || accountNotice === "auth.unavailable" ? "error" : ""}`}
                role="status"
              >
                {t(accountNotice)}
              </span>
            )}
          </div>
        </div>
      </header>

      {showingLearn ? (
        <LearnPage onStart={openSimulator} />
      ) : (
        <>
          <div className="ticker-bar">
            <div className="ticker-main">
              <div className="ticker-symbol">{info.symbol}</div>
              <div className="ticker-name">
                {info.name} <span>·</span> {info.exchange}
              </div>
            </div>

            <div className="ticker-price">
              <strong>{formatMoney(info.spot)}</strong>
              <span className={`change-pill ${positive ? "profit" : "loss"}`}>
                {formatSignedMoney(info.change)} (
                {formatSignedPercent(info.changePct)})
              </span>
            </div>

            <nav className="symbol-tabs" aria-label={t("app.symbolsAria")}>
              {SYMBOLS.map((symbol, index) => (
                <button
                  key={symbol.symbol}
                  className={index === symbolIndex ? "active" : ""}
                  onClick={() => selectSymbol(index)}
                  aria-pressed={index === symbolIndex}
                >
                  <span className="sym">{symbol.symbol}</span>
                  <span
                    className={
                      symbol.change >= 0 ? "text-profit tiny" : "text-loss tiny"
                    }
                  >
                    {formatSignedPercent(symbol.changePct)}
                  </span>
                </button>
              ))}
            </nav>

            <div className="expiry-picker">
              <span className="picker-label">{t("app.expiration")}</span>
              <div className="expiry-pills">
                {expirations.map((expiration) => (
                  <button
                    key={expiration.days}
                    className={expiration.days === days ? "active" : ""}
                    onClick={() => selectExpiration(expiration.days)}
                  >
                    <strong>{expiration.dteLabel}</strong>
                    <span>{expiration.dateLabel}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {!account && !authLoading && (
            <section
              className="guest-strategy-section"
              aria-labelledby="guest-strategies-title"
            >
              <div className="guest-strategy-heading">
                <h2 id="guest-strategies-title">
                  {t("guest.strategiesTitle")}
                </h2>
                <p>{t("guest.strategiesDescription")}</p>
              </div>
              <div
                className="guest-strategy-grid"
                role="group"
                aria-label={t("guest.strategiesLabel")}
              >
                {GUEST_STRATEGIES.map((strategy) => (
                  <button
                    className={`guest-strategy-button ${strategy.action} ${
                      presetId === strategy.id ? "active" : ""
                    }`}
                    key={strategy.id}
                    type="button"
                    onClick={() => selectPreset(strategy.id)}
                    aria-pressed={presetId === strategy.id}
                  >
                    <Icon name={strategy.icon} size={19} />
                    <span>{t(strategy.label)}</span>
                    <Icon name="arrow-right" size={15} />
                  </button>
                ))}
              </div>
              <aside className="guest-strategy-banner">
                <div className="guest-strategy-banner-copy">
                  <Icon name="spark" size={19} />
                  <div>
                    <strong>{t("guest.signInTitle")}</strong>
                    <span>{t("guest.signInText")}</span>
                  </div>
                </div>
                <button
                  type="button"
                  className="google-signin-button"
                  onClick={() => window.location.assign("/api/auth/google")}
                >
                  <span className="google-mark" aria-hidden="true">
                    G
                  </span>
                  {t("auth.googleSignIn")}
                </button>
              </aside>
            </section>
          )}

          <main className="content">
            <div className="top-grid">
              <StrategyBuilder
                chain={chain}
                legs={legs}
                presetId={presetId}
                onLegChange={updateLeg}
                onRemoveLeg={removeLeg}
                onAddAtm={addAtm}
                onAddStock={() => addLeg("stock", "buy", 0)}
                onReset={resetStrategy}
              />
              <MetricsGrid metrics={metrics} />
            </div>

            {legs.length > 0 && (
              <StrategyKnowledge
                presetId={presetId}
                legs={legs}
                metrics={metrics}
                symbol={info.symbol}
                spot={info.spot}
              />
            )}

            <section className="panel chart-panel">
              <div className="panel-head">
                <div>
                  <h2>
                    {t(
                      chartView === "chart"
                        ? "app.payoffTitle"
                        : "app.payoffTableTitle",
                    )}
                  </h2>
                  <p className="panel-sub">
                    {t(
                      chartView === "chart"
                        ? "app.payoffSub"
                        : "app.payoffTableSub",
                    )}
                  </p>
                </div>
                <div className="chart-head-tools">
                  <div className="chart-controls">
                    <div
                      className="segmented"
                      role="group"
                      aria-label={t("app.payoffView")}
                    >
                      <button
                        className={chartView === "chart" ? "active" : ""}
                        onClick={() => setChartView("chart")}
                        aria-pressed={chartView === "chart"}
                        title={t("app.chart")}
                      >
                        <Icon name="chart" size={15} />
                        {t("app.chart")}
                      </button>
                      <button
                        className={chartView === "table" ? "active" : ""}
                        onClick={() => setChartView("table")}
                        aria-pressed={chartView === "table"}
                        title={t("app.table")}
                      >
                        <Icon name="table" size={15} />
                        {t("app.table")}
                      </button>
                    </div>
                    <div
                      className="segmented"
                      role="group"
                      aria-label={t("app.units")}
                    >
                      <button
                        className={chartUnit === "money" ? "active" : ""}
                        onClick={() => setChartUnit("money")}
                        aria-pressed={chartUnit === "money"}
                        aria-label={t("app.showMoney")}
                        title={t("app.showMoney")}
                      >
                        <Icon name="coin" size={16} />
                      </button>
                      <button
                        className={chartUnit === "percent" ? "active" : ""}
                        onClick={() => setChartUnit("percent")}
                        aria-pressed={chartUnit === "percent"}
                        aria-label={t("app.showPercent", { capital: capitalLabel })}
                        title={t("app.showPercent", { capital: capitalLabel })}
                      >
                        <Icon name="percent" size={16} />
                      </button>
                    </div>
                  </div>
                  <div className="chart-stats">
                    <div>
                      <span>{t("common.spot")}</span>
                      <strong>{formatMoney(info.spot)}</strong>
                    </div>
                    <div>
                      <span>{t("common.dte")}</span>
                      <strong>{days}</strong>
                    </div>
                    <div>
                      <span>{t("common.legs")}</span>
                      <strong>{legs.length}</strong>
                    </div>
                  </div>
                </div>
              </div>
              {chartView === "chart" ? (
                <PayoffChart
                  legs={legs}
                  spot={info.spot}
                  days={days}
                  metrics={metrics}
                  unit={chartUnit}
                />
              ) : (
                <PayoffTable
                  legs={legs}
                  spot={info.spot}
                  days={days}
                  metrics={metrics}
                  unit={chartUnit}
                />
              )}
            </section>

            <OptionChain chain={chain} onAddLeg={addLeg} />

            <footer className="footer">
              <span>{t("app.footer")}</span>
              <span>{t("app.notAdvice")}</span>
            </footer>
          </main>
        </>
      )}
      {settingsOpen && account && (
        <div
          className="settings-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSettingsOpen(false);
            }
          }}
        >
          <section
            className="settings-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="account-settings-title"
          >
            <div className="settings-dialog-head">
              <div>
                <h2 id="account-settings-title">{t("auth.settingsTitle")}</h2>
                <p>{t("auth.settingsDescription")}</p>
              </div>
              <button
                type="button"
                className="account-settings-button"
                onClick={() => setSettingsOpen(false)}
                aria-label={t("auth.cancel")}
              >
                <Icon name="close" size={16} />
              </button>
            </div>
            <div className="settings-account-summary">
              <strong>{account.displayName}</strong>
              <span>{account.email}</span>
              <small>
                {t("auth.lastLogin")}:{" "}
                {new Intl.DateTimeFormat(
                  language === "es" ? "es-ES" : "en-US",
                  { dateStyle: "medium", timeStyle: "short" },
                ).format(new Date(account.lastLoginAt))}
              </small>
            </div>
            <form onSubmit={saveSettings}>
              <label className="settings-field">
                <span>{t("auth.language")}</span>
                <select
                  value={settingsDraft.language}
                  onChange={(event) =>
                    setSettingsDraft((current) => ({
                      ...current,
                      language: event.target.value === "es" ? "es" : "en",
                    }))
                  }
                >
                  <option value="en">English</option>
                  <option value="es">Español</option>
                </select>
              </label>
              <label className="settings-field">
                <span>{t("auth.theme")}</span>
                <select
                  value={settingsDraft.theme}
                  onChange={(event) =>
                    setSettingsDraft((current) => ({
                      ...current,
                      theme: event.target.value === "light" ? "light" : "dark",
                    }))
                  }
                >
                  <option value="dark">{t("auth.dark")}</option>
                  <option value="light">{t("auth.light")}</option>
                </select>
              </label>
              <div className="settings-actions">
                <button
                  type="button"
                  className="account-signout-button"
                  onClick={() => setSettingsOpen(false)}
                >
                  {t("auth.cancel")}
                </button>
                <button
                  type="submit"
                  className="settings-save-button"
                  disabled={settingsSaving}
                >
                  {settingsSaving ? t("auth.saving") : t("auth.save")}
                </button>
              </div>
              {accountNotice && (
                <p className="settings-error" role="alert">
                  {t(accountNotice)}
                </p>
              )}
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

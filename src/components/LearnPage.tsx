import { useMemo, useState } from "react";
import { useSettings } from "../lib/i18n";
import {
  LEARN_CONTENT,
  type LearnContent,
  type LearnScenario,
  type ScenarioChart,
} from "../lib/learnContent";
import { Icon } from "./Icon";

interface LearnPageProps {
  onStart: () => void;
}

interface LearnSearchItem {
  sectionId: string;
  sectionTitle: string;
  title: string;
  text: string;
}

function createSearchItems(content: LearnContent): LearnSearchItem[] {
  return [
    ...content.basics.terms.map((term) => ({
      sectionId: "basics",
      sectionTitle: content.basics.title,
      title: term.term,
      text: term.text,
    })),
    ...content.basics.steps.map((step) => ({
      sectionId: "basics",
      sectionTitle: content.basics.title,
      title: step.title,
      text: step.text,
    })),
    {
      sectionId: "basics",
      sectionTitle: content.basics.title,
      title: content.basics.formulaTitle,
      text: content.basics.formulaText,
    },
    ...content.scenarios.items.map((scenario) => ({
      sectionId: "scenarios",
      sectionTitle: content.scenarios.title,
      title: scenario.title,
      text: [
        scenario.story,
        scenario.risk,
        scenario.reward,
        ...scenario.outcomes.flatMap((outcome) => [
          outcome.label,
          outcome.detail,
        ]),
      ].join(" "),
    })),
    {
      sectionId: "scenarios",
      sectionTitle: content.scenarios.title,
      title: content.scenarios.cheatTitle,
      text: [
        content.scenarios.cheatSub,
        content.scenarios.cheatNote,
        ...content.scenarios.cheatRows.flatMap((row) => Object.values(row)),
      ].join(" "),
    },
    ...content.greeks.items.map((greek) => ({
      sectionId: "greeks",
      sectionTitle: content.greeks.title,
      title: greek.name,
      text: [greek.tag, greek.text, greek.example, greek.note].join(" "),
    })),
    {
      sectionId: "greeks",
      sectionTitle: content.greeks.title,
      title: content.greeks.ruleTitle,
      text: content.greeks.ruleText,
    },
    ...content.faq.items.map((faq) => ({
      sectionId: "faq",
      sectionTitle: content.faq.title,
      title: faq.question,
      text: faq.answer,
    })),
  ];
}

function normalizeSearchText(text: string) {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function MiniPayoff({ variant, label }: { variant: ScenarioChart; label: string }) {
  const { t } = useSettings();
  const paths: Record<ScenarioChart, string> = {
    "long-call": "M10 82 L110 82 L200 12",
    "short-call": "M10 18 L110 18 L200 88",
    "long-put": "M10 12 L110 82 L200 82",
    "short-put": "M10 88 L110 18 L200 18",
  };

  return (
    <svg
      className="mini-payoff"
      viewBox="0 0 220 100"
      role="img"
      aria-label={`${label} · ${t("common.atExpiration")}`}
    >
      <line x1="8" y1="50" x2="212" y2="50" className="mp-zero" />
      <line x1="110" y1="8" x2="110" y2="92" className="mp-strike" />
      <path d={paths[variant]} className="mp-line" />
    </svg>
  );
}

const PRICE_MIN = 250000;
const PRICE_MAX = 350000;
const STRIKE = 300000;
const PREMIUM = 5000;
const CHART = { left: 62, right: 578, top: 18, bottom: 205 };

function payoffAtExpiration(position: ScenarioChart, price: number) {
  const intrinsic =
    position.endsWith("call")
      ? Math.max(price - STRIKE, 0)
      : Math.max(STRIKE - price, 0);
  return position.startsWith("long")
    ? intrinsic - PREMIUM
    : PREMIUM - intrinsic;
}

interface PayoffPlaygroundProps {
  scenarios: LearnScenario[];
  selected: ScenarioChart;
  price: number;
  onSelect: (position: ScenarioChart) => void;
  onPriceChange: (price: number) => void;
}

function PayoffPlayground({
  scenarios,
  selected,
  price,
  onSelect,
  onPriceChange,
}: PayoffPlaygroundProps) {
  const { language, t } = useSettings();
  const scenario = scenarios.find((item) => item.chart === selected) ?? scenarios[0];
  const numberLocale = language === "es" ? "es-ES" : "en-US";
  const money = new Intl.NumberFormat(numberLocale, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
  const compactMoney = new Intl.NumberFormat(numberLocale, {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 0,
  });
  const points = Array.from({ length: 51 }, (_, index) => {
    const underlying = PRICE_MIN + ((PRICE_MAX - PRICE_MIN) * index) / 50;
    return { underlying, pnl: payoffAtExpiration(selected, underlying) };
  });
  const minPnl = Math.min(0, ...points.map((point) => point.pnl));
  const maxPnl = Math.max(0, ...points.map((point) => point.pnl));
  const padding = Math.max((maxPnl - minPnl) * 0.08, 1000);
  const yMin = minPnl - padding;
  const yMax = maxPnl + padding;
  const xFor = (underlying: number) =>
    CHART.left +
    ((underlying - PRICE_MIN) / (PRICE_MAX - PRICE_MIN)) *
      (CHART.right - CHART.left);
  const yFor = (pnl: number) =>
    CHART.bottom -
    ((pnl - yMin) / (yMax - yMin)) * (CHART.bottom - CHART.top);
  const payoffPath = points
    .map(
      (point, index) =>
        `${index === 0 ? "M" : "L"}${xFor(point.underlying).toFixed(1)} ${yFor(point.pnl).toFixed(1)}`,
    )
    .join(" ");
  const currentPnl = payoffAtExpiration(selected, price);
  const breakEven = selected.endsWith("call")
    ? STRIKE + PREMIUM
    : STRIKE - PREMIUM;
  const resultKey =
    currentPnl === 0
      ? "learn.playground.resultEven"
      : currentPnl > 0
        ? "learn.playground.resultProfit"
        : "learn.playground.resultLoss";
  const resultValue = money.format(Math.abs(currentPnl));

  return (
    <div className={`payoff-playground ${scenario.tone}`}>
      <div className="playground-positions" role="group" aria-label={t("learn.playground.position")}>
        {scenarios.map((item) => (
          <button
            type="button"
            className={`playground-position ${item.side} ${
              item.chart === selected ? "active" : ""
            }`}
            key={item.chart}
            onClick={() => onSelect(item.chart)}
            aria-pressed={item.chart === selected}
          >
            <Icon name={item.icon} size={19} />
            <span>
              <small>{item.sideLabel}</small>
              <strong>{item.typeLabel}</strong>
            </span>
          </button>
        ))}
      </div>

      <div className="playground-main">
        <div className="playground-stats">
          <div>
            <span>{t("learn.playground.currentPrice")}</span>
            <strong>{money.format(price)}</strong>
          </div>
          <div>
            <span>{t("learn.playground.strike")}</span>
            <strong>{money.format(STRIKE)}</strong>
          </div>
          <div>
            <span>{t("learn.playground.premium")}</span>
            <strong>{money.format(PREMIUM)}</strong>
          </div>
          <div>
            <span>{t("learn.playground.breakEven")}</span>
            <strong>{money.format(breakEven)}</strong>
          </div>
        </div>

        <svg
          className="playground-chart"
          viewBox="0 0 600 250"
          role="img"
          aria-label={t("learn.playground.chartAria", {
            position: scenario.title,
          })}
        >
          <line
            x1={CHART.left}
            x2={CHART.right}
            y1={yFor(0)}
            y2={yFor(0)}
            className="playground-zero"
          />
          <line
            x1={xFor(STRIKE)}
            x2={xFor(STRIKE)}
            y1={CHART.top}
            y2={CHART.bottom}
            className="playground-strike"
          />
          <line
            x1={xFor(price)}
            x2={xFor(price)}
            y1={CHART.top}
            y2={CHART.bottom}
            className="playground-current"
          />
          <path d={payoffPath} className="playground-line" />
          <circle
            cx={xFor(price)}
            cy={yFor(currentPnl)}
            r="6"
            className={`playground-point ${currentPnl >= 0 ? "profit" : "loss"}`}
          />
          <text x={CHART.left} y="232" className="playground-axis-label">
            {compactMoney.format(PRICE_MIN)}
          </text>
          <text
            x={xFor(STRIKE)}
            y="232"
            textAnchor="middle"
            className="playground-axis-label"
          >
            {t("learn.playground.strikeAxis")}
          </text>
          <text
            x={CHART.right}
            y="232"
            textAnchor="end"
            className="playground-axis-label"
          >
            {compactMoney.format(PRICE_MAX)}
          </text>
          <text x="8" y={CHART.top + 4} className="playground-axis-label">
            {compactMoney.format(yMax)}
          </text>
          <text x="8" y={yFor(0) + 4} className="playground-axis-label">
            $0
          </text>
          <text x="8" y={CHART.bottom} className="playground-axis-label">
            {compactMoney.format(yMin)}
          </text>
        </svg>

        <label className="playground-slider-label" htmlFor="learn-price-slider">
          <span>{t("learn.playground.priceAtExpiration")}</span>
          <strong>{money.format(price)}</strong>
        </label>
        <input
          id="learn-price-slider"
          className="playground-slider"
          type="range"
          min={PRICE_MIN}
          max={PRICE_MAX}
          step={1000}
          value={price}
          onChange={(event) => onPriceChange(Number(event.target.value))}
          aria-valuetext={money.format(price)}
        />

        <div className={`playground-result ${currentPnl >= 0 ? "profit" : "loss"}`}>
          <Icon name={currentPnl >= 0 ? "check" : "alert"} size={18} />
          <p>
            {t(resultKey, {
              price: money.format(price),
              value: resultValue,
            })}
          </p>
        </div>
        <p className="playground-note">{t("learn.playground.note")}</p>
      </div>
    </div>
  );
}

export function LearnPage({ onStart }: LearnPageProps) {
  const { language, t } = useSettings();
  const content = LEARN_CONTENT[language];
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPosition, setSelectedPosition] =
    useState<ScenarioChart>("long-call");
  const [playgroundPrice, setPlaygroundPrice] = useState(320000);
  const searchItems = useMemo(() => createSearchItems(content), [content]);
  const normalizedQuery = normalizeSearchText(searchQuery.trim());
  const searchResults = normalizedQuery
    ? searchItems.filter((item) =>
        normalizeSearchText(
          `${item.sectionTitle} ${item.title} ${item.text}`,
        ).includes(normalizedQuery),
      )
    : [];

  function jump(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <main className="learn-page">
      <section className="learn-search">
        <label htmlFor="learn-search-input">{t("learn.searchLabel")}</label>
        <input
          id="learn-search-input"
          type="search"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          placeholder={t("learn.searchPlaceholder")}
          autoComplete="off"
        />
        {normalizedQuery && (
          <div
            id="learn-search-results"
            className="learn-search-results"
            aria-live="polite"
          >
            <p className="learn-search-count">
              {searchResults.length > 0
                ? t("learn.searchMatches", { count: searchResults.length })
                : t("learn.searchNoResults")}
            </p>
            {searchResults.length > 0 && (
              <div className="learn-search-result-grid">
                {searchResults.map((result) => (
                  <button
                    className="learn-search-result"
                    key={`${result.sectionId}-${result.title}`}
                    onClick={() => jump(result.sectionId)}
                  >
                    <strong>{result.title}</strong>
                    <span>{result.text}</span>
                    <small>
                      {result.sectionTitle}
                      <Icon name="arrow-right" size={14} />
                    </small>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      <section className="learn-hero">
        <div className="learn-hero-copy">
          <span className="learn-eyebrow">
            <Icon name="book" size={15} /> {content.eyebrow}
          </span>
          <h1>{content.heroTitle}</h1>
          <p>
            {content.heroIntro.map((part, index) =>
              part.strong ? (
                <strong key={index}>{part.text}</strong>
              ) : (
                <span key={index}>{part.text}</span>
              ),
            )}
          </p>
          <div className="hero-actions">
            <button className="primary-btn" onClick={onStart}>
              {content.openSimulator} <Icon name="arrow-right" size={16} />
            </button>
            <button className="text-btn" onClick={() => jump("scenarios")}>
              {content.jumpScenarios}
            </button>
          </div>
          <div className="hero-stats">
            {content.heroStats.map((stat) => (
              <div key={stat.label}>
                <span>{stat.label}</span>
                <strong>{stat.value}</strong>
              </div>
            ))}
          </div>
        </div>

        <div className="house-art" aria-hidden="true">
          <svg viewBox="0 0 380 280">
            <defs>
              <radialGradient id="house-glow" cx="50%" cy="45%" r="60%">
                <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#2dd4bf" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="190" cy="135" r="130" fill="url(#house-glow)" />
            <path
              d="M64 150 L190 50 L316 150"
              fill="#0f2430"
              stroke="#2dd4bf"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <rect
              x="96"
              y="150"
              width="188"
              height="105"
              rx="4"
              fill="#0e1b27"
              stroke="#2dd4bf"
              strokeWidth="2"
            />
            <rect
              x="170"
              y="196"
              width="40"
              height="59"
              rx="3"
              fill="#122f3a"
              stroke="#5eead4"
              strokeWidth="1.6"
            />
            <rect
              x="114"
              y="166"
              width="36"
              height="28"
              rx="3"
              fill="#122f3a"
              stroke="#5eead4"
              strokeWidth="1.6"
            />
            <rect
              x="230"
              y="166"
              width="36"
              height="28"
              rx="3"
              fill="#122f3a"
              stroke="#5eead4"
              strokeWidth="1.6"
            />
            <line
              x1="22"
              y1="255"
              x2="358"
              y2="255"
              stroke="#64748b"
              strokeDasharray="5 6"
              opacity="0.7"
            />
            <text x="190" y="274" textAnchor="middle" className="house-axis">
              {content.houseAxis}
            </text>
          </svg>
          <span className="house-badge call">
            <Icon name="call" size={17} />
            <span>
              <strong>{content.houseBadges.callTitle}</strong>
              <small>{content.houseBadges.callSub}</small>
            </span>
          </span>
          <span className="house-badge put">
            <Icon name="put" size={17} />
            <span>
              <strong>{content.houseBadges.putTitle}</strong>
              <small>{content.houseBadges.putSub}</small>
            </span>
          </span>
          <span className="house-badge premium">
            <Icon name="coin" size={17} />
            <span>
              <strong>{content.houseBadges.premiumTitle}</strong>
              <small>{content.houseBadges.premiumSub}</small>
            </span>
          </span>
        </div>
      </section>

      <nav className="learn-toc" aria-label={content.nav[0]?.label}>
        {content.nav.map((item) => (
          <button key={item.id} onClick={() => jump(item.id)}>
            {item.label}
          </button>
        ))}
      </nav>

      <section id="basics" className="learn-section">
        <div className="section-heading">
          <span className="section-kicker">{content.basics.kicker}</span>
          <h2>{content.basics.title}</h2>
          <p>{content.basics.intro}</p>
        </div>
        <div className="vocab-grid">
          {content.basics.terms.map((term) => (
            <article className="vocab-card" key={term.term}>
              <span className="vocab-icon">
                <Icon name={term.icon} size={20} />
              </span>
              <h3>{term.term}</h3>
              <p>{term.text}</p>
            </article>
          ))}
        </div>

        <div className="deal-steps">
          {content.basics.steps.map((step, index) => (
            <div className="deal-step" key={step.title}>
              <span className="step-number">{index + 1}</span>
              <Icon name={step.icon} size={21} />
              <div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="contract-flow">
          <h3>{t("learn.flow.title")}</h3>
          <div className="contract-flow-visual">
            <article className="contract-flow-party buyer">
              <span className="contract-flow-icon">
                <Icon name="shield" size={21} />
              </span>
              <div>
                <strong>{t("learn.flow.buyer")}</strong>
                <span>{t("learn.flow.pays")}</span>
                <small>{t("learn.flow.right")}</small>
              </div>
            </article>
            <div className="contract-flow-arrows" aria-hidden="true">
              <span>
                <Icon name="coin" size={15} />
                <Icon name="arrow-right" size={15} />
              </span>
              <span>
                <Icon name="contract" size={15} />
                <Icon name="arrow-left" size={15} />
              </span>
            </div>
            <article className="contract-flow-party seller">
              <span className="contract-flow-icon">
                <Icon name="contract" size={21} />
              </span>
              <div>
                <strong>{t("learn.flow.seller")}</strong>
                <span>{t("learn.flow.collects")}</span>
                <small>{t("learn.flow.obligation")}</small>
              </div>
            </article>
          </div>
        </div>

        <div className="formula-callout">
          <span className="formula-icon">
            <Icon name="spark" size={20} />
          </span>
          <div>
            <strong>{content.basics.formulaTitle}</strong>
            <p>{content.basics.formulaText}</p>
          </div>
        </div>
      </section>

      <section id="scenarios" className="learn-section">
        <div className="section-heading">
          <span className="section-kicker">
            {content.scenarios.kicker}
          </span>
          <h2>{content.scenarios.title}</h2>
          <p>{content.scenarios.intro}</p>
        </div>

        <div id="playground" className="playground-section">
          <div className="playground-heading">
            <span className="playground-heading-icon">
              <Icon name="chart" size={19} />
            </span>
            <div>
              <span className="section-kicker">
                {t("learn.playground.eyebrow")}
              </span>
              <h3>{t("learn.playground.title")}</h3>
              <p>{t("learn.playground.intro")}</p>
            </div>
          </div>
          <PayoffPlayground
            scenarios={content.scenarios.items}
            selected={selectedPosition}
            price={playgroundPrice}
            onSelect={setSelectedPosition}
            onPriceChange={setPlaygroundPrice}
          />
        </div>

        <div className="scenario-grid">
          {content.scenarios.items.map((scenario) => (
            <article
              className={`scenario-card ${scenario.tone}`}
              key={`${scenario.side}-${scenario.type}`}
            >
              <div className="scenario-top">
                <span className={`scenario-icon ${scenario.tone}`}>
                  <Icon name={scenario.icon} size={22} />
                </span>
                <span className={`side-badge ${scenario.side}`}>
                  {scenario.sideLabel}
                </span>
                <span className="type-badge">{scenario.typeLabel}</span>
                <span className={`view-badge ${scenario.tone}`}>
                  {scenario.view}
                </span>
              </div>
              <h3>{scenario.title}</h3>
              <p className="scenario-story">{scenario.story}</p>

              <MiniPayoff variant={scenario.chart} label={scenario.title} />

              <div className="outcome-list">
                {scenario.outcomes.map((outcome) => (
                  <div className="outcome" key={outcome.label}>
                    <div>
                      <span>{outcome.label}</span>
                      <small>{outcome.detail}</small>
                    </div>
                    <strong className={outcome.tone}>
                      {outcome.value}
                    </strong>
                  </div>
                ))}
              </div>

              <div className="risk-row">
                <span>
                  <Icon name="shield" size={13} /> {scenario.risk}
                </span>
                <span>
                  <Icon name="spark" size={13} /> {scenario.reward}
                </span>
              </div>
              <button
                type="button"
                className="scenario-explore"
                onClick={() => {
                  setSelectedPosition(scenario.chart);
                  jump("playground");
                }}
              >
                {t("learn.playground.explore")}
                <Icon name="arrow-right" size={14} />
              </button>
            </article>
          ))}
        </div>

        <div className="cheat-sheet">
          <div className="cheat-head">
            <h3>{content.scenarios.cheatTitle}</h3>
            <p>{content.scenarios.cheatSub}</p>
          </div>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  {content.scenarios.cheatHeaders.map((header) => (
                    <th key={header}>{header}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {content.scenarios.cheatRows.map((row) => (
                  <tr key={row.position}>
                    <td>{row.position}</td>
                    <td>{row.view}</td>
                    <td>{row.premium}</td>
                    <td className="text-profit">{row.maxProfit}</td>
                    <td className="text-loss">{row.maxLoss}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="cheat-note">{content.scenarios.cheatNote}</p>
        </div>
      </section>

      <section id="greeks" className="learn-section">
        <div className="section-heading">
          <span className="section-kicker">{content.greeks.kicker}</span>
          <h2>{content.greeks.title}</h2>
          <p>{content.greeks.intro}</p>
        </div>

        <div className="greek-grid">
          {content.greeks.items.map((greek) => (
            <article className="greek-card" key={greek.name}>
              <div className="greek-head">
                <span className="greek-icon">
                  <Icon name={greek.icon} size={20} />
                </span>
                <div>
                  <h3>{greek.name}</h3>
                  <span>{greek.tag}</span>
                </div>
              </div>
              <p className="greek-text">{greek.text}</p>
              <p className="greek-example">
                <Icon name="home" size={13} /> {greek.example}
              </p>
              <p className="greek-note">{greek.note}</p>
            </article>
          ))}
        </div>

        <div className="formula-callout">
          <span className="formula-icon">
            <Icon name="info" size={20} />
          </span>
          <div>
            <strong>{content.greeks.ruleTitle}</strong>
            <p>{content.greeks.ruleText}</p>
          </div>
        </div>
      </section>

      <section id="faq" className="learn-section">
        <div className="section-heading">
          <span className="section-kicker">{content.faq.kicker}</span>
          <h2>{content.faq.title}</h2>
          <p>{content.faq.intro}</p>
        </div>

        <div className="faq-list">
          {content.faq.items.map((faq) => (
            <details key={faq.question}>
              <summary>
                <span>{faq.question}</span>
                <span className="faq-plus">+</span>
              </summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="learn-cta">
        <div>
          <span className="section-kicker">{content.cta.kicker}</span>
          <h2>{content.cta.title}</h2>
          <p>{content.cta.text}</p>
        </div>
        <button className="primary-btn" onClick={onStart}>
          {content.cta.button} <Icon name="arrow-right" size={16} />
        </button>
      </section>
    </main>
  );
}

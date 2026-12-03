import { Icon, type IconName } from "./Icon";

interface LearnPageProps {
  onStart: () => void;
}

type ScenarioChart = "long-call" | "short-call" | "long-put" | "short-put";

interface Scenario {
  side: "Buy" | "Sell";
  type: "Call" | "Put";
  title: string;
  view: string;
  tone: "bullish" | "bearish";
  icon: IconName;
  story: string;
  chart: ScenarioChart;
  outcomes: {
    label: string;
    detail: string;
    value: string;
    tone: "profit" | "loss";
  }[];
  risk: string;
  reward: string;
}

const SCENARIOS: Scenario[] = [
  {
    side: "Buy",
    type: "Call",
    title: "Buy a call",
    view: "Bullish",
    tone: "bullish",
    icon: "call",
    story:
      "You pay a $5,000 premium for the right to buy the house for $300,000 at any time in the next three months. You are never obligated to buy.",
    chart: "long-call",
    outcomes: [
      {
        label: "House rises to $340,000",
        detail:
          "Exercise the call: buy at $300k and own something worth $340k. Gain $40k minus the $5k premium.",
        value: "+$35,000",
        tone: "profit",
      },
      {
        label: "House stays below $300,000",
        detail:
          "Walk away. The deal is no longer useful, so you lose only the reservation fee.",
        value: "-$5,000",
        tone: "loss",
      },
    ],
    risk: "Max loss: $5,000",
    reward: "Max gain: unlimited",
  },
  {
    side: "Sell",
    type: "Call",
    title: "Sell a call",
    view: "Bearish / neutral",
    tone: "bearish",
    icon: "call",
    story:
      "You collect $5,000 and promise to sell the house for $300,000 if the buyer exercises. You now have an obligation, not a right.",
    chart: "short-call",
    outcomes: [
      {
        label: "House stays below $300,000",
        detail: "The buyer walks away and you keep the $5,000 premium.",
        value: "+$5,000",
        tone: "profit",
      },
      {
        label: "House rises to $340,000",
        detail:
          "You must sell a $340k house for $300k. That $40k shortfall minus the $5k fee leaves you down $35k.",
        value: "-$35,000",
        tone: "loss",
      },
    ],
    risk: "Max loss: unlimited",
    reward: "Max gain: $5,000",
  },
  {
    side: "Buy",
    type: "Put",
    title: "Buy a put",
    view: "Bearish",
    tone: "bearish",
    icon: "put",
    story:
      "You pay a $5,000 premium for the right to sell the house for $300,000 at any time in the next three months. It works like price insurance.",
    chart: "long-put",
    outcomes: [
      {
        label: "House falls to $260,000",
        detail:
          "Exercise the put: sell at $300k a house worth $260k. Gain $40k minus the $5k premium.",
        value: "+$35,000",
        tone: "profit",
      },
      {
        label: "House stays above $300,000",
        detail:
          "Let the option expire. You lose the premium, but the house can still be sold at the higher market price.",
        value: "-$5,000",
        tone: "loss",
      },
    ],
    risk: "Max loss: $5,000",
    reward: "Max gain: $295,000 (house to zero)",
  },
  {
    side: "Sell",
    type: "Put",
    title: "Sell a put",
    view: "Bullish / neutral",
    tone: "bullish",
    icon: "put",
    story:
      "You collect $5,000 and promise to buy the house for $300,000 if the buyer exercises. You are being paid to stand ready as a buyer.",
    chart: "short-put",
    outcomes: [
      {
        label: "House stays above $300,000",
        detail: "The buyer does not exercise and you keep the $5,000 premium.",
        value: "+$5,000",
        tone: "profit",
      },
      {
        label: "House falls to $260,000",
        detail:
          "You must buy a $260k house for $300k. That $40k loss minus the $5k fee leaves you down $35k.",
        value: "-$35,000",
        tone: "loss",
      },
    ],
    risk: "Max loss: $295,000 (house to zero)",
    reward: "Max gain: $5,000",
  },
];

const TERMS: { icon: IconName; term: string; text: string }[] = [
  {
    icon: "home",
    term: "Underlying",
    text: "The asset the option is about. In this guide, it is the house.",
  },
  {
    icon: "target",
    term: "Strike price",
    text: "The price locked into the contract. Here: $300,000.",
  },
  {
    icon: "calendar",
    term: "Expiration",
    text: "The deadline for using the option. Here: three months.",
  },
  {
    icon: "coin",
    term: "Premium",
    text: "The non-refundable fee for the right. Here: $5,000.",
  },
  {
    icon: "call",
    term: "Call",
    text: "The right to BUY the underlying at the strike price.",
  },
  {
    icon: "put",
    term: "Put",
    text: "The right to SELL the underlying at the strike price.",
  },
];

const GREEKS: {
  icon: IconName;
  name: string;
  tag: string;
  text: string;
  example: string;
  note: string;
}[] = [
  {
    icon: "delta",
    name: "Delta",
    tag: "Direction",
    text: "How much the option price moves when the underlying moves $1.",
    example:
      "A 0.50 delta option gains roughly $0.50 when the house rises $1.",
    note: "Calls run from 0 to +1; puts from -1 to 0. Delta is also used as a rough probability of finishing in the money.",
  },
  {
    icon: "gamma",
    name: "Gamma",
    tag: "Acceleration",
    text: "How quickly delta changes when the underlying moves.",
    example:
      "Near the $300,000 strike, a small move in the house price can change the deal's sensitivity quickly.",
    note: "Gamma is highest at the money and close to expiration.",
  },
  {
    icon: "theta",
    name: "Theta",
    tag: "Time decay",
    text: "How much value the option loses each day, all else equal.",
    example:
      "Your $5,000 reservation fee is worth less with every week that passes.",
    note: "Long options usually have negative theta; short options benefit from time passing.",
  },
  {
    icon: "vega",
    name: "Vega",
    tag: "Volatility",
    text: "How much the option price changes for a 1 percentage-point change in implied volatility.",
    example:
      "If a storm or a bidding war becomes more likely, the fee to lock in a price rises.",
    note: "Long options are usually long vega; short options are short vega.",
  },
  {
    icon: "rho",
    name: "Rho",
    tag: "Interest rates",
    text: "Sensitivity to a 1 percentage-point change in interest rates.",
    example:
      "Higher mortgage rates change what a future $300,000 purchase is worth today.",
    note: "Calls usually benefit from higher rates; puts usually lose value.",
  },
  {
    icon: "beta",
    name: "Beta",
    tag: "Market sensitivity",
    text: "How much a stock moves relative to the overall market. Beta is not a Greek.",
    example:
      "A holiday home may have a beta above 1 to the local tourism market.",
    note: "Beta 1 moves with the market; above 1 amplifies, below 1 dampens, and negative beta tends to move opposite.",
  },
  {
    icon: "volatility",
    name: "Implied volatility",
    tag: "Expected movement",
    text: "The market's forecast of future volatility, priced into the premium. It is not a Greek.",
    example:
      "Home insurance costs more before storm season, even if the house has not moved yet.",
    note: "Higher implied volatility makes options more expensive; lower volatility makes them cheaper.",
  },
  {
    icon: "scale",
    name: "Moneyness",
    tag: "Strike vs. price",
    text: "Whether an option is in the money, at the money or out of the money right now.",
    example:
      "With the house at $320,000, the $300,000 call is $20,000 in the money and the $300,000 put is out of the money.",
    note: "In the money has intrinsic value; at the money is near the current price; out of the money has only time value.",
  },
];

const FAQS: { question: string; answer: string }[] = [
  {
    question: "What is an option in one sentence?",
    answer:
      "An option is a contract that gives the buyer the right, but not the obligation, to buy (a call) or sell (a put) an asset at a fixed price before a set expiration date, in exchange for a premium.",
  },
  {
    question: "What is the difference between a call and a put?",
    answer:
      "A call gives you the right to buy the underlying at the strike price. A put gives you the right to sell it at the strike price. Calls are typically used when you expect the price to rise; puts when you expect it to fall or want downside protection.",
  },
  {
    question: "Why would anyone sell an option?",
    answer:
      "To collect the premium. The seller receives cash up front but takes on an obligation if the buyer exercises. In the house example, the seller of a call may already own the house (a covered call) or may be accepting a naked obligation.",
  },
  {
    question: "Can I lose more than the premium I pay?",
    answer:
      "If you buy an option, no: your maximum loss is the premium. If you sell an option, yes. A short call has theoretically unlimited loss, and a short put can lose up to the strike price minus the premium received.",
  },
  {
    question: "What happens at expiration?",
    answer:
      "If the option finishes in the money, the buyer can exercise it and the seller must honor the contract. If it finishes out of the money, it expires worthless. In real markets, many traders close their positions before expiration instead of exercising.",
  },
  {
    question: "What is implied volatility?",
    answer:
      "Implied volatility is the market's expectation of how much the underlying price will move in the future. It is reflected in option premiums: higher implied volatility means more expensive options, because large moves make the right to buy or sell more valuable.",
  },
  {
    question: "Is beta a Greek?",
    answer:
      "No. The Greeks measure how an option's price reacts to different forces. Beta measures how volatile a stock is relative to the overall market. Both are useful risk measures, but they describe different things.",
  },
  {
    question: "What is a break-even price?",
    answer:
      "The underlying price at which a strategy neither makes nor loses money at expiration, after accounting for the premium. For a $300,000 call bought for $5,000, the break-even is $305,000.",
  },
  {
    question: "What does 'in the money' mean?",
    answer:
      "A call is in the money when the underlying trades above the strike. A put is in the money when the underlying trades below the strike. At the money means the underlying is near the strike; out of the money means the option currently has no intrinsic value.",
  },
  {
    question: "Is OptionsLab real trading?",
    answer:
      "No. OptionsLab is an educational simulator. Quotes, implied volatility, volume and greeks are generated locally with a Black-Scholes model, and nothing in the app is investment advice.",
  },
];

const NAV = [
  { id: "basics", label: "The basics" },
  { id: "scenarios", label: "The 4 scenarios" },
  { id: "greeks", label: "Greeks & metrics" },
  { id: "faq", label: "FAQs" },
];

function MiniPayoff({ variant }: { variant: ScenarioChart }) {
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
      aria-label={`${variant.replace("-", " ")} payoff at expiration`}
    >
      <line x1="8" y1="50" x2="212" y2="50" className="mp-zero" />
      <line x1="110" y1="8" x2="110" y2="92" className="mp-strike" />
      <path d={paths[variant]} className="mp-line" />
    </svg>
  );
}

export function LearnPage({ onStart }: LearnPageProps) {
  function jump(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <main className="learn-page">
      <section className="learn-hero">
        <div className="learn-hero-copy">
          <span className="learn-eyebrow">
            <Icon name="book" size={15} /> Options 101
          </span>
          <h1>Options, explained with a house.</h1>
          <p>
            An option is a contract that gives you the right — but not the
            obligation — to buy or sell something at a fixed price before a set
            date. To make the mechanics concrete, imagine a{" "}
            <strong>$300,000 house</strong>, a{" "}
            <strong>three-month deadline</strong> and a{" "}
            <strong>$5,000 reservation fee</strong>.
          </p>
          <div className="hero-actions">
            <button className="primary-btn" onClick={onStart}>
              Open the simulator <Icon name="arrow-right" size={16} />
            </button>
            <button
              className="text-btn"
              onClick={() => jump("scenarios")}
            >
              Jump to the four scenarios
            </button>
          </div>
          <div className="hero-stats">
            <div>
              <span>Strike</span>
              <strong>$300,000</strong>
            </div>
            <div>
              <span>Premium</span>
              <strong>$5,000</strong>
            </div>
            <div>
              <span>Expiration</span>
              <strong>3 months</strong>
            </div>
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
              $300,000 strike
            </text>
          </svg>
          <span className="house-badge call">
            <Icon name="call" size={17} />
            <span>
              <strong>Call</strong>
              <small>right to buy</small>
            </span>
          </span>
          <span className="house-badge put">
            <Icon name="put" size={17} />
            <span>
              <strong>Put</strong>
              <small>right to sell</small>
            </span>
          </span>
          <span className="house-badge premium">
            <Icon name="coin" size={17} />
            <span>
              <strong>$5,000</strong>
              <small>premium</small>
            </span>
          </span>
        </div>
      </section>

      <nav className="learn-toc" aria-label="Tutorial sections">
        {NAV.map((item) => (
          <button key={item.id} onClick={() => jump(item.id)}>
            {item.label}
          </button>
        ))}
      </nav>

      <section id="basics" className="learn-section">
        <div className="section-heading">
          <span className="section-kicker">Start here</span>
          <h2>The six words you need</h2>
          <p>
            Every option trade, from a house to a stock, is built from the same
            vocabulary.
          </p>
        </div>
        <div className="vocab-grid">
          {TERMS.map((term) => (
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
          <div className="deal-step">
            <span className="step-number">1</span>
            <Icon name="coin" size={21} />
            <div>
              <h3>Pay the premium</h3>
              <p>You buy the right, not the obligation. The fee is non-refundable.</p>
            </div>
          </div>
          <div className="deal-step">
            <span className="step-number">2</span>
            <Icon name="chart" size={21} />
            <div>
              <h3>Watch the price</h3>
              <p>The house moves. The option gains or loses value with it.</p>
            </div>
          </div>
          <div className="deal-step">
            <span className="step-number">3</span>
            <Icon name="check" size={21} />
            <div>
              <h3>Exercise or walk away</h3>
              <p>Before expiration, use the right if it helps. Otherwise, let it expire.</p>
            </div>
          </div>
        </div>

        <div className="formula-callout">
          <span className="formula-icon">
            <Icon name="spark" size={20} />
          </span>
          <div>
            <strong>Premium = intrinsic value + time value</strong>
            <p>
              Intrinsic value is what the option would be worth if it expired
              right now. Time value is the extra you pay for the chance that it
              becomes more valuable before expiration.
            </p>
          </div>
        </div>
      </section>

      <section id="scenarios" className="learn-section">
        <div className="section-heading">
          <span className="section-kicker">The house deal</span>
          <h2>Four ways to trade the same house</h2>
          <p>
            Every option has a buyer and a seller. The buyer pays the premium
            and holds a right. The seller receives the premium and takes on an
            obligation. A call is about buying; a put is about selling.
          </p>
        </div>

        <div className="scenario-grid">
          {SCENARIOS.map((scenario) => (
            <article
              className={`scenario-card ${scenario.tone}`}
              key={`${scenario.side}-${scenario.type}`}
            >
              <div className="scenario-top">
                <span className={`scenario-icon ${scenario.tone}`}>
                  <Icon name={scenario.icon} size={22} />
                </span>
                <span className={`side-badge ${scenario.side.toLowerCase()}`}>
                  {scenario.side}
                </span>
                <span className="type-badge">{scenario.type}</span>
                <span className={`view-badge ${scenario.tone}`}>
                  {scenario.view}
                </span>
              </div>
              <h3>{scenario.title}</h3>
              <p className="scenario-story">{scenario.story}</p>

              <MiniPayoff variant={scenario.chart} />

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
            </article>
          ))}
        </div>

        <div className="cheat-sheet">
          <div className="cheat-head">
            <h3>The four positions at a glance</h3>
            <p>Using the $300,000 strike and $5,000 premium example.</p>
          </div>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Position</th>
                  <th>Market view</th>
                  <th>Premium</th>
                  <th>Max profit</th>
                  <th>Max loss</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Buy call</td>
                  <td>Bullish</td>
                  <td>Pay $5,000</td>
                  <td className="text-profit">Unlimited</td>
                  <td className="text-loss">$5,000</td>
                </tr>
                <tr>
                  <td>Sell call</td>
                  <td>Bearish / neutral</td>
                  <td>Receive $5,000</td>
                  <td className="text-profit">$5,000</td>
                  <td className="text-loss">Unlimited</td>
                </tr>
                <tr>
                  <td>Buy put</td>
                  <td>Bearish</td>
                  <td>Pay $5,000</td>
                  <td className="text-profit">$295,000</td>
                  <td className="text-loss">$5,000</td>
                </tr>
                <tr>
                  <td>Sell put</td>
                  <td>Bullish / neutral</td>
                  <td>Receive $5,000</td>
                  <td className="text-profit">$5,000</td>
                  <td className="text-loss">$295,000</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="cheat-note">
            In real stocks, prices cannot fall below zero, which caps put risk.
            Short calls have theoretically unlimited risk because a stock can
            keep rising.
          </p>
        </div>
      </section>

      <section id="greeks" className="learn-section">
        <div className="section-heading">
          <span className="section-kicker">Sensitivity</span>
          <h2>The Greeks, without the math</h2>
          <p>
            Greeks measure how an option&apos;s price reacts to different
            forces. Beta is not a Greek: it describes the stock itself compared
            with the market.
          </p>
        </div>

        <div className="greek-grid">
          {GREEKS.map((greek) => (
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
            <strong>Rule of thumb</strong>
            <p>
              Buying options gives you limited risk and positive exposure to
              volatility and time. Selling options gives you premium income but
              negative exposure to volatility and, often, larger tail risk.
            </p>
          </div>
        </div>
      </section>

      <section id="faq" className="learn-section">
        <div className="section-heading">
          <span className="section-kicker">Common questions</span>
          <h2>Frequently asked questions</h2>
          <p>Short answers to the questions that come up most often.</p>
        </div>

        <div className="faq-list">
          {FAQS.map((faq) => (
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
          <span className="section-kicker">Now try it</span>
          <h2>See the payoff for yourself</h2>
          <p>
            Build a position, move the strikes and watch the risk profile,
            break-evens and greeks update in real time.
          </p>
        </div>
        <button className="primary-btn" onClick={onStart}>
          Open the simulator <Icon name="arrow-right" size={16} />
        </button>
      </section>
    </main>
  );
}

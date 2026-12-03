import { blackScholes, RISK_FREE_RATE, type OptionType } from "./blackScholes";
import {
  atmStrike,
  findQuote,
  nearestStrike,
  type Chain,
  type Quote,
} from "./market";

export type LegType = OptionType | "stock";
export type LegAction = "buy" | "sell";
export type StrategyLevel = "Novice" | "Intermediate" | "Advanced" | "Expert";
export type StrategyCategory = "Bullish" | "Bearish" | "Neutral" | "Volatility";

export interface Leg {
  id: string;
  type: LegType;
  action: LegAction;
  /** Strike price. Ignored for stock legs. */
  strike: number;
  /** Contracts for options, shares for stock. */
  quantity: number;
  /** Entry premium per share (options) or entry price (stock). */
  premium: number;
  iv: number;
  /**
   * Extra days beyond the chain's selected expiration. Calendars and
   * diagonals use this to keep a longer-dated leg alive after the front
   * expiration.
   */
  daysOffset?: number;
}

export type LegTemplate = Omit<Leg, "id">;

let legCounter = 0;
export function createLegId(): string {
  legCounter += 1;
  return `leg-${legCounter}`;
}

function instantiate(templates: LegTemplate[]): Leg[] {
  return templates.map((template) => ({ ...template, id: createLegId() }));
}

export interface Preset {
  id: string;
  name: string;
  level: StrategyLevel;
  group: string;
  category: StrategyCategory;
  description: string;
  build: (chain: Chain) => LegTemplate[];
}

/**
 * Premium for a leg. A positive `extraDays` prices a longer-dated version of
 * the same strike/IV, which is required for calendars and diagonals because
 * the generated chain only contains the selected expiration.
 */
export function optionPremium(
  chain: Chain,
  quote: Quote,
  extraDays = 0,
): number {
  if (extraDays <= 0) return quote.mid;
  const price = blackScholes(
    chain.spot,
    quote.strike,
    (chain.days + extraDays) / 365,
    quote.iv,
    quote.type,
  ).price;
  return Math.max(0.01, Math.round(price * 100) / 100);
}

function optionLeg(
  chain: Chain,
  type: OptionType,
  action: LegAction,
  strike: number,
  quantity = 1,
  extraDays = 0,
): LegTemplate {
  const quote = findQuote(chain, type, strike);
  const leg: LegTemplate = {
    type,
    action,
    strike: quote.strike,
    quantity,
    premium: optionPremium(chain, quote, extraDays),
    iv: quote.iv,
  };
  if (extraDays > 0) leg.daysOffset = extraDays;
  return leg;
}

function stockLeg(chain: Chain, action: LegAction, quantity = 100): LegTemplate {
  return {
    type: "stock",
    action,
    strike: 0,
    quantity,
    premium: chain.spot,
    iv: 0,
  };
}

function offset(chain: Chain, steps: number): number {
  const info = chain.strikes;
  const atm = atmStrike(chain);
  const index = info.indexOf(nearestStrike(chain, atm));
  const targetIndex = Math.min(
    Math.max(index + steps, 0),
    info.length - 1,
  );
  return info[targetIndex];
}

const CALENDAR_DAYS = 30;

/**
 * The strategy library mirrors the OptionStrat taxonomy: four difficulty
 * levels, each split into groups. Every preset is expressed with strikes
 * relative to the ATM strike so it adapts to any underlying and expiration.
 */
export const PRESETS: Preset[] = [
  // ---------------------------------------------------------------- Novice
  {
    id: "long-call",
    name: "Long Call",
    level: "Novice",
    group: "Basic",
    category: "Bullish",
    description:
      "Buy a call for unlimited upside with risk limited to the premium paid.",
    build: (chain) => [optionLeg(chain, "call", "buy", offset(chain, 0))],
  },
  {
    id: "long-put",
    name: "Long Put",
    level: "Novice",
    group: "Basic",
    category: "Bearish",
    description:
      "Buy a put to profit from downside moves with defined risk.",
    build: (chain) => [optionLeg(chain, "put", "buy", offset(chain, 0))],
  },
  {
    id: "covered-call",
    name: "Covered Call",
    level: "Novice",
    group: "Income",
    category: "Bullish",
    description:
      "Own 100 shares and sell an OTM call to collect premium against the position.",
    build: (chain) => [
      stockLeg(chain, "buy"),
      optionLeg(chain, "call", "sell", offset(chain, 2)),
    ],
  },
  {
    id: "cash-secured-put",
    name: "Cash-Secured Put",
    level: "Novice",
    group: "Income",
    category: "Bullish",
    description:
      "Sell an OTM put and set aside cash to buy the shares if assigned.",
    build: (chain) => [optionLeg(chain, "put", "sell", offset(chain, -2))],
  },
  {
    id: "protective-put",
    name: "Protective Put",
    level: "Novice",
    group: "Other",
    category: "Bullish",
    description:
      "Own shares and buy a put to insure the position against a sharp decline.",
    build: (chain) => [
      stockLeg(chain, "buy"),
      optionLeg(chain, "put", "buy", offset(chain, -2)),
    ],
  },

  // ---------------------------------------------------------- Intermediate
  {
    id: "bull-put-spread",
    name: "Bull Put Spread",
    level: "Intermediate",
    group: "Credit Spreads",
    category: "Bullish",
    description:
      "Sell a higher-strike put and buy a lower-strike put for a defined-risk credit.",
    build: (chain) => [
      optionLeg(chain, "put", "sell", offset(chain, -1)),
      optionLeg(chain, "put", "buy", offset(chain, -3)),
    ],
  },
  {
    id: "bear-call-spread",
    name: "Bear Call Spread",
    level: "Intermediate",
    group: "Credit Spreads",
    category: "Bearish",
    description:
      "Sell a lower-strike call and buy a higher-strike call for a defined-risk credit.",
    build: (chain) => [
      optionLeg(chain, "call", "sell", offset(chain, 1)),
      optionLeg(chain, "call", "buy", offset(chain, 3)),
    ],
  },
  {
    id: "iron-butterfly",
    name: "Iron Butterfly",
    level: "Intermediate",
    group: "Neutral",
    category: "Neutral",
    description:
      "Sell an ATM straddle and buy OTM wings to collect premium in a tight range.",
    build: (chain) => [
      optionLeg(chain, "put", "buy", offset(chain, -3)),
      optionLeg(chain, "put", "sell", offset(chain, 0)),
      optionLeg(chain, "call", "sell", offset(chain, 0)),
      optionLeg(chain, "call", "buy", offset(chain, 3)),
    ],
  },
  {
    id: "iron-condor",
    name: "Iron Condor",
    level: "Intermediate",
    group: "Neutral",
    category: "Neutral",
    description:
      "Sell an OTM call spread and an OTM put spread to collect premium in a range.",
    build: (chain) => [
      optionLeg(chain, "put", "buy", offset(chain, -4)),
      optionLeg(chain, "put", "sell", offset(chain, -2)),
      optionLeg(chain, "call", "sell", offset(chain, 2)),
      optionLeg(chain, "call", "buy", offset(chain, 4)),
    ],
  },
  {
    id: "long-put-butterfly",
    name: "Long Put Butterfly",
    level: "Intermediate",
    group: "Neutral",
    category: "Neutral",
    description:
      "Buy a lower put, sell two ATM puts and buy a higher put for a defined-risk pin.",
    build: (chain) => [
      optionLeg(chain, "put", "buy", offset(chain, -2)),
      optionLeg(chain, "put", "sell", offset(chain, 0), 2),
      optionLeg(chain, "put", "buy", offset(chain, 2)),
    ],
  },
  {
    id: "long-call-butterfly",
    name: "Long Call Butterfly",
    level: "Intermediate",
    group: "Neutral",
    category: "Neutral",
    description:
      "Buy a lower call, sell two ATM calls and buy a higher call for a defined-risk pin.",
    build: (chain) => [
      optionLeg(chain, "call", "buy", offset(chain, -2)),
      optionLeg(chain, "call", "sell", offset(chain, 0), 2),
      optionLeg(chain, "call", "buy", offset(chain, 2)),
    ],
  },
  {
    id: "calendar-call-spread",
    name: "Calendar Call Spread",
    level: "Intermediate",
    group: "Calendar Spreads",
    category: "Neutral",
    description:
      "Sell a near-term ATM call and buy the same strike further out in time.",
    build: (chain) => [
      optionLeg(chain, "call", "sell", offset(chain, 0)),
      optionLeg(chain, "call", "buy", offset(chain, 0), 1, CALENDAR_DAYS),
    ],
  },
  {
    id: "calendar-put-spread",
    name: "Calendar Put Spread",
    level: "Intermediate",
    group: "Calendar Spreads",
    category: "Neutral",
    description:
      "Sell a near-term ATM put and buy the same strike further out in time.",
    build: (chain) => [
      optionLeg(chain, "put", "sell", offset(chain, 0)),
      optionLeg(chain, "put", "buy", offset(chain, 0), 1, CALENDAR_DAYS),
    ],
  },
  {
    id: "diagonal-call-spread",
    name: "Diagonal Call Spread",
    level: "Intermediate",
    group: "Calendar Spreads",
    category: "Bullish",
    description:
      "Buy a longer-dated lower-strike call and sell a near-term higher-strike call.",
    build: (chain) => [
      optionLeg(chain, "call", "buy", offset(chain, 0), 1, CALENDAR_DAYS),
      optionLeg(chain, "call", "sell", offset(chain, 2)),
    ],
  },
  {
    id: "diagonal-put-spread",
    name: "Diagonal Put Spread",
    level: "Intermediate",
    group: "Calendar Spreads",
    category: "Bearish",
    description:
      "Buy a longer-dated higher-strike put and sell a near-term lower-strike put.",
    build: (chain) => [
      optionLeg(chain, "put", "buy", offset(chain, 0), 1, CALENDAR_DAYS),
      optionLeg(chain, "put", "sell", offset(chain, -2)),
    ],
  },
  {
    id: "bull-call-spread",
    name: "Bull Call Spread",
    level: "Intermediate",
    group: "Debit Spreads",
    category: "Bullish",
    description:
      "Buy an ATM call and sell a higher-strike call to cap cost and define risk.",
    build: (chain) => [
      optionLeg(chain, "call", "buy", offset(chain, 0)),
      optionLeg(chain, "call", "sell", offset(chain, 2)),
    ],
  },
  {
    id: "bear-put-spread",
    name: "Bear Put Spread",
    level: "Intermediate",
    group: "Debit Spreads",
    category: "Bearish",
    description:
      "Buy an ATM put and sell a lower-strike put for a cheaper bearish position.",
    build: (chain) => [
      optionLeg(chain, "put", "buy", offset(chain, 0)),
      optionLeg(chain, "put", "sell", offset(chain, -2)),
    ],
  },
  {
    id: "inverse-iron-butterfly",
    name: "Inverse Iron Butterfly",
    level: "Intermediate",
    group: "Directional",
    category: "Volatility",
    description:
      "Buy an ATM straddle and sell an OTM strangle to profit from a large move.",
    build: (chain) => [
      optionLeg(chain, "put", "buy", offset(chain, 0)),
      optionLeg(chain, "call", "buy", offset(chain, 0)),
      optionLeg(chain, "put", "sell", offset(chain, -3)),
      optionLeg(chain, "call", "sell", offset(chain, 3)),
    ],
  },
  {
    id: "inverse-iron-condor",
    name: "Inverse Iron Condor",
    level: "Intermediate",
    group: "Directional",
    category: "Volatility",
    description:
      "Buy an inner strangle and sell a wider strangle to profit from expansion.",
    build: (chain) => [
      optionLeg(chain, "put", "buy", offset(chain, -2)),
      optionLeg(chain, "call", "buy", offset(chain, 2)),
      optionLeg(chain, "put", "sell", offset(chain, -4)),
      optionLeg(chain, "call", "sell", offset(chain, 4)),
    ],
  },
  {
    id: "short-put-butterfly",
    name: "Short Put Butterfly",
    level: "Intermediate",
    group: "Directional",
    category: "Neutral",
    description:
      "Sell a lower put, buy two ATM puts and sell a higher put for a credit pin.",
    build: (chain) => [
      optionLeg(chain, "put", "sell", offset(chain, -2)),
      optionLeg(chain, "put", "buy", offset(chain, 0), 2),
      optionLeg(chain, "put", "sell", offset(chain, 2)),
    ],
  },
  {
    id: "short-call-butterfly",
    name: "Short Call Butterfly",
    level: "Intermediate",
    group: "Directional",
    category: "Neutral",
    description:
      "Sell a lower call, buy two ATM calls and sell a higher call for a credit pin.",
    build: (chain) => [
      optionLeg(chain, "call", "sell", offset(chain, -2)),
      optionLeg(chain, "call", "buy", offset(chain, 0), 2),
      optionLeg(chain, "call", "sell", offset(chain, 2)),
    ],
  },
  {
    id: "long-straddle",
    name: "Long Straddle",
    level: "Intermediate",
    group: "Straddle",
    category: "Volatility",
    description:
      "Buy an ATM call and put to profit from a large move in either direction.",
    build: (chain) => [
      optionLeg(chain, "call", "buy", offset(chain, 0)),
      optionLeg(chain, "put", "buy", offset(chain, 0)),
    ],
  },
  {
    id: "long-strangle",
    name: "Long Strangle",
    level: "Intermediate",
    group: "Strangle",
    category: "Volatility",
    description:
      "Buy an OTM call and put for a cheaper way to trade a large move.",
    build: (chain) => [
      optionLeg(chain, "put", "buy", offset(chain, -2)),
      optionLeg(chain, "call", "buy", offset(chain, 2)),
    ],
  },
  {
    id: "collar",
    name: "Collar",
    level: "Intermediate",
    group: "Other",
    category: "Bullish",
    description:
      "Own shares, buy a protective put and sell a call to finance the hedge.",
    build: (chain) => [
      stockLeg(chain, "buy"),
      optionLeg(chain, "put", "buy", offset(chain, -2)),
      optionLeg(chain, "call", "sell", offset(chain, 2)),
    ],
  },

  // ------------------------------------------------------------- Advanced
  {
    id: "short-put",
    name: "Short Put",
    level: "Advanced",
    group: "Naked",
    category: "Bullish",
    description:
      "Sell a put naked to collect premium, accepting assignment risk below the strike.",
    build: (chain) => [optionLeg(chain, "put", "sell", offset(chain, -2))],
  },
  {
    id: "short-call",
    name: "Short Call",
    level: "Advanced",
    group: "Naked",
    category: "Bearish",
    description:
      "Sell a call naked to collect premium with uncapped upside risk.",
    build: (chain) => [optionLeg(chain, "call", "sell", offset(chain, 2))],
  },
  {
    id: "short-straddle",
    name: "Short Straddle",
    level: "Advanced",
    group: "Neutral",
    category: "Volatility",
    description:
      "Sell an ATM call and put to collect premium if the stock stays near the strike.",
    build: (chain) => [
      optionLeg(chain, "call", "sell", offset(chain, 0)),
      optionLeg(chain, "put", "sell", offset(chain, 0)),
    ],
  },
  {
    id: "short-strangle",
    name: "Short Strangle",
    level: "Advanced",
    group: "Neutral",
    category: "Volatility",
    description:
      "Sell an OTM call and put to collect premium if the stock stays in a range.",
    build: (chain) => [
      optionLeg(chain, "put", "sell", offset(chain, -2)),
      optionLeg(chain, "call", "sell", offset(chain, 2)),
    ],
  },
  {
    id: "long-call-condor",
    name: "Long Call Condor",
    level: "Advanced",
    group: "Neutral",
    category: "Neutral",
    description:
      "Buy a lower call, sell two middle calls and buy a higher call for a wide debit pin.",
    build: (chain) => [
      optionLeg(chain, "call", "buy", offset(chain, -4)),
      optionLeg(chain, "call", "sell", offset(chain, -2)),
      optionLeg(chain, "call", "sell", offset(chain, 2)),
      optionLeg(chain, "call", "buy", offset(chain, 4)),
    ],
  },
  {
    id: "long-put-condor",
    name: "Long Put Condor",
    level: "Advanced",
    group: "Neutral",
    category: "Neutral",
    description:
      "Buy a higher put, sell two middle puts and buy a lower put for a wide debit pin.",
    build: (chain) => [
      optionLeg(chain, "put", "buy", offset(chain, 4)),
      optionLeg(chain, "put", "sell", offset(chain, 2)),
      optionLeg(chain, "put", "sell", offset(chain, -2)),
      optionLeg(chain, "put", "buy", offset(chain, -4)),
    ],
  },
  {
    id: "call-ratio-backspread",
    name: "Call Ratio Backspread",
    level: "Advanced",
    group: "Ratio Spreads",
    category: "Bullish",
    description:
      "Sell one ATM call and buy two higher-strike calls for unlimited upside leverage.",
    build: (chain) => [
      optionLeg(chain, "call", "sell", offset(chain, 0)),
      optionLeg(chain, "call", "buy", offset(chain, 2), 2),
    ],
  },
  {
    id: "put-broken-wing",
    name: "Put Broken Wing",
    level: "Advanced",
    group: "Ratio Spreads",
    category: "Neutral",
    description:
      "A put butterfly with unequal wings, tilted to collect a credit with directional risk.",
    build: (chain) => [
      optionLeg(chain, "put", "buy", offset(chain, -5)),
      optionLeg(chain, "put", "sell", offset(chain, -2), 2),
      optionLeg(chain, "put", "buy", offset(chain, 0)),
    ],
  },
  {
    id: "inverse-call-broken-wing",
    name: "Inverse Call Broken Wing",
    level: "Advanced",
    group: "Ratio Spreads",
    category: "Volatility",
    description:
      "The reverse of a call broken-wing butterfly, with a short body and long wings.",
    build: (chain) => [
      optionLeg(chain, "call", "sell", offset(chain, 0)),
      optionLeg(chain, "call", "buy", offset(chain, 2), 2),
      optionLeg(chain, "call", "sell", offset(chain, 3)),
    ],
  },
  {
    id: "put-ratio-backspread",
    name: "Put Ratio Backspread",
    level: "Advanced",
    group: "Ratio Spreads",
    category: "Bearish",
    description:
      "Sell one ATM put and buy two lower-strike puts for downside leverage.",
    build: (chain) => [
      optionLeg(chain, "put", "sell", offset(chain, 0)),
      optionLeg(chain, "put", "buy", offset(chain, -2), 2),
    ],
  },
  {
    id: "call-broken-wing",
    name: "Call Broken Wing",
    level: "Advanced",
    group: "Ratio Spreads",
    category: "Neutral",
    description:
      "A call butterfly with unequal wings, tilted to collect a credit with directional risk.",
    build: (chain) => [
      optionLeg(chain, "call", "buy", offset(chain, 0)),
      optionLeg(chain, "call", "sell", offset(chain, 2), 2),
      optionLeg(chain, "call", "buy", offset(chain, 3)),
    ],
  },
  {
    id: "inverse-put-broken-wing",
    name: "Inverse Put Broken Wing",
    level: "Advanced",
    group: "Ratio Spreads",
    category: "Volatility",
    description:
      "The reverse of a put broken-wing butterfly, with a short body and long wings.",
    build: (chain) => [
      optionLeg(chain, "put", "sell", offset(chain, 0)),
      optionLeg(chain, "put", "buy", offset(chain, -2), 2),
      optionLeg(chain, "put", "sell", offset(chain, -3)),
    ],
  },
  {
    id: "covered-short-straddle",
    name: "Covered Short Straddle",
    level: "Advanced",
    group: "Income",
    category: "Neutral",
    description:
      "Own shares and sell an ATM straddle to maximize premium in a flat market.",
    build: (chain) => [
      stockLeg(chain, "buy"),
      optionLeg(chain, "call", "sell", offset(chain, 0)),
      optionLeg(chain, "put", "sell", offset(chain, 0)),
    ],
  },
  {
    id: "covered-short-strangle",
    name: "Covered Short Strangle",
    level: "Advanced",
    group: "Income",
    category: "Neutral",
    description:
      "Own shares and sell an OTM strangle to collect premium with a wider profit range.",
    build: (chain) => [
      stockLeg(chain, "buy"),
      optionLeg(chain, "call", "sell", offset(chain, 2)),
      optionLeg(chain, "put", "sell", offset(chain, -2)),
    ],
  },
  {
    id: "short-call-condor",
    name: "Short Call Condor",
    level: "Advanced",
    group: "Directional",
    category: "Neutral",
    description:
      "Sell the outer calls and buy the inner calls for a credit condor.",
    build: (chain) => [
      optionLeg(chain, "call", "sell", offset(chain, -4)),
      optionLeg(chain, "call", "buy", offset(chain, -2)),
      optionLeg(chain, "call", "buy", offset(chain, 2)),
      optionLeg(chain, "call", "sell", offset(chain, 4)),
    ],
  },
  {
    id: "short-put-condor",
    name: "Short Put Condor",
    level: "Advanced",
    group: "Directional",
    category: "Neutral",
    description:
      "Sell the outer puts and buy the inner puts for a credit condor.",
    build: (chain) => [
      optionLeg(chain, "put", "sell", offset(chain, 4)),
      optionLeg(chain, "put", "buy", offset(chain, 2)),
      optionLeg(chain, "put", "buy", offset(chain, -2)),
      optionLeg(chain, "put", "sell", offset(chain, -4)),
    ],
  },
  {
    id: "bull-call-ladder",
    name: "Bull Call Ladder",
    level: "Advanced",
    group: "Ladders",
    category: "Bullish",
    description:
      "Buy an ATM call and sell two higher-strike calls to reduce cost with upside risk.",
    build: (chain) => [
      optionLeg(chain, "call", "buy", offset(chain, 0)),
      optionLeg(chain, "call", "sell", offset(chain, 2)),
      optionLeg(chain, "call", "sell", offset(chain, 4)),
    ],
  },
  {
    id: "bear-call-ladder",
    name: "Bear Call Ladder",
    level: "Advanced",
    group: "Ladders",
    category: "Bearish",
    description:
      "Sell an ATM call and buy two higher-strike calls for a credit with upside participation.",
    build: (chain) => [
      optionLeg(chain, "call", "sell", offset(chain, 0)),
      optionLeg(chain, "call", "buy", offset(chain, 2)),
      optionLeg(chain, "call", "buy", offset(chain, 4)),
    ],
  },
  {
    id: "bull-put-ladder",
    name: "Bull Put Ladder",
    level: "Advanced",
    group: "Ladders",
    category: "Bullish",
    description:
      "Buy an ATM put and sell two lower-strike puts for a credit with downside risk.",
    build: (chain) => [
      optionLeg(chain, "put", "buy", offset(chain, 0)),
      optionLeg(chain, "put", "sell", offset(chain, -2)),
      optionLeg(chain, "put", "sell", offset(chain, -4)),
    ],
  },
  {
    id: "bear-put-ladder",
    name: "Bear Put Ladder",
    level: "Advanced",
    group: "Ladders",
    category: "Bearish",
    description:
      "Sell an ATM put and buy two lower-strike puts for a credit with downside participation.",
    build: (chain) => [
      optionLeg(chain, "put", "sell", offset(chain, 0)),
      optionLeg(chain, "put", "buy", offset(chain, -2)),
      optionLeg(chain, "put", "buy", offset(chain, -4)),
    ],
  },
  {
    id: "jade-lizard",
    name: "Jade Lizard",
    level: "Advanced",
    group: "Other",
    category: "Neutral",
    description:
      "Sell a put and a call spread for a credit with no upside risk if the call credit covers it.",
    build: (chain) => [
      optionLeg(chain, "put", "sell", offset(chain, -2)),
      optionLeg(chain, "call", "sell", offset(chain, 2)),
      optionLeg(chain, "call", "buy", offset(chain, 4)),
    ],
  },
  {
    id: "reverse-jade-lizard",
    name: "Reverse Jade Lizard",
    level: "Advanced",
    group: "Other",
    category: "Neutral",
    description:
      "Buy a put and a call spread as the mirror image of the jade lizard.",
    build: (chain) => [
      optionLeg(chain, "put", "buy", offset(chain, -2)),
      optionLeg(chain, "call", "buy", offset(chain, 2)),
      optionLeg(chain, "call", "sell", offset(chain, 4)),
    ],
  },

  // --------------------------------------------------------------- Expert
  {
    id: "call-ratio-spread",
    name: "Call Ratio Spread",
    level: "Expert",
    group: "Ratio Spreads",
    category: "Neutral",
    description:
      "Buy one ATM call and sell two higher-strike calls for a credit with upside risk.",
    build: (chain) => [
      optionLeg(chain, "call", "buy", offset(chain, 0)),
      optionLeg(chain, "call", "sell", offset(chain, 2), 2),
    ],
  },
  {
    id: "put-ratio-spread",
    name: "Put Ratio Spread",
    level: "Expert",
    group: "Ratio Spreads",
    category: "Neutral",
    description:
      "Buy one ATM put and sell two lower-strike puts for a credit with downside risk.",
    build: (chain) => [
      optionLeg(chain, "put", "buy", offset(chain, 0)),
      optionLeg(chain, "put", "sell", offset(chain, -2), 2),
    ],
  },
  {
    id: "long-synthetic-future",
    name: "Long Synthetic Future",
    level: "Expert",
    group: "Synthetic",
    category: "Bullish",
    description:
      "Buy a call and sell a put at the same strike to replicate a long stock position.",
    build: (chain) => [
      optionLeg(chain, "call", "buy", offset(chain, 0)),
      optionLeg(chain, "put", "sell", offset(chain, 0)),
    ],
  },
  {
    id: "short-synthetic-future",
    name: "Short Synthetic Future",
    level: "Expert",
    group: "Synthetic",
    category: "Bearish",
    description:
      "Sell a call and buy a put at the same strike to replicate a short stock position.",
    build: (chain) => [
      optionLeg(chain, "call", "sell", offset(chain, 0)),
      optionLeg(chain, "put", "buy", offset(chain, 0)),
    ],
  },
  {
    id: "synthetic-put",
    name: "Synthetic Put",
    level: "Expert",
    group: "Synthetic",
    category: "Bearish",
    description:
      "Buy a call and short 100 shares to replicate a long put position.",
    build: (chain) => [
      optionLeg(chain, "call", "buy", offset(chain, 0)),
      stockLeg(chain, "sell"),
    ],
  },
  {
    id: "long-combo",
    name: "Long Combo",
    level: "Expert",
    group: "Arbitrage",
    category: "Bullish",
    description:
      "Buy a higher-strike call and sell a lower-strike put for a synthetic long position.",
    build: (chain) => [
      optionLeg(chain, "call", "buy", offset(chain, 2)),
      optionLeg(chain, "put", "sell", offset(chain, -2)),
    ],
  },
  {
    id: "short-combo",
    name: "Short Combo",
    level: "Expert",
    group: "Arbitrage",
    category: "Bearish",
    description:
      "Sell a higher-strike call and buy a lower-strike put for a synthetic short position.",
    build: (chain) => [
      optionLeg(chain, "call", "sell", offset(chain, 2)),
      optionLeg(chain, "put", "buy", offset(chain, -2)),
    ],
  },
  {
    id: "strip",
    name: "Strip",
    level: "Expert",
    group: "Other",
    category: "Volatility",
    description:
      "Buy two ATM puts and one ATM call to lean the position toward a downside move.",
    build: (chain) => [
      optionLeg(chain, "put", "buy", offset(chain, 0), 2),
      optionLeg(chain, "call", "buy", offset(chain, 0)),
    ],
  },
  {
    id: "strap",
    name: "Strap",
    level: "Expert",
    group: "Other",
    category: "Volatility",
    description:
      "Buy two ATM calls and one ATM put to lean the position toward an upside move.",
    build: (chain) => [
      optionLeg(chain, "call", "buy", offset(chain, 0), 2),
      optionLeg(chain, "put", "buy", offset(chain, 0)),
    ],
  },
  {
    id: "guts",
    name: "Guts",
    level: "Expert",
    group: "Other",
    category: "Volatility",
    description:
      "Buy an ITM call and an ITM put for a long volatility position with intrinsic value.",
    build: (chain) => [
      optionLeg(chain, "call", "buy", offset(chain, -2)),
      optionLeg(chain, "put", "buy", offset(chain, 2)),
    ],
  },
  {
    id: "short-guts",
    name: "Short Guts",
    level: "Expert",
    group: "Other",
    category: "Volatility",
    description:
      "Sell an ITM call and an ITM put to short volatility with intrinsic value.",
    build: (chain) => [
      optionLeg(chain, "call", "sell", offset(chain, -2)),
      optionLeg(chain, "put", "sell", offset(chain, 2)),
    ],
  },
  {
    id: "double-diagonal",
    name: "Double Diagonal",
    level: "Expert",
    group: "Other",
    category: "Neutral",
    description:
      "Combine a call diagonal and a put diagonal around the spot for a wide, time-decay trade.",
    build: (chain) => [
      optionLeg(chain, "call", "sell", offset(chain, 2)),
      optionLeg(chain, "call", "buy", offset(chain, 4), 1, CALENDAR_DAYS),
      optionLeg(chain, "put", "sell", offset(chain, -2)),
      optionLeg(chain, "put", "buy", offset(chain, -4), 1, CALENDAR_DAYS),
    ],
  },
];

export const BUILD_GROUPS: { level: StrategyLevel; groups: string[] }[] = [
  { level: "Novice", groups: ["Basic", "Income", "Other"] },
  {
    level: "Intermediate",
    groups: [
      "Credit Spreads",
      "Neutral",
      "Calendar Spreads",
      "Debit Spreads",
      "Directional",
      "Straddle",
      "Strangle",
      "Other",
    ],
  },
  {
    level: "Advanced",
    groups: [
      "Naked",
      "Neutral",
      "Ratio Spreads",
      "Income",
      "Directional",
      "Ladders",
      "Other",
    ],
  },
  { level: "Expert", groups: ["Ratio Spreads", "Synthetic", "Arbitrage", "Other"] },
];

export function getPreset(id: string): Preset {
  return PRESETS.find((preset) => preset.id === id) ?? PRESETS[0];
}

export function buildPreset(id: string, chain: Chain): Leg[] {
  return instantiate(getPreset(id).build(chain));
}

export function buildCustomLeg(
  chain: Chain,
  type: LegType,
  action: LegAction,
  strike: number,
  quantity = 1,
): Leg {
  if (type === "stock") {
    return {
      id: createLegId(),
      ...stockLeg(chain, action, quantity),
    };
  }
  return {
    id: createLegId(),
    ...optionLeg(chain, type, action, strike, quantity),
  };
}

export function repriceLeg(leg: Leg, chain: Chain): Leg {
  if (leg.type === "stock") {
    return { ...leg, premium: chain.spot };
  }
  const target =
    leg.strike > 0 ? nearestStrike(chain, leg.strike) : atmStrike(chain);
  const quote: Quote = findQuote(chain, leg.type, target);
  return {
    ...leg,
    strike: quote.strike,
    premium: optionPremium(chain, quote, leg.daysOffset ?? 0),
    iv: quote.iv,
  };
}

export function legIntrinsic(leg: Leg, price: number): number {
  if (leg.type === "stock") return price;
  return leg.type === "call"
    ? Math.max(price - leg.strike, 0)
    : Math.max(leg.strike - price, 0);
}

export function legPayoff(leg: Leg, price: number): number {
  if (leg.type === "stock") {
    return leg.action === "buy"
      ? leg.quantity * (price - leg.premium)
      : leg.quantity * (leg.premium - price);
  }
  const multiplier = leg.quantity * 100;
  return leg.action === "buy"
    ? multiplier * (legIntrinsic(leg, price) - leg.premium)
    : multiplier * (leg.premium - legIntrinsic(leg, price));
}

function legTheoreticalValue(
  leg: Leg,
  price: number,
  remainingDays: number,
): number {
  if (leg.type === "stock") return legPayoff(leg, price);
  const T = Math.max(remainingDays, 0) / 365;
  const greeks = blackScholes(price, leg.strike, T, leg.iv, leg.type);
  const multiplier = leg.quantity * 100;
  return leg.action === "buy"
    ? multiplier * (greeks.price - leg.premium)
    : multiplier * (leg.premium - greeks.price);
}

/**
 * Payoff at a chosen date. Legs whose expiration is later than `atDays` are
 * marked to Black-Scholes instead of intrinsic value, which is what makes
 * calendars and diagonals meaningful.
 */
export function payoffAtDate(
  legs: Leg[],
  price: number,
  baseDays: number,
  atDays: number = baseDays,
): number {
  return legs.reduce((total, leg) => {
    const remaining = baseDays + (leg.daysOffset ?? 0) - atDays;
    if (leg.type === "stock" || remaining <= 0.0001) {
      return total + legPayoff(leg, price);
    }
    return total + legTheoreticalValue(leg, price, remaining);
  }, 0);
}

export function payoffAt(legs: Leg[], price: number): number {
  return legs.reduce((total, leg) => total + legPayoff(leg, price), 0);
}

export function theoreticalAt(
  legs: Leg[],
  price: number,
  days: number,
): number {
  return payoffAtDate(legs, price, days, 0);
}

export interface StrategyMetrics {
  netCash: number;
  maxProfit: number | null;
  /** Positive magnitude of the maximum loss. */
  maxLoss: number | null;
  breakEvens: number[];
  pop: number;
  riskReward: number | null;
  range: [number, number];
  /** Capital used as the denominator when P/L is displayed as a percentage. */
  capital: number;
  capitalLabel: "max risk" | "net premium" | "notional";
}

function estimatePop(
  legs: Leg[],
  spot: number,
  days: number,
  fallbackIV: number,
): number {
  const optionLegs = legs.filter((leg) => leg.type !== "stock");
  const sigma =
    optionLegs.length > 0
      ? optionLegs.reduce(
          (sum, leg) => sum + leg.iv * leg.quantity,
          0,
        ) / optionLegs.reduce((sum, leg) => sum + leg.quantity, 0)
      : fallbackIV;
  const T = Math.max(days, 1) / 365;
  const mu = Math.log(spot) + (RISK_FREE_RATE - 0.5 * sigma * sigma) * T;
  const sd = sigma * Math.sqrt(T);
  const step = 0.01;
  let probability = 0;
  for (let z = -4; z <= 4; z += step) {
    const price = Math.exp(mu + sd * z);
    if (payoffAtDate(legs, price, days, days) > 0) {
      probability += Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI) * step;
    }
  }
  return Math.min(1, Math.max(0, probability));
}

export function calculateMetrics(
  legs: Leg[],
  spot: number,
  days: number,
  fallbackIV: number,
): StrategyMetrics {
  const optionStrikes = legs
    .filter((leg) => leg.type !== "stock")
    .map((leg) => leg.strike);
  const minStrike = optionStrikes.length ? Math.min(...optionStrikes) : spot;
  const maxStrike = optionStrikes.length ? Math.max(...optionStrikes) : spot;
  const low = Math.max(0.01, Math.min(spot * 0.8, minStrike * 0.92));
  const high = Math.max(spot * 1.2, maxStrike * 1.08);

  const samples = 1201;
  let maxProfit = Number.NEGATIVE_INFINITY;
  let minPayoff = Number.POSITIVE_INFINITY;
  let prevPrice = low;
  let prevPayoff = payoffAtDate(legs, low, days, days);
  const breakEvens: number[] = [];

  for (let i = 0; i <= samples; i += 1) {
    const price = low + ((high - low) * i) / samples;
    const value = payoffAtDate(legs, price, days, days);
    maxProfit = Math.max(maxProfit, value);
    minPayoff = Math.min(minPayoff, value);

    if (i > 0 && Math.sign(value) !== Math.sign(prevPayoff)) {
      const crossing =
        prevPrice + ((price - prevPrice) * -prevPayoff) / (value - prevPayoff);
      if (
        breakEvens.length === 0 ||
        Math.abs(breakEvens[breakEvens.length - 1] - crossing) > 0.01
      ) {
        breakEvens.push(crossing);
      }
    }
    prevPrice = price;
    prevPayoff = value;
  }

  // Payoffs are always finite as the underlying tends to zero, so only the
  // upside tail can produce an unbounded profit or loss. Compare a far-upside
  // point with the edge of the sampled range: a calendar's time value decays
  // to a constant (slope ~0), while a naked short call keeps falling linearly.
  const farHigh = high + Math.max(high - low, spot) * 4;
  const farSlope =
    (payoffAtDate(legs, farHigh, days, days) -
      payoffAtDate(legs, high, days, days)) /
    (farHigh - high);
  const unlimitedProfit = farSlope > 0.5;
  const unlimitedLoss = farSlope < -0.5;

  const netCash = legs.reduce((total, leg) => {
    const value =
      leg.type === "stock"
        ? leg.premium * leg.quantity
        : leg.premium * leg.quantity * 100;
    return total + (leg.action === "buy" ? -value : value);
  }, 0);

  const maxLoss = unlimitedLoss ? null : Math.max(0, -minPayoff);
  const riskReward =
    !unlimitedProfit && !unlimitedLoss && maxLoss !== null && maxLoss > 0
      ? maxProfit / maxLoss
      : null;

  const capital =
    maxLoss !== null && maxLoss > 0.01
      ? maxLoss
      : Math.abs(netCash) > 0.01
        ? Math.abs(netCash)
        : spot * 100;
  const capitalLabel: StrategyMetrics["capitalLabel"] =
    maxLoss !== null && maxLoss > 0.01
      ? "max risk"
      : Math.abs(netCash) > 0.01
        ? "net premium"
        : "notional";

  return {
    netCash,
    maxProfit: unlimitedProfit ? null : maxProfit,
    maxLoss,
    breakEvens,
    pop: estimatePop(legs, spot, days, fallbackIV),
    riskReward,
    range: [low, high],
    capital,
    capitalLabel,
  };
}

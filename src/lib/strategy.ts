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
  category: "Bullish" | "Bearish" | "Neutral" | "Volatility";
  description: string;
  build: (chain: Chain) => LegTemplate[];
}

function optionLeg(
  chain: Chain,
  type: OptionType,
  action: LegAction,
  strike: number,
  quantity = 1,
): LegTemplate {
  const quote = findQuote(chain, type, strike);
  return {
    type,
    action,
    strike: quote.strike,
    quantity,
    premium: quote.mid,
    iv: quote.iv,
  };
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

export const PRESETS: Preset[] = [
  {
    id: "bull-call-spread",
    name: "Bull Call Spread",
    category: "Bullish",
    description:
      "Buy an ATM call and sell a higher-strike call to cap cost and define risk.",
    build: (chain) => [
      optionLeg(chain, "call", "buy", offset(chain, 0)),
      optionLeg(chain, "call", "sell", offset(chain, 2)),
    ],
  },
  {
    id: "long-call",
    name: "Long Call",
    category: "Bullish",
    description:
      "Buy a call for unlimited upside with risk limited to the premium paid.",
    build: (chain) => [optionLeg(chain, "call", "buy", offset(chain, 0))],
  },
  {
    id: "long-put",
    name: "Long Put",
    category: "Bearish",
    description:
      "Buy a put to profit from downside moves with defined risk.",
    build: (chain) => [optionLeg(chain, "put", "buy", offset(chain, 0))],
  },
  {
    id: "bear-put-spread",
    name: "Bear Put Spread",
    category: "Bearish",
    description:
      "Buy an ATM put and sell a lower-strike put for a cheaper bearish position.",
    build: (chain) => [
      optionLeg(chain, "put", "buy", offset(chain, 0)),
      optionLeg(chain, "put", "sell", offset(chain, -2)),
    ],
  },
  {
    id: "covered-call",
    name: "Covered Call",
    category: "Bullish",
    description:
      "Own 100 shares and sell an OTM call to collect premium against the position.",
    build: (chain) => [
      stockLeg(chain, "buy"),
      optionLeg(chain, "call", "sell", offset(chain, 2)),
    ],
  },
  {
    id: "collar",
    name: "Collar",
    category: "Neutral",
    description:
      "Own shares, buy a protective put and sell a call to finance the hedge.",
    build: (chain) => [
      stockLeg(chain, "buy"),
      optionLeg(chain, "put", "buy", offset(chain, -2)),
      optionLeg(chain, "call", "sell", offset(chain, 2)),
    ],
  },
  {
    id: "iron-condor",
    name: "Iron Condor",
    category: "Neutral",
    description:
      "Sell an OTM call spread and an OTM put spread to collect premium in a range.",
    build: (chain) => [
      optionLeg(chain, "put", "buy", offset(chain, -3)),
      optionLeg(chain, "put", "sell", offset(chain, -2)),
      optionLeg(chain, "call", "sell", offset(chain, 2)),
      optionLeg(chain, "call", "buy", offset(chain, 3)),
    ],
  },
  {
    id: "long-straddle",
    name: "Long Straddle",
    category: "Volatility",
    description:
      "Buy an ATM call and put to profit from a large move in either direction.",
    build: (chain) => [
      optionLeg(chain, "call", "buy", offset(chain, 0)),
      optionLeg(chain, "put", "buy", offset(chain, 0)),
    ],
  },
  {
    id: "short-strangle",
    name: "Short Strangle",
    category: "Volatility",
    description:
      "Sell an OTM call and put to collect premium if the stock stays in a range.",
    build: (chain) => [
      optionLeg(chain, "put", "sell", offset(chain, -2)),
      optionLeg(chain, "call", "sell", offset(chain, 2)),
    ],
  },
  {
    id: "butterfly",
    name: "Call Butterfly",
    category: "Neutral",
    description:
      "Buy a lower call, sell two ATM calls and buy a higher call for a defined-risk pin.",
    build: (chain) => [
      optionLeg(chain, "call", "buy", offset(chain, -2)),
      optionLeg(chain, "call", "sell", offset(chain, 0), 2),
      optionLeg(chain, "call", "buy", offset(chain, 2)),
    ],
  },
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
    premium: quote.mid,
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

export function payoffAt(legs: Leg[], price: number): number {
  return legs.reduce((total, leg) => total + legPayoff(leg, price), 0);
}

export function theoreticalAt(
  legs: Leg[],
  price: number,
  days: number,
): number {
  const T = Math.max(days, 0) / 365;
  return legs.reduce((total, leg) => {
    if (leg.type === "stock") return total + legPayoff(leg, price);
    const greeks = blackScholes(price, leg.strike, T, leg.iv, leg.type);
    const multiplier = leg.quantity * 100;
    return (
      total +
      (leg.action === "buy"
        ? multiplier * (greeks.price - leg.premium)
        : multiplier * (leg.premium - greeks.price))
    );
  }, 0);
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
    if (payoffAt(legs, price) > 0) {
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
  let prevPayoff = payoffAt(legs, low);
  const breakEvens: number[] = [];

  for (let i = 0; i <= samples; i += 1) {
    const price = low + ((high - low) * i) / samples;
    const value = payoffAt(legs, price);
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
  // upside tail can produce an unbounded profit or loss.
  const epsilon = (high - low) * 0.0005;
  const rightSlope = payoffAt(legs, high) - payoffAt(legs, high - epsilon);
  const unlimitedProfit = rightSlope > 1e-6;
  const unlimitedLoss = rightSlope < -1e-6;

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

  return {
    netCash,
    maxProfit: unlimitedProfit ? null : maxProfit,
    maxLoss,
    breakEvens,
    pop: estimatePop(legs, spot, days, fallbackIV),
    riskReward,
    range: [low, high],
  };
}

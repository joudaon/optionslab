import { blackScholes, type OptionType } from "./blackScholes";

export interface SymbolInfo {
  symbol: string;
  name: string;
  exchange: string;
  spot: number;
  change: number;
  changePct: number;
  baseIV: number;
  strikeStep: number;
}

export const SYMBOLS: SymbolInfo[] = [
  {
    symbol: "AAPL",
    name: "Apple Inc.",
    exchange: "NASDAQ",
    spot: 232.45,
    change: 2.31,
    changePct: 1.0,
    baseIV: 0.245,
    strikeStep: 2.5,
  },
  {
    symbol: "SPY",
    name: "SPDR S&P 500 ETF",
    exchange: "NYSE Arca",
    spot: 612.3,
    change: 1.87,
    changePct: 0.31,
    baseIV: 0.155,
    strikeStep: 5,
  },
  {
    symbol: "NVDA",
    name: "NVIDIA Corp.",
    exchange: "NASDAQ",
    spot: 138.72,
    change: -1.84,
    changePct: -1.31,
    baseIV: 0.44,
    strikeStep: 2.5,
  },
  {
    symbol: "TSLA",
    name: "Tesla Inc.",
    exchange: "NASDAQ",
    spot: 421.18,
    change: 7.43,
    changePct: 1.8,
    baseIV: 0.52,
    strikeStep: 5,
  },
  {
    symbol: "MSFT",
    name: "Microsoft Corp.",
    exchange: "NASDAQ",
    spot: 458.64,
    change: -2.14,
    changePct: -0.46,
    baseIV: 0.225,
    strikeStep: 5,
  },
  {
    symbol: "AMZN",
    name: "Amazon.com Inc.",
    exchange: "NASDAQ",
    spot: 224.85,
    change: 1.12,
    changePct: 0.5,
    baseIV: 0.28,
    strikeStep: 2.5,
  },
];

export interface Expiration {
  days: number;
  dteLabel: string;
  dateLabel: string;
}

const EXPIRATION_COUNT = 6;
const WEEKLY_EXPIRATION_COUNT = 4;

function thirdFriday(year: number, month: number): Date {
  const firstDay = new Date(year, month, 1);
  const firstFridayOffset = (5 - firstDay.getDay() + 7) % 7;
  return new Date(year, month, 1 + firstFridayOffset + 14);
}

function observedDate(year: number, month: number, day: number): Date {
  const date = new Date(year, month, day);
  if (date.getDay() === 6) date.setDate(date.getDate() - 1);
  if (date.getDay() === 0) date.setDate(date.getDate() + 1);
  return date;
}

function easterSunday(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31) - 1;
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month, day);
}

function isMarketHoliday(date: Date): boolean {
  const year = date.getFullYear();
  for (let holidayYear = year - 1; holidayYear <= year + 1; holidayYear += 1) {
    const fixedHolidays = [
      observedDate(holidayYear, 0, 1),
      observedDate(holidayYear, 6, 4),
      observedDate(holidayYear, 11, 25),
    ];
    if (holidayYear >= 2022) {
      fixedHolidays.push(observedDate(holidayYear, 5, 19));
    }
    if (
      fixedHolidays.some(
        (holiday) =>
          holiday.getFullYear() === year &&
          holiday.getMonth() === date.getMonth() &&
          holiday.getDate() === date.getDate(),
      )
    ) {
      return true;
    }

    const goodFriday = easterSunday(holidayYear);
    goodFriday.setDate(goodFriday.getDate() - 2);
    if (
      goodFriday.getFullYear() === year &&
      goodFriday.getMonth() === date.getMonth() &&
      goodFriday.getDate() === date.getDate()
    ) {
      return true;
    }
  }
  return false;
}

function adjustExpiration(date: Date): Date {
  const adjusted = new Date(date);
  while (isMarketHoliday(adjusted)) {
    adjusted.setDate(adjusted.getDate() - 1);
  }
  return adjusted;
}

export interface TradingDate {
  date: Date;
  elapsedDays: number;
}

export function getTradingDates(
  days: number,
  now = new Date(),
): TradingDate[] {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dates: TradingDate[] = [];

  for (let elapsedDays = 1; elapsedDays <= days; elapsedDays += 1) {
    const date = new Date(today);
    date.setDate(today.getDate() + elapsedDays);
    const weekday = date.getDay();
    if (weekday === 0 || weekday === 6 || isMarketHoliday(date)) continue;
    dates.push({ date, elapsedDays });
  }

  return dates;
}

/** Returns the next weekly and monthly expirations, moving market holidays back a day. */
export function getExpirations(
  locale = "en-US",
  now = new Date(),
): Expiration[] {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dates: Date[] = [];
  const daysUntilFriday = (5 - today.getDay() + 7) % 7 || 7;

  for (let week = 0; week < WEEKLY_EXPIRATION_COUNT; week += 1) {
    const friday = new Date(today);
    friday.setDate(today.getDate() + daysUntilFriday + week * 7);
    dates.push(adjustExpiration(friday));
  }

  for (let monthOffset = 0; dates.length < EXPIRATION_COUNT; monthOffset += 1) {
    const monthly = adjustExpiration(
      thirdFriday(today.getFullYear(), today.getMonth() + monthOffset),
    );
    if (
      monthly > today &&
      !dates.some((date) => date.getTime() === monthly.getTime())
    ) {
      dates.push(monthly);
    }
  }

  const todayUtc = Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );
  return dates
    .sort((left, right) => left.getTime() - right.getTime())
    .slice(0, EXPIRATION_COUNT)
    .map((date) => {
      const days = Math.round(
        (Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) -
          todayUtc) /
          86400000,
      );
      return {
        days,
        dteLabel: `${days}D`,
        dateLabel: date.toLocaleDateString(locale, {
          month: "short",
          day: "numeric",
        }),
      };
    });
}

export interface Quote {
  strike: number;
  type: OptionType;
  expirationDays: number;
  mid: number;
  bid: number;
  ask: number;
  last: number;
  iv: number;
  volume: number;
  openInterest: number;
  delta: number;
  gamma: number;
  theta: number;
  vega: number;
  rho: number;
  inTheMoney: boolean;
}

export interface Chain {
  symbol: string;
  spot: number;
  days: number;
  strikes: number[];
  quotes: Quote[];
}

function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function mulberry32(seed: number): () => number {
  let state = seed;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function round(value: number, decimals = 2): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function strikeRange(spot: number, step: number): number[] {
  const low = Math.floor((spot * 0.84) / step) * step;
  const high = Math.ceil((spot * 1.16) / step) * step;
  const strikes: number[] = [];
  for (let strike = low; strike <= high + 0.001; strike += step) {
    strikes.push(round(strike, 2));
  }
  return strikes;
}

export function generateChain(info: SymbolInfo, days: number): Chain {
  const random = mulberry32(hashString(`${info.symbol}:${days}`));
  const strikes = strikeRange(info.spot, info.strikeStep);
  const quotes: Quote[] = [];

  for (const strike of strikes) {
    for (const type of ["call", "put"] as OptionType[]) {
      const moneyness = Math.log(strike / info.spot);
      const smile = 2.4 * moneyness * moneyness;
      const skew =
        type === "put"
          ? Math.max(0, -moneyness) * 1.15
          : Math.max(0, moneyness) * 0.18;
      const term = 1 + Math.max(0, 30 - days) * 0.004;
      const noise = (random() - 0.5) * 0.02;
      const iv = clamp(
        info.baseIV * (1 + smile + skew) * term + noise,
        0.05,
        1.2,
      );

      const greeks = blackScholes(info.spot, strike, days / 365, iv, type);
      const mid = Math.max(0.01, round(greeks.price));
      const spread = Math.max(0.02, Math.min(0.6, mid * 0.025 + 0.02));
      const bid = Math.max(0.01, round(mid - spread / 2));
      const ask = round(mid + spread / 2);
      const last = Math.max(0.01, round(mid + (random() - 0.5) * spread));

      const distance = Math.abs(strike - info.spot) / (info.spot * 0.09);
      const activity = Math.exp(-distance * distance);
      const volume = Math.round(activity * (400 + random() * 5200));
      const openInterest = Math.round(activity * (900 + random() * 14000));

      quotes.push({
        strike,
        type,
        expirationDays: days,
        mid,
        bid,
        ask,
        last,
        iv,
        volume,
        openInterest,
        delta: greeks.delta,
        gamma: greeks.gamma,
        theta: greeks.theta,
        vega: greeks.vega,
        rho: greeks.rho,
        inTheMoney:
          type === "call" ? strike < info.spot : strike > info.spot,
      });
    }
  }

  return { symbol: info.symbol, spot: info.spot, days, strikes, quotes };
}

export function findQuote(
  chain: Chain,
  type: OptionType,
  strike: number,
): Quote {
  let best = chain.quotes[0];
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const quote of chain.quotes) {
    if (quote.type !== type) continue;
    const distance = Math.abs(quote.strike - strike);
    if (distance < bestDistance) {
      best = quote;
      bestDistance = distance;
    }
  }
  return best;
}

export function nearestStrike(chain: Chain, target: number): number {
  let best = chain.strikes[0];
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const strike of chain.strikes) {
    const distance = Math.abs(strike - target);
    if (distance < bestDistance) {
      best = strike;
      bestDistance = distance;
    }
  }
  return best;
}

export function atmStrike(chain: Chain): number {
  return nearestStrike(chain, chain.spot);
}

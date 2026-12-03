export type OptionType = "call" | "put";

export const RISK_FREE_RATE = 0.045;

export interface Greeks {
  price: number;
  delta: number;
  gamma: number;
  theta: number;
  vega: number;
  rho: number;
}

function normPdf(x: number): number {
  return Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
}

/** Abramowitz & Stegun approximation of the standard normal CDF. */
function normCdf(x: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(x));
  const poly =
    0.3193815 +
    t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)));
  const cdf = 1 - normPdf(x) * t * poly;
  return x >= 0 ? cdf : 1 - cdf;
}

/**
 * Black-Scholes-Merton price and greeks.
 * T is expressed in years; vega and rho are per 1% move.
 */
export function blackScholes(
  spot: number,
  strike: number,
  T: number,
  sigma: number,
  type: OptionType,
  rate: number = RISK_FREE_RATE,
): Greeks {
  if (T <= 0 || sigma <= 0 || spot <= 0 || strike <= 0) {
    const intrinsic =
      type === "call"
        ? Math.max(spot - strike, 0)
        : Math.max(strike - spot, 0);
    return {
      price: intrinsic,
      delta:
        type === "call"
          ? spot > strike
            ? 1
            : 0
          : spot < strike
            ? -1
            : 0,
      gamma: 0,
      theta: 0,
      vega: 0,
      rho: 0,
    };
  }

  const sqrtT = Math.sqrt(T);
  const d1 =
    (Math.log(spot / strike) + (rate + 0.5 * sigma * sigma) * T) /
    (sigma * sqrtT);
  const d2 = d1 - sigma * sqrtT;

  const nd1 = normCdf(d1);
  const nd2 = normCdf(d2);
  const pdf1 = normPdf(d1);
  const discount = Math.exp(-rate * T);

  const price =
    type === "call"
      ? spot * nd1 - strike * discount * nd2
      : strike * discount * normCdf(-d2) - spot * normCdf(-d1);

  const delta = type === "call" ? nd1 : nd1 - 1;
  const gamma = pdf1 / (spot * sigma * sqrtT);
  const theta =
    (-(spot * pdf1 * sigma) / (2 * sqrtT) -
      (type === "call" ? 1 : -1) * rate * strike * discount * nd2) /
    365;
  const vega = (spot * pdf1 * sqrtT) / 100;
  const rho =
    ((type === "call" ? 1 : -1) * strike * T * discount * nd2) / 100;

  return { price, delta, gamma, theta, vega, rho };
}

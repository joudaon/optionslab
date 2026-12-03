const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const compactCurrency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
});

const number = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 0,
});

const decimal = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatMoney(value: number): string {
  return currency.format(value);
}

export function formatSignedMoney(value: number): string {
  const prefix = value > 0 ? "+" : "";
  return `${prefix}${currency.format(value)}`;
}

export function formatCompactMoney(value: number): string {
  return compactCurrency.format(value);
}

export function formatAxisMoney(value: number): string {
  if (Math.abs(value) >= 1000) return compactCurrency.format(value);
  return `$${Math.round(value)}`;
}

export function formatNumber(value: number): string {
  return number.format(value);
}

export function formatDecimal(value: number): string {
  return decimal.format(value);
}

export function formatPercent(value: number, digits = 1): string {
  return `${(value * 100).toFixed(digits)}%`;
}

export function formatSignedPercent(value: number): string {
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(2)}%`;
}

/** Formats a value that is already expressed in percentage points. */
export function formatPercentValue(value: number, digits = 1): string {
  return `${value.toFixed(digits)}%`;
}

/** Formats a percentage-point value with an explicit plus sign for gains. */
export function formatSignedPercentValue(value: number, digits = 1): string {
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(digits)}%`;
}

export function formatAxisPercent(value: number): string {
  if (Math.abs(value) >= 1000) {
    return `${(value / 1000).toFixed(1)}k%`;
  }
  return `${Math.round(value)}%`;
}

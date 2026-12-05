// Display currency. Every price is set in US dollars; pesos are converted
// from those dollar amounts at the day's exchange rate.

export const CURRENCIES = ["USD", "PHP"] as const;
export type CurrencyCode = (typeof CURRENCIES)[number];

export const CURRENCY_LABELS: Record<CurrencyCode, string> = {
  USD: "US dollar",
  PHP: "Philippine peso",
};

export interface FxRate {
  php: number; // pesos per US dollar
  date: string | null; // the rate's publication date (YYYY-MM-DD), null for the fallback
}

// Used when the rate service can't be reached.
export const FALLBACK_RATE: FxRate = { php: 64, date: null };

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const php = new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", maximumFractionDigits: 0 });

// Converted pesos are rounded so they read like prices, not exchange math.
const pesoStep = (n: number) => (n < 10_000 ? 10 : n < 100_000 ? 100 : 1_000);

export function convert(amountUsd: number, currency: CurrencyCode, rate: FxRate): number {
  if (currency === "USD") return amountUsd;
  const pesos = amountUsd * rate.php;
  const step = pesoStep(pesos);
  return Math.round(pesos / step) * step;
}

// Formats an amount that is already in `currency`.
export const formatIn = (currency: CurrencyCode) => (amount: number) => (currency === "USD" ? usd : php).format(amount);

// Converts a USD price and formats it.
export const priceIn = (amountUsd: number, currency: CurrencyCode, rate: FxRate) => formatIn(currency)(convert(amountUsd, currency, rate));

export function rateLabel(rate: FxRate): string {
  const pesos = rate.php.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (!rate.date) return `about ₱${pesos} = $1`;
  const day = new Date(`${rate.date}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
  return `₱${pesos} = $1 on ${day}`;
}

export const isCurrency = (value: unknown): value is CurrencyCode => CURRENCIES.includes(value as CurrencyCode);

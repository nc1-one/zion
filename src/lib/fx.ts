// Server only: the US dollar to peso rate, refreshed daily.
// Source: Frankfurter (European Central Bank reference rates, no key needed).

import { FALLBACK_RATE, type FxRate } from "./currency";

const SOURCE = "https://api.frankfurter.dev/v1/latest?base=USD&symbols=PHP";

export async function getUsdPhpRate(): Promise<FxRate> {
  try {
    const res = await fetch(SOURCE, { next: { revalidate: 86400 }, signal: AbortSignal.timeout(4000) });
    if (!res.ok) return FALLBACK_RATE;
    const data = (await res.json()) as { date?: unknown; rates?: { PHP?: unknown } };
    const php = Number(data.rates?.PHP);
    // Guard against a bad payload: the peso has traded between 40 and 80 to the dollar for decades.
    if (!Number.isFinite(php) || php < 30 || php > 120) return FALLBACK_RATE;
    return { php, date: typeof data.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(data.date) ? data.date : null };
  } catch {
    return FALLBACK_RATE;
  }
}

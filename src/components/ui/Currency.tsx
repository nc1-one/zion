"use client";

import React, { createContext, useContext, useId, useSyncExternalStore } from "react";
import { CURRENCIES, CURRENCY_LABELS, FALLBACK_RATE, convert, formatIn, isCurrency, priceIn, rateLabel, type CurrencyCode, type FxRate } from "@/lib/currency";
import { cn } from "@/lib/utils";

// One currency setting for every price on the page, remembered on this device.
// Visitors in the Philippines start in pesos; everyone else starts in dollars.

const KEY = "zion-currency";
const listeners = new Set<() => void>();
let chosen: CurrencyCode | null = null;

function initial(): CurrencyCode {
  try {
    const saved = localStorage.getItem(KEY);
    if (isCurrency(saved)) return saved;
  } catch {}
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone === "Asia/Manila" ? "PHP" : "USD";
  } catch {
    return "USD";
  }
}

const snapshot = () => (chosen ??= initial());
const serverSnapshot = (): CurrencyCode => "USD";

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    chosen = null;
    onChange();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

function setCurrency(currency: CurrencyCode) {
  chosen = currency;
  try {
    localStorage.setItem(KEY, currency);
  } catch {}
  listeners.forEach((l) => l());
}

const RateContext = createContext<FxRate>(FALLBACK_RATE);

export function CurrencyProvider({ rate, children }: { rate: FxRate; children: React.ReactNode }) {
  return <RateContext.Provider value={rate}>{children}</RateContext.Provider>;
}

export function useCurrency() {
  const rate = useContext(RateContext);
  const currency = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  return {
    currency,
    rate,
    setCurrency,
    // A USD price in the chosen currency, as a number (for counters).
    convert: (amountUsd: number) => convert(amountUsd, currency, rate),
    // Formats a number that is already in the chosen currency.
    format: formatIn(currency),
    // Converts and formats a USD price.
    price: (amountUsd: number) => priceIn(amountUsd, currency, rate),
  };
}

export function CurrencySelect({ className }: { className?: string }) {
  const { currency } = useCurrency();
  const id = useId();
  return (
    <div className={cn("flex items-center justify-between gap-3 text-[0.8rem] text-mist", className)}>
      <span id={id}>Currency</span>
      <div role="group" aria-labelledby={id} className="inline-flex p-0.5 rounded-lg bg-night ring-1 ring-rule">
        {CURRENCIES.map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={c === currency}
            aria-label={CURRENCY_LABELS[c]}
            onClick={() => setCurrency(c)}
            className={cn(
              "h-7 px-3 rounded-md text-[0.78rem] font-medium transition-colors cursor-pointer",
              c === currency ? "bg-ink text-night" : "text-graphite hover:text-ink",
            )}
          >
            {c === "USD" ? "$ USD" : "₱ PHP"}
          </button>
        ))}
      </div>
    </div>
  );
}

// Shown under peso prices: they are converted from US dollar prices.
export function RateNote({ className }: { className?: string }) {
  const { currency, rate } = useCurrency();
  if (currency === "USD") return null;
  return <p className={cn("text-[0.75rem] leading-snug text-mist", className)}>Priced in US dollars, shown at {rateLabel(rate)}.</p>;
}

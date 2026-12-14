/** AI usage pricing: credits charged = provider-reported cost × markup, in credit units, rounded up. */
export function creditsForProviderCost(costUsd: number, markup: number, creditValueUsd: number): number {
  if (!Number.isFinite(costUsd) || costUsd <= 0) return 0;
  if (creditValueUsd <= 0 || markup <= 0) throw new Error("Invalid AI pricing configuration");
  // Round to micro-cents first so floating-point noise never adds a credit.
  const units = Math.round(((costUsd * markup) / creditValueUsd) * 1e6) / 1e6;
  return Math.ceil(units);
}

export function formatMinor(minor: number, currency: string, precision = 2): string {
  const value = minor / 10 ** precision;
  try {
    return new Intl.NumberFormat("en", { style: "currency", currency, maximumFractionDigits: precision }).format(value);
  } catch {
    return `${value.toFixed(precision)} ${currency}`;
  }
}

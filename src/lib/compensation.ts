/**
 * Creator pay = verified views / 1000 × view rate + verified watch hours × watch-hour rate,
 * never more than the creator's cap. Mirrors kaliza_record_performance in the database.
 * Views that are unavailable give no pay figure (null) — they are never treated as zero.
 */
export function creatorPayMinor(
  views: number | null,
  watchMs: number | null,
  viewRateMinor: number,
  watchHourRateMinor: number,
  capMinor: number,
): number | null {
  if (views === null) return null;
  const total = Math.floor((views * viewRateMinor) / 1000 + ((watchMs ?? 0) * watchHourRateMinor) / 3_600_000);
  return Math.min(Math.max(total, 0), capMinor);
}

/** Each creator's maximum pay is the campaign budget split evenly across the creator slots. */
export function perCreatorCapMinor(budgetMinor: number, maxCreators: number): number {
  if (maxCreators < 1) throw new Error("A campaign needs at least one creator");
  return Math.floor(budgetMinor / maxCreators);
}

/** Rwandan mobile number → national digits (7XXXXXXXX), or null when not valid. */
export function rwandaMobile(input: string): string | null {
  const m = /^(?:\+?250|0)?(7[2389]\d{7})$/.exec(input.replace(/[\s-]/g, ""));
  return m?.[1] ?? null;
}

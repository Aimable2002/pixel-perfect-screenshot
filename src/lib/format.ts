/** Verified numbers are shown as-is; numbers the platform does not report are shown as unavailable. */
export function showCount(n: number | null | undefined): string {
  return n === null || n === undefined ? "Not available" : new Intl.NumberFormat("en").format(n);
}
export function showWatch(ms: number | null | undefined): string {
  if (ms === null || ms === undefined) return "Not available";
  const h = ms / 3_600_000;
  return h >= 1 ? `${h.toFixed(1)} h` : `${Math.round(ms / 60_000)} min`;
}
const LABELS: Record<string, string> = {
  recommended: "Waiting for your approval", active: "Running", paused: "Paused", completed: "Completed", cancelled: "Cancelled", rejected: "Declined",
  accepted: "Joined — content not submitted", submitted: "Content waiting for review", revision_requested: "Changes requested", approved: "Approved — ready to post", published: "Posted and verified", withdrawn: "Withdrawn",
  pending_verification: "Being verified", verified: "Verified", not_found: "Not found on the connected account", requested: "Requested", paid: "Paid",
};
export const label = (s: string) => LABELS[s] ?? s;

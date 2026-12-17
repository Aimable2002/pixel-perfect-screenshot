// Zernio V2 through the private gateway connection: creator account links and post metrics. Server-only.
import { GATEWAY, gatewayHeaders } from "./kaliza.server";

const BASE = `${GATEWAY}/udc_kaliza_zernio/v2`;
const KEY_ENV = "UDC_KALIZA_ZERNIO_API_KEY";
export const CREATOR_PLATFORMS = ["tiktok", "instagram", "facebook", "youtube"] as const;
/** Platforms where Zernio reports watch time; elsewhere it is unavailable. */
const WATCH_TIME_PLATFORMS = new Set(["tiktok", "instagram", "facebook"]);

type Rec = Record<string, unknown>;
const rec = (v: unknown): Rec => (v && typeof v === "object" ? (v as Rec) : {});
const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);
const str = (v: unknown): string | null => (typeof v === "string" && v ? v : null);

async function zernio(path: string, init?: { body: unknown; idempotencyKey?: string }): Promise<unknown> {
  const headers: Record<string, string> = { ...gatewayHeaders(KEY_ENV) };
  if (init?.idempotencyKey) headers["Idempotency-Key"] = init.idempotencyKey;
  const res = await fetch(`${BASE}${path}`, init ? { method: "POST", headers, body: JSON.stringify(init.body) } : { headers });
  const text = await res.text();
  if (!res.ok) {
    console.error(`Zernio ${path} failed [${res.status}]: ${text.slice(0, 1500)}`);
    throw new Error(`Social account provider request failed (${res.status})`);
  }
  return text ? (JSON.parse(text) as unknown) : {};
}

function list(json: unknown): Rec[] {
  const d = rec(json)["data"];
  return Array.isArray(d) ? d.map(rec) : [];
}

/** One Zernio profile per creator, found again by the creator's user id. */
export async function ensureCreatorProfile(userId: string, displayName: string): Promise<string> {
  const found = list(await zernio(`/profiles?externalId=${encodeURIComponent(userId)}`)).find((p) => p["externalId"] === userId);
  const foundId = str(found?.["id"]);
  if (foundId) return foundId;
  const created = rec(await zernio("/profiles", {
    idempotencyKey: `kaliza-creator-${userId}`,
    body: { name: `Creator ${displayName} ${userId.slice(0, 8)}`, externalId: userId },
  }));
  const id = str(created["id"]) ?? str(rec(created["data"])["id"]);
  if (!id) throw new Error("Could not set up social account linking");
  return id;
}

export async function createConnectLink(profileId: string, platform: string): Promise<string> {
  const j = rec(await zernio("/connections/invites", { body: { profileId, platform, expiresInDays: 1 } }));
  const url = str(j["inviteUrl"]) ?? str(rec(j["data"])["inviteUrl"]);
  if (!url) throw new Error("Could not create a connection link");
  return url;
}

export type ZernioAccount = { id: string; platform: string; username: string | null; displayName: string | null; followers: number | null };

export async function listProfileAccounts(profileId: string): Promise<ZernioAccount[]> {
  const rows = list(await zernio(`/accounts?profileId=${encodeURIComponent(profileId)}&status=connected&limit=100`));
  return rows.flatMap((a) => {
    const id = str(a["id"]) ?? str(a["_id"]);
    const platform = str(a["platform"]);
    if (!id || !platform) return [];
    return [{ id, platform, username: str(a["username"]), displayName: str(a["displayName"]), followers: num(a["followersCount"]) ?? num(a["followers"]) }];
  });
}

export type PostMetrics = { platformPostId: string | null; views: number | null; watchMs: number | null; raw: Rec };

/** The id a platform puts in a post link: the last long path segment or a v= parameter. */
export function postKeyFromUrl(postUrl: string): string | null {
  try {
    const u = new URL(postUrl);
    const v = u.searchParams.get("v");
    if (v && v.length >= 6) return v;
    const seg = u.pathname.split("/").filter(Boolean).reverse().find((s) => /^[A-Za-z0-9_-]{6,}$/.test(s));
    return seg ?? null;
  } catch {
    return null;
  }
}

/**
 * Looks for the post among the posts of the creator's own connected account, so a link to
 * someone else's post is never accepted. Returns null when the provider does not list it.
 */
export async function findPostMetrics(accountId: string, platform: string, postUrl: string): Promise<PostMetrics | null> {
  const key = postKeyFromUrl(postUrl);
  if (!key) return null;
  const from = new Date(Date.now() - 90 * 86_400_000).toISOString().slice(0, 10);
  let cursor: string | null = null;
  for (let page = 0; page < 5; page++) {
    const q: string = `/metrics/posts?accountId=${encodeURIComponent(accountId)}&include=post&limit=100&fromDate=${from}${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ""}`;
    const json = await zernio(q);
    const row = list(json).find((r) => JSON.stringify(r).includes(key));
    if (row) {
      const m = { ...row, ...rec(row["metrics"]) };
      return {
        platformPostId: str(row["platformPostId"]) ?? str(rec(row["post"])["platformPostId"]),
        views: num(m["views"]),
        watchMs: WATCH_TIME_PLATFORMS.has(platform) ? num(m["totalWatchTime"]) : null,
        raw: row,
      };
    }
    cursor = str(rec(rec(json)["pagination"])["nextCursor"]);
    if (!cursor) break;
  }
  return null;
}

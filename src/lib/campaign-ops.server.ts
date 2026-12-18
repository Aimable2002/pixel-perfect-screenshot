// Server-only shared logic for creator campaigns: access checks, billed AI calls, publication checks.
import { adminClient, MODEL_ROUTES, openRouterChat, type ChatTurn } from "./kaliza.server";
import { creditsForProviderCost } from "./credits";
import { findPostMetrics } from "./zernio.server";

export type Admin = Awaited<ReturnType<typeof adminClient>>;

export async function loadConfig(admin: Admin) {
  const { data } = await admin.from("platform_config").select("*").eq("id", true).single();
  if (!data) throw new Error("Platform settings are missing");
  return data;
}

export async function hasRole(admin: Admin, userId: string, role: "admin" | "creator"): Promise<boolean> {
  const { data } = await admin.from("user_roles").select("role").eq("user_id", userId).eq("role", role).maybeSingle();
  return !!data;
}

export async function requireRole(admin: Admin, userId: string, role: "admin" | "creator") {
  if (!(await hasRole(admin, userId, role))) throw new Error(role === "admin" ? "Administrator access required" : "Creator account required");
}

export async function ownedBusiness(admin: Admin, businessId: string, userId: string) {
  const { data } = await admin.from("businesses").select("*").eq("id", businessId).eq("owner_id", userId).maybeSingle();
  if (!data) throw new Error("Business not found");
  return data;
}

/** One AI call paid from the user's AI credits: reserve first, settle at provider cost × markup. */
export async function billedAi(admin: Admin, opts: { userId: string; businessId: string; taskId: string; taskType: string; messages: ChatTurn[] }) {
  const cfg = await loadConfig(admin);
  if (!cfg.agent_enabled) throw new Error("The Kaliza agent is currently turned off by an administrator");
  const { data: reservationId, error } = await admin.rpc("kaliza_reserve_ai_credits", {
    p_user_id: opts.userId, p_business_id: opts.businessId, p_task_id: opts.taskId, p_amount: cfg.ai_max_reservation_credits,
  });
  if (error || !reservationId) {
    throw new Error(error?.message?.includes("insufficient") ? "Not enough AI credits for this right now. Free daily credits refresh tomorrow." : "Could not reserve AI credits");
  }
  try {
    const ai = await openRouterChat(MODEL_ROUTES.agent, opts.messages, cfg.ai_task_max_tokens);
    const markup = Number(cfg.ai_retail_markup);
    await admin.rpc("kaliza_settle_ai_credits_with_metadata", {
      p_reservation_id: reservationId, p_actual_credits: creditsForProviderCost(ai.costUsd, markup, Number(cfg.ai_credit_value_usd)),
      p_provider_model: ai.model, p_provider_request_id: ai.id ?? opts.taskId, p_input_tokens: ai.inputTokens, p_output_tokens: ai.outputTokens,
      p_provider_cost_usd: ai.costUsd, p_retail_value_usd: ai.costUsd * markup, p_task_type: opts.taskType, p_metadata: {},
    });
    return ai.content;
  } catch (e) {
    await admin.rpc("kaliza_release_ai_credits", { p_reservation_id: reservationId, p_reason: "AI request failed" });
    throw e instanceof Error ? e : new Error("AI request failed");
  }
}

export function parseJsonObject(text: string): Record<string, unknown> {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("The AI answer could not be read. Please try again.");
  try {
    return JSON.parse(text.slice(start, end + 1)) as Record<string, unknown>;
  } catch {
    throw new Error("The AI answer could not be read. Please try again.");
  }
}

/** Checks a creator's post with the provider and records verified numbers; unavailable views are not recorded. */
export async function syncPublication(admin: Admin, publicationId: string) {
  const { data: pub } = await admin.from("campaign_publications").select("*").eq("id", publicationId).maybeSingle();
  if (!pub) throw new Error("Post not found");
  const { data: account } = await admin.from("creator_accounts").select("provider_account_id").eq("id", pub.creator_account_id).maybeSingle();
  if (!account) throw new Error("The connected account for this post is missing");
  const found = await findPostMetrics(account.provider_account_id, pub.platform, pub.post_url);
  const now = new Date().toISOString();
  if (!found) {
    if (pub.status !== "verified") await admin.from("campaign_publications").update({ status: "not_found", last_synced_at: now }).eq("id", pub.id);
    return { verified: pub.status === "verified", views: null, watchMs: null, earnedMinor: 0 };
  }
  if (pub.status !== "verified") {
    await admin.from("campaign_publications").update({ status: "verified", verified_at: now, platform_post_id: found.platformPostId }).eq("id", pub.id);
    await admin.from("campaign_assignments").update({ status: "published", updated_at: now }).eq("id", pub.assignment_id);
  }
  if (found.views === null) return { verified: true, views: null, watchMs: null, earnedMinor: 0 };
  const { data, error } = await admin.rpc("kaliza_record_performance", {
    p_publication_id: pub.id, p_views: found.views, p_watch_ms: found.watchMs as number, p_source: "zernio", p_raw: found.raw as never,
  });
  if (error) {
    console.error("record performance failed", error.message);
    throw new Error("Could not record the verified numbers");
  }
  const earned = Number((data as { earned_minor?: number } | null)?.earned_minor ?? 0);
  return { verified: true, views: found.views, watchMs: found.watchMs, earnedMinor: earned };
}

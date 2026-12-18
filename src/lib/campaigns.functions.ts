import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { adminClient } from "./kaliza.server";
import { billedAi, loadConfig, ownedBusiness, parseJsonObject, requireRole, syncPublication, hasRole, type Admin } from "./campaign-ops.server";
import { CREATOR_PLATFORMS, createConnectLink, ensureCreatorProfile, listProfileAccounts } from "./zernio.server";
import { perCreatorCapMinor, rwandaMobile } from "./compensation";

const uuid = z.string().uuid();
const platformEnum = z.enum(CREATOR_PLATFORMS);

/* ───────────── Business: campaigns ───────────── */

export const recommendCampaign = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ businessId: uuid, requestId: uuid, budgetMinor: z.number().int().positive().max(1_000_000_000), goal: z.string().trim().max(600) }).parse(d))
  .handler(async ({ context, data }) => {
    const admin = await adminClient();
    const biz = await ownedBusiness(admin, data.businessId, context.userId);
    const cfg = await loadConfig(admin);
    if (cfg.creator_view_rate_minor === null || cfg.creator_watch_hour_rate_minor === null) {
      throw new Error("Creator pay rates have not been set by an administrator yet, so campaigns cannot be priced.");
    }
    const profile = (["name", "business_type", "location", "description", "products", "target_customers", "goals", "challenges"] as const)
      .map((k) => (biz[k] ? `${k.replace(/_/g, " ")}: ${String(biz[k])}` : null)).filter(Boolean).join("\n");
    const content = await billedAi(admin, {
      userId: context.userId, businessId: data.businessId, taskId: `campaign:${data.requestId}`, taskType: "campaign_recommendation",
      messages: [
        { role: "system", content: `You are Kaliza, a marketing agency planning one creator video campaign for a business. Creators are paid only for verified views and watch time, so never promise sales or view counts. Answer with one JSON object only, with keys: title (max 80 chars), objective (one sentence), rationale (why this fits the business, 2-3 sentences, mark assumptions), brief (what creators should film, 3-6 sentences), requirements (array of 3-6 short rules for the content), platforms (array from: ${CREATOR_PLATFORMS.join(", ")}), duration_days (7-30), max_creators (1-${cfg.creator_default_max_creators}).` },
        { role: "user", content: `Business profile:\n${profile}\n\nWhat the owner wants from this campaign: ${data.goal || "not stated"}\nBudget: ${data.budgetMinor / 10 ** cfg.currency_precision} ${cfg.currency}` },
      ],
    });
    const j = parseJsonObject(content);
    const text = (v: unknown, fallback: string) => (typeof v === "string" && v.trim() ? v.trim() : fallback);
    const platforms = (Array.isArray(j["platforms"]) ? j["platforms"] : []).filter((p): p is (typeof CREATOR_PLATFORMS)[number] => CREATOR_PLATFORMS.includes(p as never));
    const maxCreators = Math.min(Math.max(Math.round(Number(j["max_creators"]) || 1), 1), cfg.creator_default_max_creators);
    const duration = Math.min(Math.max(Math.round(Number(j["duration_days"]) || 14), 7), 30);
    const { data: row, error } = await admin.from("creator_campaigns").insert({
      business_id: data.businessId, created_by: context.userId,
      title: text(j["title"], "Creator campaign").slice(0, 120), objective: text(j["objective"], data.goal || "Awareness"),
      rationale: text(j["rationale"], ""), brief: text(j["brief"], ""),
      requirements: (Array.isArray(j["requirements"]) ? j["requirements"] : []).filter((r): r is string => typeof r === "string").slice(0, 8),
      platforms: platforms.length ? platforms : ["tiktok", "instagram"],
      budget_minor: data.budgetMinor, currency: cfg.currency,
      view_rate_minor: cfg.creator_view_rate_minor, watch_hour_rate_minor: cfg.creator_watch_hour_rate_minor,
      max_creators: maxCreators, per_creator_cap_minor: perCreatorCapMinor(data.budgetMinor, maxCreators), duration_days: duration,
    }).select("id").single();
    if (error || !row) {
      console.error("campaign insert failed", error?.message);
      throw new Error("Could not save the campaign plan");
    }
    return { id: row.id };
  });

async function ownedCampaign(admin: Admin, campaignId: string, userId: string) {
  const { data: c } = await admin.from("creator_campaigns").select("*").eq("id", campaignId).maybeSingle();
  if (!c) throw new Error("Campaign not found");
  await ownedBusiness(admin, c.business_id, userId);
  return c;
}

export const approveCampaign = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ campaignId: uuid }).parse(d))
  .handler(async ({ context, data }) => {
    const admin = await adminClient();
    await ownedCampaign(admin, data.campaignId, context.userId);
    const cfg = await loadConfig(admin);
    if (!cfg.creator_campaigns_enabled) throw new Error("Creator campaigns are switched off by an administrator");
    const { error } = await admin.rpc("kaliza_approve_creator_campaign", { p_campaign_id: data.campaignId, p_user_id: context.userId });
    if (error) {
      if (error.message.includes("insufficient funds")) throw new Error("Your wallet does not have enough available funds for this budget. Add funds first.");
      console.error("approve failed", error.message);
      throw new Error("Could not approve the campaign");
    }
    return { ok: true };
  });

export const closeCampaign = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ campaignId: uuid }).parse(d))
  .handler(async ({ context, data }) => {
    const admin = await adminClient();
    const c = await ownedCampaign(admin, data.campaignId, context.userId);
    const { error } = await admin.rpc("kaliza_close_creator_campaign", { p_campaign_id: c.id, p_status: c.status === "recommended" ? "rejected" : "cancelled" });
    if (error) throw new Error("Could not close the campaign");
    return { ok: true };
  });

export const reviewSubmission = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ submissionId: uuid, decision: z.enum(["passed", "needs_revision"]), note: z.string().trim().max(600) }).parse(d))
  .handler(async ({ context, data }) => {
    const admin = await adminClient();
    const { data: s } = await admin.from("campaign_submissions").select("id,assignment_id,business_id,review").eq("id", data.submissionId).maybeSingle();
    if (!s) throw new Error("Submission not found");
    await ownedBusiness(admin, s.business_id, context.userId);
    const now = new Date().toISOString();
    const prev = s.review && typeof s.review === "object" && !Array.isArray(s.review) ? s.review : {};
    await admin.from("campaign_submissions").update({ status: data.decision, reviewed_at: now, review: { ...prev, owner_note: data.note, owner_decision: data.decision } }).eq("id", s.id);
    await admin.from("campaign_assignments").update({ status: data.decision === "passed" ? "approved" : "revision_requested", updated_at: now }).eq("id", s.assignment_id);
    return { ok: true };
  });

async function latestSnapshots(admin: Admin, publicationIds: string[]) {
  const map = new Map<string, { views: number | null; watch_ms: number | null }>();
  if (!publicationIds.length) return map;
  const { data } = await admin.from("performance_snapshots").select("publication_id,views,watch_ms,captured_at").in("publication_id", publicationIds).order("captured_at", { ascending: false }).limit(1000);
  for (const s of data ?? []) if (!map.has(s.publication_id)) map.set(s.publication_id, { views: s.views, watch_ms: s.watch_ms });
  return map;
}

export const listCampaigns = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ businessId: uuid }).parse(d))
  .handler(async ({ context, data }) => {
    const admin = await adminClient();
    await ownedBusiness(admin, data.businessId, context.userId);
    const cfg = await loadConfig(admin);
    const { data: campaigns } = await admin.from("creator_campaigns").select("*").eq("business_id", data.businessId).order("created_at", { ascending: false }).limit(30);
    const ids = (campaigns ?? []).map((c) => c.id);
    const { data: assignments } = ids.length ? await admin.from("campaign_assignments").select("*").in("campaign_id", ids) : { data: [] };
    const aIds = (assignments ?? []).map((a) => a.id);
    const [subs, pubs, profiles] = await Promise.all([
      aIds.length ? admin.from("campaign_submissions").select("*").in("assignment_id", aIds).order("created_at", { ascending: false }) : { data: [] },
      aIds.length ? admin.from("campaign_publications").select("*").in("assignment_id", aIds) : { data: [] },
      aIds.length ? admin.from("creator_profiles").select("user_id,display_name").in("user_id", (assignments ?? []).map((a) => a.creator_id)) : { data: [] },
    ]);
    const snaps = await latestSnapshots(admin, (pubs.data ?? []).map((p) => p.id));
    return {
      currency: cfg.currency, precision: cfg.currency_precision, campaignsEnabled: cfg.creator_campaigns_enabled,
      ratesSet: cfg.creator_view_rate_minor !== null && cfg.creator_watch_hour_rate_minor !== null,
      campaigns: (campaigns ?? []).map((c) => ({
        id: c.id, title: c.title, objective: c.objective, rationale: c.rationale, brief: c.brief,
        requirements: Array.isArray(c.requirements) ? c.requirements.filter((r): r is string => typeof r === "string") : [],
        platforms: c.platforms, budgetMinor: c.budget_minor, viewRateMinor: c.view_rate_minor, watchHourRateMinor: c.watch_hour_rate_minor,
        maxCreators: c.max_creators, capMinor: c.per_creator_cap_minor, accruedMinor: c.accrued_minor, durationDays: c.duration_days, status: c.status, endsAt: c.ends_at,
        creators: (assignments ?? []).filter((a) => a.campaign_id === c.id).map((a) => {
          const sub = (subs.data ?? []).find((s) => s.assignment_id === a.id);
          const pub = (pubs.data ?? []).find((p) => p.assignment_id === a.id);
          const snap = pub ? snaps.get(pub.id) : undefined;
          return {
            assignmentId: a.id, name: (profiles.data ?? []).find((p) => p.user_id === a.creator_id)?.display_name ?? "Creator", status: a.status, accruedMinor: a.accrued_minor,
            submission: sub ? { id: sub.id, contentUrl: sub.content_url, caption: sub.caption, status: sub.status, aiSummary: sub.review && typeof sub.review === "object" && !Array.isArray(sub.review) && typeof sub.review["summary"] === "string" ? sub.review["summary"] : null } : null,
            post: pub ? { url: pub.post_url, status: pub.status, views: snap?.views ?? null, watchMs: snap?.watch_ms ?? null } : null,
          };
        }),
      })),
    };
  });

/* ───────────── Creator ───────────── */

export const getCreatorHub = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const admin = await adminClient();
    await requireRole(admin, context.userId, "creator");
    const cfg = await loadConfig(admin);
    const [profile, accounts, mine, earnings, payouts, open] = await Promise.all([
      admin.from("creator_profiles").select("*").eq("user_id", context.userId).maybeSingle(),
      admin.from("creator_accounts").select("id,platform,username,display_name,followers").eq("user_id", context.userId).eq("status", "connected"),
      admin.from("campaign_assignments").select("*").eq("creator_id", context.userId).order("accepted_at", { ascending: false }),
      admin.from("creator_earnings").select("gross_minor").eq("creator_id", context.userId),
      admin.from("creator_payouts").select("id,gross_minor,fee_minor,net_minor,status,requested_at,payout_reference,admin_note").eq("creator_id", context.userId).order("requested_at", { ascending: false }),
      admin.from("creator_campaigns").select("*").eq("status", "active").gt("ends_at", new Date().toISOString()).order("approved_at", { ascending: false }).limit(50),
    ]);
    const assignments = mine.data ?? [];
    const aIds = assignments.map((a) => a.id);
    const joined = new Set(assignments.map((a) => a.campaign_id));
    const [subs, pubs, myCampaigns] = await Promise.all([
      aIds.length ? admin.from("campaign_submissions").select("*").in("assignment_id", aIds).order("created_at", { ascending: false }) : { data: [] },
      aIds.length ? admin.from("campaign_publications").select("*").in("assignment_id", aIds) : { data: [] },
      aIds.length ? admin.from("creator_campaigns").select("id,title,brief,requirements,platforms,status,ends_at").in("id", [...joined]) : { data: [] },
    ]);
    const snaps = await latestSnapshots(admin, (pubs.data ?? []).map((p) => p.id));
    const earned = (earnings.data ?? []).reduce((n, e) => n + e.gross_minor, 0);
    const taken = (payouts.data ?? []).filter((p) => p.status !== "rejected").reduce((n, p) => n + p.gross_minor, 0);
    const reqs = (v: unknown) => (Array.isArray(v) ? v.filter((r): r is string => typeof r === "string") : []);
    return {
      currency: cfg.currency, precision: cfg.currency_precision, campaignsEnabled: cfg.creator_campaigns_enabled,
      minPayoutMinor: cfg.creator_min_payout_minor, payoutFeeRate: Number(cfg.creator_payout_fee_rate),
      profile: profile.data ? { displayName: profile.data.display_name, bio: profile.data.bio, payoutPhone: profile.data.payout_phone, payoutNetwork: profile.data.payout_network } : null,
      accounts: accounts.data ?? [],
      open: cfg.creator_campaigns_enabled ? (open.data ?? []).filter((c) => !joined.has(c.id) && c.committed_minor + c.per_creator_cap_minor <= c.budget_minor).map((c) => ({
        id: c.id, title: c.title, brief: c.brief, requirements: reqs(c.requirements), platforms: c.platforms,
        viewRateMinor: c.view_rate_minor, watchHourRateMinor: c.watch_hour_rate_minor, capMinor: c.per_creator_cap_minor, endsAt: c.ends_at,
      })) : [],
      work: assignments.map((a) => {
        const c = (myCampaigns.data ?? []).find((x) => x.id === a.campaign_id);
        const sub = (subs.data ?? []).find((s) => s.assignment_id === a.id);
        const pub = (pubs.data ?? []).find((p) => p.assignment_id === a.id);
        const snap = pub ? snaps.get(pub.id) : undefined;
        const review = sub?.review && typeof sub.review === "object" && !Array.isArray(sub.review) ? sub.review : {};
        return {
          assignmentId: a.id, title: c?.title ?? "Campaign", brief: c?.brief ?? "", requirements: reqs(c?.requirements), platforms: c?.platforms ?? [], campaignStatus: c?.status ?? "closed",
          status: a.status, accruedMinor: a.accrued_minor, capMinor: a.cap_minor, viewRateMinor: a.view_rate_minor, watchHourRateMinor: a.watch_hour_rate_minor,
          submission: sub ? { status: sub.status, contentUrl: sub.content_url, feedback: [review["summary"], review["owner_note"]].filter((x): x is string => typeof x === "string" && !!x).join(" — ") || null } : null,
          post: pub ? { id: pub.id, url: pub.post_url, status: pub.status, views: snap?.views ?? null, watchMs: snap?.watch_ms ?? null, lastChecked: pub.last_synced_at } : null,
        };
      }),
      earnedMinor: earned, availableMinor: earned - taken, payouts: payouts.data ?? [],
    };
  });

export const saveCreatorProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ displayName: z.string().trim().min(2).max(80), bio: z.string().trim().max(500), payoutPhone: z.string().trim().max(20), payoutNetwork: z.enum(["MTN", "AIRTEL"]) }).parse(d))
  .handler(async ({ context, data }) => {
    const admin = await adminClient();
    await requireRole(admin, context.userId, "creator");
    const phone = data.payoutPhone ? rwandaMobile(data.payoutPhone) : null;
    if (data.payoutPhone && !phone) throw new Error("Enter a valid Rwandan mobile money number");
    const { error } = await admin.from("creator_profiles").upsert({
      user_id: context.userId, display_name: data.displayName, bio: data.bio || null, payout_phone: phone, payout_network: phone ? data.payoutNetwork : null, updated_at: new Date().toISOString(),
    }, { onConflict: "user_id" });
    if (error) throw new Error("Could not save your profile");
    return { ok: true };
  });

async function creatorProfileId(admin: Admin, userId: string) {
  const { data: p } = await admin.from("creator_profiles").select("display_name,zernio_profile_id").eq("user_id", userId).maybeSingle();
  if (!p) throw new Error("Save your creator profile first");
  if (p.zernio_profile_id) return p.zernio_profile_id;
  const id = await ensureCreatorProfile(userId, p.display_name);
  await admin.from("creator_profiles").update({ zernio_profile_id: id }).eq("user_id", userId);
  return id;
}

export const startAccountConnect = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ platform: platformEnum }).parse(d))
  .handler(async ({ context, data }) => {
    const admin = await adminClient();
    await requireRole(admin, context.userId, "creator");
    return { url: await createConnectLink(await creatorProfileId(admin, context.userId), data.platform) };
  });

export const refreshCreatorAccounts = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const admin = await adminClient();
    await requireRole(admin, context.userId, "creator");
    const accounts = await listProfileAccounts(await creatorProfileId(admin, context.userId));
    const now = new Date().toISOString();
    for (const a of accounts) {
      const { data: other } = await admin.from("creator_accounts").select("user_id").eq("provider_account_id", a.id).maybeSingle();
      if (other && other.user_id !== context.userId) continue;
      await admin.from("creator_accounts").upsert({ user_id: context.userId, provider_account_id: a.id, platform: a.platform, username: a.username, display_name: a.displayName, followers: a.followers, status: "connected", updated_at: now }, { onConflict: "provider_account_id" });
    }
    const live = new Set(accounts.map((a) => a.id));
    const { data: stored } = await admin.from("creator_accounts").select("id,provider_account_id").eq("user_id", context.userId).eq("status", "connected");
    for (const s of stored ?? []) if (!live.has(s.provider_account_id)) await admin.from("creator_accounts").update({ status: "disconnected", updated_at: now }).eq("id", s.id);
    return { count: accounts.length };
  });

export const joinCampaign = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ campaignId: uuid }).parse(d))
  .handler(async ({ context, data }) => {
    const admin = await adminClient();
    await requireRole(admin, context.userId, "creator");
    const cfg = await loadConfig(admin);
    if (!cfg.creator_campaigns_enabled) throw new Error("Creator campaigns are switched off by an administrator");
    const { data: c } = await admin.from("creator_campaigns").select("platforms").eq("id", data.campaignId).maybeSingle();
    if (!c) throw new Error("Campaign not found");
    const { data: accounts } = await admin.from("creator_accounts").select("platform").eq("user_id", context.userId).eq("status", "connected");
    if (!(accounts ?? []).some((a) => c.platforms.includes(a.platform))) throw new Error("Connect an account on one of this campaign's platforms first");
    const { error } = await admin.rpc("kaliza_accept_creator_assignment", { p_campaign_id: data.campaignId, p_creator_id: context.userId });
    if (error) throw new Error(error.message.includes("campaign full") ? "This campaign already has all its creators" : "This campaign is no longer open");
    return { ok: true };
  });

async function myAssignment(admin: Admin, assignmentId: string, userId: string) {
  const { data: a } = await admin.from("campaign_assignments").select("*").eq("id", assignmentId).eq("creator_id", userId).maybeSingle();
  if (!a) throw new Error("Campaign work not found");
  return a;
}

export const submitContent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ assignmentId: uuid, contentUrl: z.string().trim().url().max(500), caption: z.string().trim().min(3).max(2200), script: z.string().trim().max(4000) }).parse(d))
  .handler(async ({ context, data }) => {
    const admin = await adminClient();
    const a = await myAssignment(admin, data.assignmentId, context.userId);
    if (!["accepted", "revision_requested", "submitted"].includes(a.status)) throw new Error("This work has already been approved");
    const { data: c } = await admin.from("creator_campaigns").select("id,created_by,brief,requirements,status").eq("id", a.campaign_id).single();
    if (!c || c.status !== "active") throw new Error("This campaign is not running");
    const { data: sub, error } = await admin.from("campaign_submissions").insert({
      assignment_id: a.id, business_id: a.business_id, creator_id: context.userId, content_url: data.contentUrl, caption: data.caption, script: data.script || null,
    }).select("id").single();
    if (error || !sub) throw new Error("Could not save your submission");
    const now = new Date().toISOString();
    await admin.from("campaign_assignments").update({ status: "submitted", updated_at: now }).eq("id", a.id);
    // First check of the written parts against the brief; the business owner makes the final call.
    try {
      const j = parseJsonObject(await billedAi(admin, {
        userId: c.created_by, businessId: a.business_id, taskId: `review:${sub.id}`, taskType: "submission_review",
        messages: [
          { role: "system", content: "You check a creator's caption and script against a campaign brief. You cannot see the video, so judge only the text. Answer with one JSON object: {\"meets_brief\": boolean, \"summary\": string (max 300 chars, concrete)}." },
          { role: "user", content: `Brief: ${c.brief}\nRequirements: ${JSON.stringify(c.requirements)}\n\nCaption: ${data.caption}\nScript: ${data.script || "(none provided)"}` },
        ],
      }));
      await admin.from("campaign_submissions").update({ review: { summary: typeof j["summary"] === "string" ? j["summary"] : "", meets_brief: j["meets_brief"] === true, scope: "caption and script only" } }).eq("id", sub.id);
    } catch (e) {
      console.error("submission text check skipped", e instanceof Error ? e.message : e);
    }
    return { ok: true };
  });

export const registerPost = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ assignmentId: uuid, accountId: uuid, postUrl: z.string().trim().url().max(500) }).parse(d))
  .handler(async ({ context, data }) => {
    const admin = await adminClient();
    const a = await myAssignment(admin, data.assignmentId, context.userId);
    if (!["approved", "published"].includes(a.status)) throw new Error("Your content must be approved before you post it");
    const { data: account } = await admin.from("creator_accounts").select("id,platform").eq("id", data.accountId).eq("user_id", context.userId).eq("status", "connected").maybeSingle();
    if (!account) throw new Error("Choose one of your connected accounts");
    const { data: existing } = await admin.from("campaign_publications").select("id,status").eq("assignment_id", a.id).maybeSingle();
    let pubId = existing?.id;
    if (existing && existing.status === "verified") throw new Error("Your post is already verified");
    if (existing) {
      await admin.from("campaign_publications").update({ creator_account_id: account.id, platform: account.platform, post_url: data.postUrl, status: "pending_verification" }).eq("id", existing.id);
    } else {
      const ins = await admin.from("campaign_publications").insert({
        assignment_id: a.id, campaign_id: a.campaign_id, business_id: a.business_id, creator_id: context.userId, creator_account_id: account.id, platform: account.platform, post_url: data.postUrl,
      }).select("id").single();
      if (ins.error || !ins.data) throw new Error("Could not save your post link");
      pubId = ins.data.id;
    }
    return syncPublication(admin, pubId as string);
  });

export const refreshPost = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ publicationId: uuid }).parse(d))
  .handler(async ({ context, data }) => {
    const admin = await adminClient();
    const { data: pub } = await admin.from("campaign_publications").select("creator_id,business_id").eq("id", data.publicationId).maybeSingle();
    if (!pub) throw new Error("Post not found");
    if (pub.creator_id !== context.userId && !(await hasRole(admin, context.userId, "admin"))) await ownedBusiness(admin, pub.business_id, context.userId);
    return syncPublication(admin, data.publicationId);
  });

export const requestPayout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ requestId: uuid }).parse(d))
  .handler(async ({ context, data }) => {
    const admin = await adminClient();
    await requireRole(admin, context.userId, "creator");
    const { error } = await admin.rpc("kaliza_request_creator_payout", { p_creator_id: context.userId, p_request_id: data.requestId });
    if (error) {
      if (error.message.includes("payout details missing")) throw new Error("Add your mobile money number before requesting a payout");
      if (error.message.includes("below minimum")) throw new Error("Your available earnings are below the minimum payout");
      console.error("payout request failed", error.message);
      throw new Error("Could not request the payout");
    }
    return { ok: true };
  });

/* ───────────── Administrator ───────────── */

export const getOperations = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const admin = await adminClient();
    await requireRole(admin, context.userId, "admin");
    const cfg = await loadConfig(admin);
    const [payouts, campaigns, pubs] = await Promise.all([
      admin.from("creator_payouts").select("*").order("requested_at", { ascending: false }).limit(50),
      admin.from("creator_campaigns").select("id,title,status,budget_minor,accrued_minor,committed_minor,ends_at").order("created_at", { ascending: false }).limit(50),
      admin.from("campaign_publications").select("id,post_url,platform,status,last_synced_at").order("created_at", { ascending: false }).limit(50),
    ]);
    const { data: names } = await admin.from("creator_profiles").select("user_id,display_name").in("user_id", (payouts.data ?? []).map((p) => p.creator_id));
    return {
      currency: cfg.currency, precision: cfg.currency_precision,
      settings: { enabled: cfg.creator_campaigns_enabled, viewRateMinor: cfg.creator_view_rate_minor, watchHourRateMinor: cfg.creator_watch_hour_rate_minor, payoutFeeRate: Number(cfg.creator_payout_fee_rate), minPayoutMinor: cfg.creator_min_payout_minor, maxCreators: cfg.creator_default_max_creators },
      payouts: (payouts.data ?? []).map((p) => ({ id: p.id, creator: (names ?? []).find((n) => n.user_id === p.creator_id)?.display_name ?? "Creator", grossMinor: p.gross_minor, feeMinor: p.fee_minor, netMinor: p.net_minor, phone: p.payout_phone, network: p.payout_network, status: p.status, requestedAt: p.requested_at, reference: p.payout_reference })),
      campaigns: campaigns.data ?? [], posts: pubs.data ?? [],
    };
  });

export const saveCreatorSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({
    enabled: z.boolean(), viewRateMinor: z.number().int().min(0).max(100_000_000), watchHourRateMinor: z.number().int().min(0).max(100_000_000),
    payoutFeeRate: z.number().min(0).max(0.5), minPayoutMinor: z.number().int().min(0), maxCreators: z.number().int().min(1).max(100),
  }).parse(d))
  .handler(async ({ context, data }) => {
    const admin = await adminClient();
    await requireRole(admin, context.userId, "admin");
    const { error } = await admin.from("platform_config").update({
      creator_campaigns_enabled: data.enabled, creator_view_rate_minor: data.viewRateMinor, creator_watch_hour_rate_minor: data.watchHourRateMinor,
      creator_payout_fee_rate: data.payoutFeeRate, creator_min_payout_minor: data.minPayoutMinor, creator_default_max_creators: data.maxCreators,
    }).eq("id", true);
    if (error) throw new Error("Could not save the settings");
    await admin.from("admin_audit_log").insert({ actor_user_id: context.userId, action: "creator_settings_updated", entity_type: "platform_config", details: data });
    return { ok: true };
  });

export const processPayout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ payoutId: uuid, action: z.enum(["paid", "rejected"]), reference: z.string().trim().max(120), note: z.string().trim().max(500) }).parse(d))
  .handler(async ({ context, data }) => {
    const admin = await adminClient();
    await requireRole(admin, context.userId, "admin");
    if (data.action === "paid" && !data.reference) throw new Error("Enter the transfer reference for this payout");
    const { data: row, error } = await admin.from("creator_payouts").update({
      status: data.action, payout_reference: data.reference || null, admin_note: data.note || null, processed_by: context.userId, processed_at: new Date().toISOString(),
    }).eq("id", data.payoutId).eq("status", "requested").select("id").maybeSingle();
    if (error || !row) throw new Error("This payout has already been handled");
    await admin.from("admin_audit_log").insert({ actor_user_id: context.userId, action: `creator_payout_${data.action}`, entity_type: "creator_payout", entity_id: data.payoutId, details: { reference: data.reference, note: data.note } });
    return { ok: true };
  });

export const refreshAllPosts = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const admin = await adminClient();
    await requireRole(admin, context.userId, "admin");
    const { data: pubs } = await admin.from("campaign_publications").select("id").in("status", ["verified", "pending_verification"]).order("last_synced_at", { ascending: true, nullsFirst: true }).limit(20);
    let checked = 0, failed = 0;
    for (const p of pubs ?? []) {
      try { await syncPublication(admin, p.id); checked++; } catch { failed++; }
    }
    return { checked, failed };
  });

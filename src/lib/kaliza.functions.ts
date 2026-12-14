import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { adminClient, MODEL_ROUTES, openRouterChat, providerStatus, type ChatTurn } from "./kaliza.server";
import { creditsForProviderCost } from "./credits";

export const getMe = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: roles } = await context.supabase.from("user_roles").select("role").eq("user_id", context.userId);
    const { data: businesses } = await context.supabase
      .from("businesses")
      .select("id,name,business_type,location,marketing_status,goals,website")
      .eq("owner_id", context.userId)
      .order("created_at");
    const roleList = (roles ?? []).map((r) => r.role as string);
    return {
      userId: context.userId,
      email: typeof context.claims["email"] === "string" ? (context.claims["email"] as string) : "",
      isAdmin: roleList.includes("admin"),
      isCreator: roleList.includes("creator"),
      businesses: businesses ?? [],
    };
  });

export const becomeCreator = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const admin = await adminClient();
    const { error } = await admin.from("user_roles").upsert(
      { user_id: context.userId, role: "creator" },
      { onConflict: "user_id,role", ignoreDuplicates: true },
    );
    if (error) throw new Error("Could not set up your creator account");
    return { ok: true };
  });

const businessSchema = z.object({
  name: z.string().trim().min(2).max(120),
  business_type: z.string().trim().max(120).optional(),
  location: z.string().trim().max(120).optional(),
  website: z.string().trim().max(300).optional(),
  description: z.string().trim().max(2000).optional(),
  target_customers: z.string().trim().max(1000).optional(),
  goals: z.string().trim().max(1000).optional(),
});

export const createBusiness = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => businessSchema.parse(d))
  .handler(async ({ context, data }) => {
    const clean = Object.fromEntries(Object.entries(data).filter(([, v]) => v !== undefined && v !== ""));
    const { data: row, error } = await context.supabase
      .from("businesses")
      .insert({ ...clean, name: data.name, owner_id: context.userId })
      .select("id")
      .single();
    if (error || !row) throw new Error("Could not save your business");
    return { id: row.id };
  });

async function assertOwner(supabase: { from: (t: "businesses") => any }, businessId: string, userId: string) {
  const { data } = await supabase.from("businesses").select("*").eq("id", businessId).eq("owner_id", userId).maybeSingle();
  if (!data) throw new Error("Business not found");
  return data as Record<string, string | number | null>;
}

export const getBusinessOverview = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ businessId: z.string().uuid() }).parse(d))
  .handler(async ({ context, data }) => {
    await assertOwner(context.supabase, data.businessId, context.userId);
    const [wallet, credits, campaigns, cfg] = await Promise.all([
      context.supabase.rpc("kaliza_get_wallet_summary", { p_business_id: data.businessId }),
      context.supabase.from("ai_credit_accounts").select("daily_credits_remaining,subscription_credits,purchased_credits,reserved_credits,debt_credits").eq("user_id", context.userId).maybeSingle(),
      context.supabase.from("campaigns").select("id,name,status,budget_minor,currency,created_at").eq("business_id", data.businessId).order("created_at", { ascending: false }).limit(10),
      context.supabase.from("platform_config").select("currency,currency_precision,daily_free_ai_credits,payments_enabled,creator_campaigns_enabled").eq("id", true).maybeSingle(),
    ]);
    const w = wallet.data?.[0];
    return {
      wallet: w ? { gross: Number(w.gross_minor), fees: Number(w.fees_minor), net: Number(w.net_minor), reserved: Number(w.reserved_minor), spend: Number(w.spend_minor), remaining: Number(w.remaining_minor) } : null,
      credits: credits.data ?? null,
      campaigns: campaigns.data ?? [],
      config: cfg.data ?? null,
    };
  });

export const listMessages = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ businessId: z.string().uuid() }).parse(d))
  .handler(async ({ context, data }) => {
    const { data: conv } = await context.supabase
      .from("business_conversations").select("id").eq("business_id", data.businessId)
      .order("updated_at", { ascending: false }).limit(1).maybeSingle();
    if (!conv) return { conversationId: null, messages: [] };
    const { data: msgs } = await context.supabase
      .from("business_messages").select("id,role,content,created_at,provider_model")
      .eq("conversation_id", conv.id).order("created_at").limit(200);
    return { conversationId: conv.id, messages: msgs ?? [] };
  });

export const sendAgentMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ businessId: z.string().uuid(), content: z.string().trim().min(1).max(4000), requestId: z.string().uuid() }).parse(d))
  .handler(async ({ context, data }) => {
    const biz = await assertOwner(context.supabase, data.businessId, context.userId);
    const admin = await adminClient();
    const { data: cfg } = await admin.from("platform_config").select("*").eq("id", true).single();
    if (!cfg?.agent_enabled) throw new Error("The Kaliza agent is currently turned off by an administrator");

    let { data: conv } = await admin.from("business_conversations").select("id")
      .eq("business_id", data.businessId).order("updated_at", { ascending: false }).limit(1).maybeSingle();
    if (!conv) {
      const created = await admin.from("business_conversations")
        .insert({ business_id: data.businessId, user_id: context.userId, title: "Strategy" }).select("id").single();
      if (created.error || !created.data) throw new Error("Could not start a conversation");
      conv = created.data;
    }

    const { data: history } = await admin.from("business_messages").select("role,content")
      .eq("conversation_id", conv.id).order("created_at", { ascending: false }).limit(20);

    const { data: reservationId, error: resErr } = await admin.rpc("kaliza_reserve_ai_credits", {
      p_user_id: context.userId, p_business_id: data.businessId, p_task_id: `agent:${data.requestId}`,
      p_amount: cfg.ai_max_reservation_credits,
    });
    if (resErr || !reservationId) {
      throw new Error(resErr?.message?.includes("insufficient") ? "You're out of AI credits for now. Your free daily credits refresh tomorrow." : "Could not reserve AI credits");
    }

    await admin.from("business_messages").insert({
      conversation_id: conv.id, business_id: data.businessId, user_id: context.userId, role: "user", content: data.content,
    });

    const profile = ["name", "business_type", "location", "website", "description", "products", "pricing", "target_customers", "goals", "challenges", "brand_preferences"]
      .map((k) => (biz[k] ? `${k.replace(/_/g, " ")}: ${biz[k]}` : null)).filter(Boolean).join("\n");
    const messages: ChatTurn[] = [
      { role: "system", content: `You are Kaliza, an AI marketing intelligence and execution agency working for one business. Be concrete, strategic and honest. Separate confirmed facts from assumptions, ask for missing information, and never promise sales, conversions or performance you cannot verify. Creator campaigns, payments and publishing require explicit owner approval and funding before anything is executed.\n\nBusiness profile:\n${profile}` },
      ...((history ?? []).reverse().map((m) => ({ role: m.role === "assistant" ? "assistant" : "user", content: m.content }) as ChatTurn)),
      { role: "user", content: data.content },
    ];

    try {
      const ai = await openRouterChat(MODEL_ROUTES.agent, messages, cfg.ai_task_max_tokens);
      const markup = Number(cfg.ai_retail_markup);
      const creditValue = Number(cfg.ai_credit_value_usd);
      const credits = creditsForProviderCost(ai.costUsd, markup, creditValue);
      await admin.rpc("kaliza_settle_ai_credits_with_metadata", {
        p_reservation_id: reservationId, p_actual_credits: credits, p_provider_model: ai.model,
        p_provider_request_id: ai.id ?? data.requestId, p_input_tokens: ai.inputTokens, p_output_tokens: ai.outputTokens,
        p_provider_cost_usd: ai.costUsd, p_retail_value_usd: ai.costUsd * markup, p_task_type: "agent",
        p_metadata: { conversation_id: conv.id },
      });
      await admin.from("business_messages").insert({
        conversation_id: conv.id, business_id: data.businessId, user_id: context.userId, role: "assistant", content: ai.content,
        provider_model: ai.model, provider_request_id: ai.id, input_tokens: ai.inputTokens, output_tokens: ai.outputTokens, provider_cost_usd: ai.costUsd,
      });
      await admin.from("business_conversations").update({ updated_at: new Date().toISOString() }).eq("id", conv.id);
      return { ok: true, creditsCharged: credits };
    } catch (e) {
      await admin.rpc("kaliza_release_ai_credits", { p_reservation_id: reservationId, p_reason: "AI request failed" });
      throw e instanceof Error ? e : new Error("AI request failed");
    }
  });

export const getAdminOverview = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (!isAdmin) throw new Error("Administrator access required");
    const admin = await adminClient();
    const count = async (t: "businesses" | "campaigns" | "payment_intents" | "user_roles") =>
      (await admin.from(t).select("*", { count: "exact", head: true })).count ?? 0;
    const [businesses, campaigns, payments, roles, cfg, openrouter, zernio, flutterwave, recent] = await Promise.all([
      count("businesses"), count("campaigns"), count("payment_intents"), count("user_roles"),
      admin.from("platform_config").select("currency,marketing_fee_rate,daily_free_ai_credits,ai_retail_markup,agent_enabled,payments_enabled,creator_campaigns_enabled,notifications_enabled").eq("id", true).maybeSingle(),
      providerStatus("udc_kaliza_openrouter", "UDC_KALIZA_OPENROUTER_API_KEY", "/api/v1/key"),
      providerStatus("udc_kaliza_zernio", "UDC_KALIZA_ZERNIO_API_KEY", "/v2/profiles"),
      providerStatus("udc_kaliza_flutterwave_v4_live", "UDC_KALIZA_FLUTTERWAVE_V4_LIVE_API_KEY", "/customers?page=1"),
      admin.from("businesses").select("id,name,location,marketing_status,created_at").order("created_at", { ascending: false }).limit(8),
    ]);
    return {
      counts: { businesses, campaigns, payments, roleAssignments: roles },
      config: cfg.data ?? null,
      providers: [
        { name: "OpenRouter (AI)", ...openrouter },
        { name: "Zernio (creators & messaging)", ...zernio },
        { name: "Flutterwave V4 live (payments)", ...flutterwave },
      ],
      recentBusinesses: recent.data ?? [],
    };
  });

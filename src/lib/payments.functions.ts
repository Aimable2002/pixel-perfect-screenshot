import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { adminClient } from "./kaliza.server";
import { loadConfig, ownedBusiness, type Admin } from "./campaign-ops.server";
import { createMobileMoneyCharge, getCharge } from "./flutterwave.server";
import { rwandaMobile } from "./compensation";

const FAILED = new Set(["failed", "voided", "cancelled", "timeout"]);

async function settle(admin: Admin, intentId: string) {
  const { data: p } = await admin.from("payment_intents").select("*").eq("id", intentId).maybeSingle();
  if (!p) throw new Error("Payment not found");
  if (p.status === "succeeded" || p.status === "failed" || !p.provider_charge_id) return p.status;
  const charge = await getCharge(p.provider_charge_id);
  const expected = p.amount_minor / 10 ** p.currency_precision;
  if (charge.status === "succeeded") {
    if (charge.currency !== p.currency || charge.reference !== p.reference || charge.amount < expected) {
      console.error(`Charge ${charge.id} does not match payment ${p.id}`);
      throw new Error("The payment did not match the expected amount; it has not been credited.");
    }
    const { error } = await admin.rpc("kaliza_complete_payment", { p_payment_intent_id: p.id, p_provider_reference: charge.id, p_provider_payload: charge.raw as never });
    if (error) {
      console.error("complete payment failed", error.message);
      throw new Error("The payment was received but could not be recorded yet. Check again shortly.");
    }
    return "succeeded";
  }
  if (FAILED.has(charge.status)) {
    await admin.from("payment_intents").update({ status: "failed", provider_status: charge.status, updated_at: new Date().toISOString() }).eq("id", p.id);
    return "failed";
  }
  return p.status;
}

export const startDeposit = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({
    businessId: z.string().uuid(), requestId: z.string().uuid(), amountMinor: z.number().int().positive().max(1_000_000_000),
    phone: z.string().trim().max(20), network: z.enum(["MTN", "AIRTEL"]),
  }).parse(d))
  .handler(async ({ context, data }) => {
    const admin = await adminClient();
    await ownedBusiness(admin, data.businessId, context.userId);
    const cfg = await loadConfig(admin);
    if (!cfg.payments_enabled) throw new Error("Deposits are switched off by an administrator");
    if (data.amountMinor < cfg.min_deposit_minor) throw new Error("That amount is below the minimum deposit");
    const phone = rwandaMobile(data.phone);
    if (!phone) throw new Error("Enter a valid Rwandan mobile money number");
    const email = typeof context.claims["email"] === "string" ? (context.claims["email"] as string) : "";
    if (!email) throw new Error("Your account needs an email address to pay");

    const existing = await admin.from("payment_intents").select("id,payment_instruction,status").eq("request_id", data.requestId).eq("user_id", context.userId).maybeSingle();
    if (existing.data) return { intentId: existing.data.id, instruction: existing.data.payment_instruction, status: existing.data.status };

    const reference = `kz-${data.requestId.replace(/-/g, "")}`;
    const { data: intent, error } = await admin.from("payment_intents").insert({
      business_id: data.businessId, user_id: context.userId, purpose: "ad_deposit", payment_method: "mobile_money",
      amount_minor: data.amountMinor, currency: cfg.currency, currency_precision: cfg.currency_precision, reference, request_id: data.requestId,
    }).select("id").single();
    if (error || !intent) throw new Error("Could not start the payment");
    try {
      const charge = await createMobileMoneyCharge({
        reference, amount: data.amountMinor / 10 ** cfg.currency_precision, currency: cfg.currency, email, phone, network: data.network, idempotencyKey: reference,
      });
      const instruction = charge.instruction ?? "Approve the payment request on your phone.";
      await admin.from("payment_intents").update({ status: "processing", provider_charge_id: charge.id, provider_status: charge.status, payment_instruction: instruction, checkout_url: charge.redirectUrl, updated_at: new Date().toISOString() }).eq("id", intent.id);
      return { intentId: intent.id, instruction, status: "processing" };
    } catch (e) {
      await admin.from("payment_intents").update({ status: "failed", provider_status: "request_failed", updated_at: new Date().toISOString() }).eq("id", intent.id);
      throw e instanceof Error ? e : new Error("Could not start the payment");
    }
  });

export const checkDeposit = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ intentId: z.string().uuid() }).parse(d))
  .handler(async ({ context, data }) => {
    const admin = await adminClient();
    const { data: p } = await admin.from("payment_intents").select("id").eq("id", data.intentId).eq("user_id", context.userId).maybeSingle();
    if (!p) throw new Error("Payment not found");
    return { status: await settle(admin, p.id) };
  });

export const listDeposits = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ businessId: z.string().uuid() }).parse(d))
  .handler(async ({ context, data }) => {
    const admin = await adminClient();
    await ownedBusiness(admin, data.businessId, context.userId);
    const { data: rows } = await admin.from("payment_intents").select("id,amount_minor,currency,status,payment_instruction,created_at")
      .eq("business_id", data.businessId).eq("purpose", "ad_deposit").order("created_at", { ascending: false }).limit(10);
    return rows ?? [];
  });

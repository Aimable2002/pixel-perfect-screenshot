// Flutterwave V4 (live) through the private gateway connection. Server-only.
import { GATEWAY, gatewayHeaders } from "./kaliza.server";

const BASE = `${GATEWAY}/udc_kaliza_flutterwave_v4_live`;
const KEY_ENV = "UDC_KALIZA_FLUTTERWAVE_V4_LIVE_API_KEY";

export type FwCharge = {
  id: string;
  status: string;
  amount: number;
  currency: string;
  reference: string;
  instruction: string | null;
  redirectUrl: string | null;
  raw: Record<string, unknown>;
};

function asRecord(v: unknown): Record<string, unknown> {
  return v && typeof v === "object" ? (v as Record<string, unknown>) : {};
}

function toCharge(json: unknown): FwCharge {
  const d = asRecord(asRecord(json)["data"]);
  const next = asRecord(d["next_action"]);
  const note = asRecord(next["payment_instruction"])["note"];
  const url = asRecord(next["redirect_url"])["url"];
  const id = d["id"];
  if (typeof id !== "string") throw new Error("Payment provider returned an unexpected response");
  return {
    id,
    status: String(d["status"] ?? "unknown"),
    amount: Number(d["amount"]),
    currency: String(d["currency"] ?? ""),
    reference: String(d["reference"] ?? ""),
    instruction: typeof note === "string" ? note : null,
    redirectUrl: typeof url === "string" ? url : null,
    raw: d,
  };
}

async function fw(path: string, init?: { body: unknown; idempotencyKey: string }): Promise<unknown> {
  const headers: Record<string, string> = { ...gatewayHeaders(KEY_ENV), "X-Trace-Id": crypto.randomUUID() };
  if (init) headers["X-Idempotency-Key"] = init.idempotencyKey;
  const res = await fetch(`${BASE}${path}`, init ? { method: "POST", headers, body: JSON.stringify(init.body) } : { headers });
  const text = await res.text();
  if (!res.ok) {
    console.error(`Flutterwave ${path} failed [${res.status}]: ${text.slice(0, 1500)}`);
    throw new Error(`Payment provider request failed (${res.status})`);
  }
  return JSON.parse(text) as unknown;
}

export async function createMobileMoneyCharge(input: {
  reference: string;
  amount: number;
  currency: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string; // national digits
  network: string;
  idempotencyKey: string;
}): Promise<FwCharge> {
  const json = await fw("/orchestration/direct-charges", {
    idempotencyKey: input.idempotencyKey,
    body: {
      amount: input.amount,
      currency: input.currency,
      reference: input.reference,
      customer: {
        email: input.email,
        name: { first: input.firstName, last: input.lastName },
        phone: { country_code: "250", number: input.phone },
      },
      payment_method: {
        type: "mobile_money",
        mobile_money: { country_code: "250", network: input.network, phone_number: input.phone },
      },
    },
  });
  return toCharge(json);
}

export async function getCharge(chargeId: string): Promise<FwCharge> {
  return toCharge(await fw(`/charges/${encodeURIComponent(chargeId)}`));
}

// Server-only helpers: provider gateway calls and privileged database access.
export const GATEWAY = "https://connector-gateway.lovable.dev";

/** Task routing: which model handles which kind of work. */
export const MODEL_ROUTES = {
  agent: "google/gemini-3.8-flash",
} as const;

export async function adminClient() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

export function gatewayHeaders(connKeyEnv: string): Record<string, string> {
  const lovable = process.env["LOVABLE_API_KEY"];
  const conn = process.env[connKeyEnv];
  if (!lovable || !conn) throw new Error(`Provider connection not configured (${connKeyEnv})`);
  return { Authorization: `Bearer ${lovable}`, "X-Connection-Api-Key": conn, "Content-Type": "application/json" };
}

export async function providerStatus(connector: string, keyEnv: string, path: string): Promise<{ ok: boolean; status: number }> {
  try {
    const res = await fetch(`${GATEWAY}/${connector}${path}`, { headers: gatewayHeaders(keyEnv) });
    return { ok: res.ok, status: res.status };
  } catch {
    return { ok: false, status: 0 };
  }
}

export type ChatTurn = { role: "system" | "user" | "assistant"; content: string };

export async function openRouterChat(model: string, messages: ChatTurn[], maxTokens: number) {
  const res = await fetch(`${GATEWAY}/udc_kaliza_openrouter/api/v1/chat/completions`, {
    method: "POST",
    headers: gatewayHeaders("UDC_KALIZA_OPENROUTER_API_KEY"),
    body: JSON.stringify({ model, messages, max_tokens: maxTokens, usage: { include: true } }),
  });
  if (!res.ok) {
    const body = await res.text();
    console.error(`OpenRouter request failed [${res.status}]: ${body}`);
    throw new Error(`AI provider request failed (${res.status})`);
  }
  const json = (await res.json()) as {
    id?: string;
    model?: string;
    choices?: { message?: { content?: string } }[];
    usage?: { prompt_tokens?: number; completion_tokens?: number; cost?: number };
  };
  const content = json.choices?.[0]?.message?.content?.trim() ?? "";
  if (!content) throw new Error("AI provider returned an empty response");
  return {
    content,
    id: json.id ?? null,
    model: json.model ?? model,
    inputTokens: json.usage?.prompt_tokens ?? 0,
    outputTokens: json.usage?.completion_tokens ?? 0,
    costUsd: json.usage?.cost ?? 0,
  };
}

<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Kaliza architecture
- Keep business, creator and administrator authorization separate and validate access server-side; page guards alone do not protect data.
- Use the user-owned external Supabase as the persistent source of truth; do not enable a replacement Cloud database.
- Mandatory provider adapters are server-only OpenRouter, Flutterwave V4 and Zernio V2; preserve provider-reported costs and capability limitations.
- Persist workflow state and financial records independently of browser sessions; retries must not duplicate consequential operations.
- Keep provider credentials in private connectors or Secrets, never source files; connector authentication checks are not end-to-end workflow validation.

- External Supabase configuration uses KALIZA_SUPABASE_URL, KALIZA_SUPABASE_PUBLISHABLE_KEY, KALIZA_SUPABASE_SECRET_KEY and KALIZA_DATABASE_URL because SUPABASE_ secret names are platform-reserved; privileged values remain server-only.
- Reuse the existing Kaliza schema where it fits; the database is pre-launch (owner confirmed not live), so restructuring is allowed, but financial ledgers stay append-only.
- Signed-in pages live under src/routes/_authenticated (client-only gate); every server function uses requireSupabaseAuth and checks business ownership or admin role itself.
- AI calls go through the OpenRouter connector in src/lib/kaliza.server.ts with model routes in MODEL_ROUTES; each call reserves credits first and settles at provider cost × platform markup.

- Creator campaigns live in creator_campaigns/campaign_assignments/campaign_submissions/campaign_publications/performance_snapshots/creator_earnings/creator_payouts; the legacy Meta-ads `campaigns` table is unused.
- Flutterwave V4 calls go through src/lib/flutterwave.server.ts (gateway connector udc_kaliza_flutterwave_v4_live) with X-Trace-Id/X-Idempotency-Key on every write; payments are verified by GET /charges/{id} before kaliza_complete_payment.
- Creator pay = verified views/1000 × view rate + verified watch hours × watch-hour rate (src/lib/compensation.ts); unavailable metrics count as unavailable, never zero-filled.

# Kaliza architecture and secure setup

## Release objective
A persistent marketing intelligence and execution agency. Business customers approve strategy and spending; Kaliza manages authorized operations. Creator distribution is the first execution engine, not the whole product. No mock production integrations or invented analytics.

## Architecture
1. TanStack Start business, creator and administrator workspaces; server-side authorization on every sensitive operation.
2. A new external Supabase project owned by the user: Auth, private Storage and PostgreSQL with business membership RLS. No Lovable Cloud activation or replacement database.
3. Private knowledge: products, documents, conversations, research, decisions, artifacts, sources, versions and learning. Retrieval always scoped to active business and membership. Aggregated cross-business learning requires consent and anonymization.
4. Persistent execution: PostgreSQL jobs, checkpoints, leases, bounded recovery and idempotent operations. Proposed Supabase scheduling/queue facilities must be verified on the connected project. No browser timers as operational infrastructure.
5. Server-only OpenRouter adapter: task classification, configurable model routing/fallback, actual provider cost records and separate AI usage ledger. Configurable initial multiplier 3. Insufficient-balance semantics follow the specification.
6. Creator execution: recommended campaign, approvals, funding, commitments, assignments, briefs, content review, revision, verified publication and reconciled evidence. Zernio V2 adapters retain platform-specific measurement limitations.
7. Separate immutable AI and campaign accounting, atomic gross reserves, deposit verification, payouts, refunds, historical FX, deduplicated signed webhooks and reconciliation. Compensation rates and country support remain unconfigured until verified and disclosed.
8. Notifications with consent, preferences, retries, deduplication and confirmed delivery. Administrator access is separate, least-privileged and auditable.

## Credentials
| Provider | Required initially | Conditional or later | Secure collection |
| --- | --- | --- | --- |
| External Supabase | User-owned project connection, URL, publishable/anon key and trusted-server secret/service-role access | Database connection/password for direct migrations or backups if native connection cannot provide access; SMTP for production account email; selected social Auth credentials only if needed | Project Settings → General → External Supabase → Connect; private Secrets form only for additional required values |
| OpenRouter | Inference API key and funded provider account | Management key only if administrative key-management operations are deliberately selected; none needed for normal response cost accounting | Private custom connector |
| Flutterwave V4 test | OAuth client ID and client secret | Card encryption key if direct card charging chosen; webhook hash after endpoint deployed; transfer permissions, funded balances, approved egress IPs | Separate private test connector; conditional private Secrets forms |
| Flutterwave V4 live | Separate live OAuth client ID and client secret | Live webhook hash, encryption key where required, account verification and account-specific enablement | Separate private live connector, after user authorizes setup |
| Zernio V2 | API key with intended profile/operation access | V2 webhook signing credentials after endpoint deployed; creator social authorizations; WhatsApp Business/phone/templates; SMS number/sender registration; analytics entitlement | Private custom connector, creator consent flows and private Secrets forms |
| Additional providers | None selected | Email, research, media processing or fixed-egress payout hosting only if existing providers cannot satisfy requirements | Explain need, account costs and credential shape before collection |

## Ownership, payments and capability gates
Merchant registration country: Rwanda. Launch countries, payment currencies and payout currencies are separate decisions. No availability is assumed from country registration alone.

Flutterwave V4 authenticates with OAuth client credentials, not V3 public/private keys. Direct card encryption uses the V4 encryption contract. Signed webhook verification must use the raw request bytes and V4 signature contract, followed by independent transaction verification. Payout IP whitelisting is a deployment blocker until the selected execution environment can satisfy the account's requirements. Recipient-side fee/tax deduction support remains unverified.

Zernio V2 is selected for a new integration. Do not reuse V1 webhook headers/payloads blindly. Watch-time evidence varies by network, account connection and analytics access. Missing evidence is unavailable, never measured zero or invented payable performance.

## Validation and rotation
Record not configured, configured but untested, authenticated, capability restricted, funding blocked, healthy and failed states separately. Credential acceptance does not prove an operational workflow. Test Auth/RLS/storage, actual inference/cost/fallback, sandbox card and mobile money, duplicate signed webhooks, FX expiry, refunds, payouts, publication and analytics independently. Store only safe status summaries; never log credential values or raw credential-check bodies. Rotation is through connector settings or private Secrets, never code edits.

## Design research
Insense's briefs and consolidated campaign progress are references for operational clarity, not a template. Kaliza must not expose a marketplace-first manual-negotiation experience or add paid-ad execution from those references. The business experience should foreground objectives, evidence-backed recommendations, approvals and consolidated execution. The creator experience should foreground requirements, verified earnings and revisions. The administrator experience should foreground exceptions, integration health and audit records.

## Sources consulted
- https://supabase.com/docs/guides/getting-started/api-keys
- https://supabase.com/docs/guides/database/connecting-to-postgres
- https://developer.flutterwave.com/v4/docs/authentication
- https://developer.flutterwave.com/v4/docs/environments
- https://developer.flutterwave.com/v4/docs/encryption
- https://developer.flutterwave.com/v4/docs/webhooks
- https://developer.flutterwave.com/v4/docs/mobile-money-1
- https://openrouter.ai/docs/api/api-reference/api-keys/get-current-api-key
- https://openrouter.ai/docs/cookbook/administration/usage-accounting
- https://docs.zernio.com/resources/migrations/migrating-from-v1
- https://docs.zernio.com/v2/profiles/list-profiles
- https://docs.zernio.com/llms/api-v2/webhooks.txt
- https://docs.zernio.com/v2/metrics/get-insights-metrics
- https://docs.zernio.com/platforms/whatsapp
- https://docs.zernio.com/products/sms
- https://insense.pro/platform/creative-brief
- https://insense.pro/platform/campaign-management

## Current verification status
- OpenRouter: private connector linked; real GET /api/v1/key returned HTTP 200. Application environment credential path also returned HTTP 200 without logging credential-check response contents. Inference, model fallback, actual cost settlement and usage debiting are not tested.
- Zernio: private connector linked; real GET /v2/profiles returned HTTP 200. Application environment credential path also returned HTTP 200. Creator authorizations, publications, watch-time evidence, WhatsApp and SMS are not tested.
- External Supabase: user reports native connection completed; native attachment is not inspectable from current tools. Explicit credentials were securely saved using KALIZA_SUPABASE_URL, KALIZA_SUPABASE_PUBLISHABLE_KEY, KALIZA_SUPABASE_SECRET_KEY and KALIZA_DATABASE_URL (SUPABASE_ names are reserved). Trusted-server Auth, Storage and Data API checks returned HTTP 200. Publishable Data API discovery returned HTTP 401 with an API-key problem; direct PostgreSQL SELECT 1 connection could not be established. Both remaining checks still fail after secure correction, so full access is not verified. No tables, users, policies or records were modified, and no substitute database was created.
- Flutterwave V4: live OAuth connection securely linked. Real read-only GET /customers returned HTTP 200 with provider success; the application environment credential path also returned HTTP 200. No payments, transfers or refunds initiated. Card/mobile-money, FX, webhook and payout workflows are not implemented or verified. User prioritized live setup; sandbox verification remains outstanding and must not be reported as passed.
- No product application logic has been implemented in this architecture/setup stage; no operational workflow is represented as complete.

## External database recovery
The user authorizes reusing the external configuration first and creating a replacement only in their own organization if necessary. This does not authorize Lovable Cloud activation. Latest read-only checks still return HTTP 200 for trusted-server Data API and HTTP 401 for publishable Data API. The direct PostgreSQL driver fails during connection configuration handling; this is not evidence that the database itself is unavailable. No replacement, schema change or data write was performed.

Native attachment health and linked organization configuration are not exposed by the tools available in this session. The user is asked for the status under More → Supabase. Official Lovable documentation permits organization-owned project creation when the built-in backend is disabled, the organization is linked, and the project has no backend. With Cloud available here, enabling the offered backend would not satisfy the user's ownership requirement. The documented manual alternative is Settings → General → External Supabase → Connect → Create Project, creating it in Supabase and returning to connect it. Source: https://docs.lovable.dev/integrations/supabase.

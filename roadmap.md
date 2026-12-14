# Kaliza implementation

- [x] Read the complete specification and inspect the initial application.
- [x] Research mandatory-provider authentication and document architecture and secure credential requirements.
- [x] Securely collect external Supabase credentials and verify trusted-server Auth, Storage and Data API access (HTTP 200); no records changed.
- [x] Native Supabase connection attached; read access verified; user chose to reuse the existing 55-table Kaliza schema.
- [ ] (superseded) Verify Supabase publishable access and direct PostgreSQL connection — publishable Data API remains HTTP 401; direct driver test fails during connection configuration handling, before a successful query. Trusted-server Data API remains HTTP 200. Await the native connection health shown in Lovable; organization-owned replacement authorized only if needed, but organization provisioning access is not available in this session.
- [x] Verify OpenRouter authentication and Zernio permitted profile access with real read-only provider calls.
- [ ] Validate actual OpenRouter inference/costs and Zernio creator operations — pending foundation and authorized capability tests.
- [x] Connect and authenticate Flutterwave V4 live — provider and application credential paths returned HTTP 200 on read-only customer access; no funds moved.
- [ ] Implement and verify Flutterwave live payment, FX, webhook and payout workflows — blocked on persistent financial foundation and account capabilities; sandbox verification intentionally deferred.
- [ ] Confirm launch markets, permitted payment capabilities and payout hosting/IP requirements — Rwanda merchant registration confirmed; remaining details and provider tests pending.
- [ ] Foundation: authentication/roles, RLS business isolation, persistent knowledge, workflow queue and provider adapters — blocked on Supabase.
- [ ] Intelligence: research, routing, sourced memory, consent-protected shared intelligence and actual-cost accounting — blocked on foundation/OpenRouter.
- [ ] Creator execution: onboarding, approvals, assignments, quality review and verified platform evidence — blocked on foundation/Zernio.
- [ ] Finance: V4 payments, country/FX registry, immutable ledgers, configurable verified-performance earnings and payouts — blocked on foundation/provider capability verification and disclosed compensation rates.
- [ ] Autonomous operations: durable monitoring, notifications, recovery and administrative controls — blocked on foundation and notification account setup.
- [ ] End-to-end verification, security checks, backups and launch preparation — blocked on preceding stages and live account approval.

- [ ] Map existing schema to the specification and plan additive gaps (6 tables lack access policies; leaked-password protection off).
- [x] App shell: homepage, sign-in (business/creator), overview, agent chat with real AI billing, wallet, creator hub, admin status.
- [ ] Flutterwave deposits, campaign approval flow, Zernio creator account connection.

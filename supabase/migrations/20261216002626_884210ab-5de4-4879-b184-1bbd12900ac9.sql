-- A. Legacy service-role checks -> auth.role()
DO $do$
DECLARE r record; d text;
BEGIN
  FOR r IN SELECT p.oid FROM pg_proc p WHERE p.pronamespace='public'::regnamespace AND p.prokind='f' AND position('request.jwt.claim.role' in p.prosrc) > 0 LOOP
    d := pg_get_functiondef(r.oid);
    d := regexp_replace(d, 'current_setting\(\s*''request\.jwt\.claim\.role''\s*,\s*true\s*\)', 'auth.role()', 'g');
    EXECUTE d;
  END LOOP;
END $do$;

-- B. Creator pay settings
ALTER TABLE public.platform_config
  ADD COLUMN IF NOT EXISTS creator_view_rate_minor bigint CHECK (creator_view_rate_minor IS NULL OR creator_view_rate_minor >= 0),
  ADD COLUMN IF NOT EXISTS creator_watch_hour_rate_minor bigint CHECK (creator_watch_hour_rate_minor IS NULL OR creator_watch_hour_rate_minor >= 0),
  ADD COLUMN IF NOT EXISTS creator_payout_fee_rate numeric(6,5) NOT NULL DEFAULT 0 CHECK (creator_payout_fee_rate >= 0 AND creator_payout_fee_rate < 1),
  ADD COLUMN IF NOT EXISTS creator_min_payout_minor bigint NOT NULL DEFAULT 0 CHECK (creator_min_payout_minor >= 0),
  ADD COLUMN IF NOT EXISTS creator_default_max_creators integer NOT NULL DEFAULT 5 CHECK (creator_default_max_creators > 0);

-- C. Tables
CREATE TABLE public.creator_profiles (
  user_id uuid PRIMARY KEY,
  display_name text NOT NULL,
  country text NOT NULL DEFAULT 'RW',
  bio text,
  payout_phone text,
  payout_network text,
  zernio_profile_id text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.creator_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  provider_account_id text NOT NULL UNIQUE,
  platform text NOT NULL,
  username text,
  display_name text,
  followers bigint,
  status text NOT NULL DEFAULT 'connected',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX creator_accounts_user_idx ON public.creator_accounts(user_id);

CREATE TABLE public.creator_campaigns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE RESTRICT,
  created_by uuid NOT NULL,
  title text NOT NULL,
  objective text NOT NULL,
  rationale text NOT NULL,
  brief text NOT NULL,
  requirements jsonb NOT NULL DEFAULT '[]'::jsonb,
  platforms text[] NOT NULL DEFAULT '{}',
  budget_minor bigint NOT NULL CHECK (budget_minor > 0),
  currency text NOT NULL,
  view_rate_minor bigint NOT NULL CHECK (view_rate_minor >= 0),
  watch_hour_rate_minor bigint NOT NULL CHECK (watch_hour_rate_minor >= 0),
  max_creators integer NOT NULL CHECK (max_creators > 0),
  per_creator_cap_minor bigint NOT NULL CHECK (per_creator_cap_minor > 0),
  committed_minor bigint NOT NULL DEFAULT 0,
  accrued_minor bigint NOT NULL DEFAULT 0,
  duration_days integer NOT NULL DEFAULT 14 CHECK (duration_days > 0),
  status text NOT NULL DEFAULT 'recommended' CHECK (status IN ('recommended','active','paused','completed','cancelled','rejected')),
  approved_at timestamptz,
  ends_at timestamptz,
  closed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX creator_campaigns_business_idx ON public.creator_campaigns(business_id);
CREATE INDEX creator_campaigns_status_idx ON public.creator_campaigns(status);

CREATE TABLE public.campaign_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id uuid NOT NULL REFERENCES public.creator_campaigns(id) ON DELETE RESTRICT,
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE RESTRICT,
  creator_id uuid NOT NULL,
  status text NOT NULL DEFAULT 'accepted' CHECK (status IN ('accepted','submitted','revision_requested','approved','published','withdrawn')),
  view_rate_minor bigint NOT NULL,
  watch_hour_rate_minor bigint NOT NULL,
  payout_fee_rate numeric(6,5) NOT NULL,
  cap_minor bigint NOT NULL,
  accrued_minor bigint NOT NULL DEFAULT 0,
  currency text NOT NULL,
  accepted_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (campaign_id, creator_id)
);
CREATE INDEX campaign_assignments_creator_idx ON public.campaign_assignments(creator_id);
CREATE INDEX campaign_assignments_business_idx ON public.campaign_assignments(business_id);

CREATE TABLE public.campaign_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id uuid NOT NULL REFERENCES public.campaign_assignments(id) ON DELETE RESTRICT,
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE RESTRICT,
  creator_id uuid NOT NULL,
  content_url text NOT NULL,
  caption text NOT NULL,
  script text,
  status text NOT NULL DEFAULT 'pending_review' CHECK (status IN ('pending_review','passed','needs_revision','rejected')),
  review jsonb,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX campaign_submissions_assignment_idx ON public.campaign_submissions(assignment_id);
CREATE INDEX campaign_submissions_creator_idx ON public.campaign_submissions(creator_id);
CREATE INDEX campaign_submissions_business_idx ON public.campaign_submissions(business_id);

CREATE TABLE public.campaign_publications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id uuid NOT NULL UNIQUE REFERENCES public.campaign_assignments(id) ON DELETE RESTRICT,
  campaign_id uuid NOT NULL REFERENCES public.creator_campaigns(id) ON DELETE RESTRICT,
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE RESTRICT,
  creator_id uuid NOT NULL,
  creator_account_id uuid NOT NULL REFERENCES public.creator_accounts(id) ON DELETE RESTRICT,
  platform text NOT NULL,
  post_url text NOT NULL,
  platform_post_id text,
  status text NOT NULL DEFAULT 'pending_verification' CHECK (status IN ('pending_verification','verified','not_found')),
  verified_at timestamptz,
  last_synced_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX campaign_publications_campaign_idx ON public.campaign_publications(campaign_id);
CREATE INDEX campaign_publications_creator_idx ON public.campaign_publications(creator_id);
CREATE INDEX campaign_publications_business_idx ON public.campaign_publications(business_id);
CREATE INDEX campaign_publications_account_idx ON public.campaign_publications(creator_account_id);

CREATE TABLE public.performance_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  publication_id uuid NOT NULL REFERENCES public.campaign_publications(id) ON DELETE RESTRICT,
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE RESTRICT,
  creator_id uuid NOT NULL,
  views bigint,
  watch_ms bigint,
  source text NOT NULL,
  raw jsonb NOT NULL DEFAULT '{}'::jsonb,
  captured_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX performance_snapshots_publication_idx ON public.performance_snapshots(publication_id, captured_at DESC);
CREATE INDEX performance_snapshots_business_idx ON public.performance_snapshots(business_id);
CREATE INDEX performance_snapshots_creator_idx ON public.performance_snapshots(creator_id);

CREATE TABLE public.creator_earnings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  snapshot_id uuid NOT NULL UNIQUE REFERENCES public.performance_snapshots(id) ON DELETE RESTRICT,
  assignment_id uuid NOT NULL REFERENCES public.campaign_assignments(id) ON DELETE RESTRICT,
  campaign_id uuid NOT NULL REFERENCES public.creator_campaigns(id) ON DELETE RESTRICT,
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE RESTRICT,
  creator_id uuid NOT NULL,
  verified_views bigint NOT NULL,
  verified_watch_ms bigint,
  gross_minor bigint NOT NULL CHECK (gross_minor > 0),
  currency text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX creator_earnings_creator_idx ON public.creator_earnings(creator_id);
CREATE INDEX creator_earnings_assignment_idx ON public.creator_earnings(assignment_id);
CREATE INDEX creator_earnings_campaign_idx ON public.creator_earnings(campaign_id);
CREATE INDEX creator_earnings_business_idx ON public.creator_earnings(business_id);
CREATE TRIGGER creator_earnings_immutable BEFORE UPDATE OR DELETE ON public.creator_earnings FOR EACH ROW EXECUTE FUNCTION public.ledger_immutable();

CREATE TABLE public.creator_payouts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id uuid NOT NULL,
  request_id uuid NOT NULL UNIQUE,
  gross_minor bigint NOT NULL CHECK (gross_minor > 0),
  fee_minor bigint NOT NULL CHECK (fee_minor >= 0),
  net_minor bigint NOT NULL CHECK (net_minor > 0),
  currency text NOT NULL,
  payout_phone text NOT NULL,
  payout_network text NOT NULL,
  status text NOT NULL DEFAULT 'requested' CHECK (status IN ('requested','paid','rejected')),
  payout_reference text,
  admin_note text,
  processed_by uuid,
  requested_at timestamptz NOT NULL DEFAULT now(),
  processed_at timestamptz
);
CREATE INDEX creator_payouts_creator_idx ON public.creator_payouts(creator_id);

-- Grants: reads for signed-in users (limited by policies), all writes through the server
GRANT SELECT ON public.creator_profiles, public.creator_accounts, public.creator_campaigns, public.campaign_assignments, public.campaign_submissions, public.campaign_publications, public.performance_snapshots, public.creator_earnings, public.creator_payouts TO authenticated;
GRANT ALL ON public.creator_profiles, public.creator_accounts, public.creator_campaigns, public.campaign_assignments, public.campaign_submissions, public.campaign_publications, public.performance_snapshots, public.creator_earnings, public.creator_payouts TO service_role;

ALTER TABLE public.creator_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.creator_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.creator_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaign_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaign_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaign_publications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.performance_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.creator_earnings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.creator_payouts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "creator or admin reads profile" ON public.creator_profiles FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR public.has_role((SELECT auth.uid()), 'admin'));
CREATE POLICY "creator or admin reads accounts" ON public.creator_accounts FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR public.has_role((SELECT auth.uid()), 'admin'));
CREATE POLICY "creator or admin reads payouts" ON public.creator_payouts FOR SELECT TO authenticated
  USING (creator_id = (SELECT auth.uid()) OR public.has_role((SELECT auth.uid()), 'admin'));

CREATE POLICY "owner, creators and admin read campaigns" ON public.creator_campaigns FOR SELECT TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.businesses b WHERE b.id = business_id AND b.owner_id = (SELECT auth.uid()))
    OR public.has_role((SELECT auth.uid()), 'admin')
    OR (status = 'active' AND public.has_role((SELECT auth.uid()), 'creator'))
    OR EXISTS (SELECT 1 FROM public.campaign_assignments a WHERE a.campaign_id = id AND a.creator_id = (SELECT auth.uid()))
  );

CREATE POLICY "participants read assignments" ON public.campaign_assignments FOR SELECT TO authenticated
  USING (creator_id = (SELECT auth.uid()) OR public.has_role((SELECT auth.uid()), 'admin')
    OR EXISTS (SELECT 1 FROM public.businesses b WHERE b.id = business_id AND b.owner_id = (SELECT auth.uid())));
CREATE POLICY "participants read submissions" ON public.campaign_submissions FOR SELECT TO authenticated
  USING (creator_id = (SELECT auth.uid()) OR public.has_role((SELECT auth.uid()), 'admin')
    OR EXISTS (SELECT 1 FROM public.businesses b WHERE b.id = business_id AND b.owner_id = (SELECT auth.uid())));
CREATE POLICY "participants read publications" ON public.campaign_publications FOR SELECT TO authenticated
  USING (creator_id = (SELECT auth.uid()) OR public.has_role((SELECT auth.uid()), 'admin')
    OR EXISTS (SELECT 1 FROM public.businesses b WHERE b.id = business_id AND b.owner_id = (SELECT auth.uid())));
CREATE POLICY "participants read snapshots" ON public.performance_snapshots FOR SELECT TO authenticated
  USING (creator_id = (SELECT auth.uid()) OR public.has_role((SELECT auth.uid()), 'admin')
    OR EXISTS (SELECT 1 FROM public.businesses b WHERE b.id = business_id AND b.owner_id = (SELECT auth.uid())));
CREATE POLICY "participants read earnings" ON public.creator_earnings FOR SELECT TO authenticated
  USING (creator_id = (SELECT auth.uid()) OR public.has_role((SELECT auth.uid()), 'admin')
    OR EXISTS (SELECT 1 FROM public.businesses b WHERE b.id = business_id AND b.owner_id = (SELECT auth.uid())));

-- D. Money functions (trusted server only)
CREATE OR REPLACE FUNCTION public.kaliza_approve_creator_campaign(p_campaign_id uuid, p_user_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
DECLARE c public.creator_campaigns%rowtype; remaining bigint;
BEGIN
  IF coalesce(auth.role(), '') <> 'service_role' THEN RAISE EXCEPTION 'service role required'; END IF;
  SELECT * INTO c FROM public.creator_campaigns WHERE id = p_campaign_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'campaign not found'; END IF;
  PERFORM 1 FROM public.businesses WHERE id = c.business_id AND owner_id = p_user_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'business access denied'; END IF;
  IF c.status = 'active' THEN RETURN jsonb_build_object('ok', true, 'already_processed', true); END IF;
  IF c.status <> 'recommended' THEN RAISE EXCEPTION 'campaign cannot be approved'; END IF;
  SELECT
    (coalesce(sum(amount_minor) FILTER (WHERE entry_type IN ('net_allocation','adjustment')),0)
     - coalesce(sum(amount_minor) FILTER (WHERE entry_type = 'reservation'),0)
     + coalesce(sum(amount_minor) FILTER (WHERE entry_type = 'reservation_release'),0)
     - coalesce(sum(amount_minor) FILTER (WHERE entry_type IN ('ad_spend','withdrawal_freeze','withdrawal_paid')),0))::bigint
    INTO remaining FROM public.ledger_entries WHERE business_id = c.business_id;
  IF remaining < c.budget_minor THEN RAISE EXCEPTION 'insufficient funds'; END IF;
  INSERT INTO public.ledger_entries(business_id, entry_type, amount_minor, currency, idempotency_key, note)
    VALUES (c.business_id, 'reservation', c.budget_minor, c.currency, 'cc-reserve:' || c.id::text, 'Creator campaign budget set aside: ' || c.title);
  UPDATE public.creator_campaigns SET status = 'active', approved_at = now(), ends_at = now() + make_interval(days => c.duration_days), updated_at = now() WHERE id = c.id;
  RETURN jsonb_build_object('ok', true, 'reserved_minor', c.budget_minor);
END $fn$;

CREATE OR REPLACE FUNCTION public.kaliza_accept_creator_assignment(p_campaign_id uuid, p_creator_id uuid)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
DECLARE c public.creator_campaigns%rowtype; cfg public.platform_config%rowtype; new_id uuid;
BEGIN
  IF coalesce(auth.role(), '') <> 'service_role' THEN RAISE EXCEPTION 'service role required'; END IF;
  SELECT * INTO c FROM public.creator_campaigns WHERE id = p_campaign_id FOR UPDATE;
  IF NOT FOUND OR c.status <> 'active' THEN RAISE EXCEPTION 'campaign not open'; END IF;
  SELECT id INTO new_id FROM public.campaign_assignments WHERE campaign_id = c.id AND creator_id = p_creator_id;
  IF new_id IS NOT NULL THEN RETURN new_id; END IF;
  IF c.committed_minor + c.per_creator_cap_minor > c.budget_minor THEN RAISE EXCEPTION 'campaign full'; END IF;
  SELECT * INTO cfg FROM public.platform_config WHERE id = true;
  INSERT INTO public.campaign_assignments(campaign_id, business_id, creator_id, view_rate_minor, watch_hour_rate_minor, payout_fee_rate, cap_minor, currency)
    VALUES (c.id, c.business_id, p_creator_id, c.view_rate_minor, c.watch_hour_rate_minor, cfg.creator_payout_fee_rate, c.per_creator_cap_minor, c.currency)
    RETURNING id INTO new_id;
  UPDATE public.creator_campaigns SET committed_minor = committed_minor + c.per_creator_cap_minor, updated_at = now() WHERE id = c.id;
  RETURN new_id;
END $fn$;

CREATE OR REPLACE FUNCTION public.kaliza_record_performance(p_publication_id uuid, p_views bigint, p_watch_ms bigint, p_source text, p_raw jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
DECLARE pub public.campaign_publications%rowtype; a public.campaign_assignments%rowtype; c public.creator_campaigns%rowtype;
  snap_id uuid; best_views bigint; best_watch bigint; total bigint; delta bigint := 0;
BEGIN
  IF coalesce(auth.role(), '') <> 'service_role' THEN RAISE EXCEPTION 'service role required'; END IF;
  SELECT * INTO pub FROM public.campaign_publications WHERE id = p_publication_id;
  IF NOT FOUND OR pub.status <> 'verified' THEN RAISE EXCEPTION 'publication not verified'; END IF;
  SELECT * INTO c FROM public.creator_campaigns WHERE id = pub.campaign_id FOR UPDATE;
  SELECT * INTO a FROM public.campaign_assignments WHERE id = pub.assignment_id FOR UPDATE;
  INSERT INTO public.performance_snapshots(publication_id, business_id, creator_id, views, watch_ms, source, raw)
    VALUES (pub.id, pub.business_id, pub.creator_id, p_views, p_watch_ms, p_source, coalesce(p_raw, '{}'::jsonb)) RETURNING id INTO snap_id;
  UPDATE public.campaign_publications SET last_synced_at = now() WHERE id = pub.id;
  SELECT max(views), max(watch_ms) INTO best_views, best_watch FROM public.performance_snapshots WHERE publication_id = pub.id;
  IF c.status IN ('active','paused') AND best_views IS NOT NULL THEN
    total := floor(best_views::numeric * a.view_rate_minor / 1000 + coalesce(best_watch, 0)::numeric * a.watch_hour_rate_minor / 3600000);
    total := least(total, a.cap_minor);
    delta := total - a.accrued_minor;
    IF delta > 0 THEN
      INSERT INTO public.creator_earnings(snapshot_id, assignment_id, campaign_id, business_id, creator_id, verified_views, verified_watch_ms, gross_minor, currency)
        VALUES (snap_id, a.id, c.id, c.business_id, a.creator_id, best_views, best_watch, delta, a.currency);
      UPDATE public.campaign_assignments SET accrued_minor = accrued_minor + delta, updated_at = now() WHERE id = a.id;
      UPDATE public.creator_campaigns SET accrued_minor = accrued_minor + delta, updated_at = now() WHERE id = c.id;
      INSERT INTO public.ledger_entries(business_id, entry_type, amount_minor, currency, idempotency_key, note) VALUES
        (c.business_id, 'reservation_release', delta, a.currency, 'cc-release:' || snap_id::text, 'Creator earnings moved out of set-aside budget'),
        (c.business_id, 'ad_spend', delta, a.currency, 'cc-spend:' || snap_id::text, 'Creator compensation from verified performance');
    ELSE
      delta := 0;
    END IF;
  END IF;
  RETURN jsonb_build_object('snapshot_id', snap_id, 'earned_minor', delta, 'views', best_views, 'watch_ms', best_watch);
END $fn$;

CREATE OR REPLACE FUNCTION public.kaliza_close_creator_campaign(p_campaign_id uuid, p_status text)
RETURNS bigint LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
DECLARE c public.creator_campaigns%rowtype; release bigint := 0;
BEGIN
  IF coalesce(auth.role(), '') <> 'service_role' THEN RAISE EXCEPTION 'service role required'; END IF;
  IF p_status NOT IN ('completed','cancelled','rejected') THEN RAISE EXCEPTION 'invalid status'; END IF;
  SELECT * INTO c FROM public.creator_campaigns WHERE id = p_campaign_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'campaign not found'; END IF;
  IF c.status IN ('completed','cancelled','rejected') THEN RETURN 0; END IF;
  IF c.status IN ('active','paused') THEN
    release := c.budget_minor - c.accrued_minor;
    IF release > 0 THEN
      INSERT INTO public.ledger_entries(business_id, entry_type, amount_minor, currency, idempotency_key, note)
        VALUES (c.business_id, 'reservation_release', release, c.currency, 'cc-close:' || c.id::text, 'Unused creator campaign budget returned: ' || c.title);
    END IF;
  END IF;
  UPDATE public.creator_campaigns SET status = p_status, closed_at = now(), updated_at = now() WHERE id = c.id;
  RETURN release;
END $fn$;

CREATE OR REPLACE FUNCTION public.kaliza_request_creator_payout(p_creator_id uuid, p_request_id uuid)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
DECLARE cfg public.platform_config%rowtype; prof public.creator_profiles%rowtype; earned bigint; taken bigint; avail bigint; fee bigint; new_id uuid;
BEGIN
  IF coalesce(auth.role(), '') <> 'service_role' THEN RAISE EXCEPTION 'service role required'; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended(p_creator_id::text, 42));
  SELECT id INTO new_id FROM public.creator_payouts WHERE request_id = p_request_id;
  IF new_id IS NOT NULL THEN RETURN new_id; END IF;
  SELECT * INTO prof FROM public.creator_profiles WHERE user_id = p_creator_id;
  IF NOT FOUND OR prof.payout_phone IS NULL OR prof.payout_network IS NULL THEN RAISE EXCEPTION 'payout details missing'; END IF;
  SELECT * INTO cfg FROM public.platform_config WHERE id = true;
  SELECT coalesce(sum(gross_minor),0) INTO earned FROM public.creator_earnings WHERE creator_id = p_creator_id;
  SELECT coalesce(sum(gross_minor),0) INTO taken FROM public.creator_payouts WHERE creator_id = p_creator_id AND status IN ('requested','paid');
  avail := earned - taken;
  IF avail <= 0 OR avail < cfg.creator_min_payout_minor THEN RAISE EXCEPTION 'below minimum payout'; END IF;
  fee := round(avail * cfg.creator_payout_fee_rate);
  INSERT INTO public.creator_payouts(creator_id, request_id, gross_minor, fee_minor, net_minor, currency, payout_phone, payout_network)
    VALUES (p_creator_id, p_request_id, avail, fee, avail - fee, cfg.currency, prof.payout_phone, prof.payout_network) RETURNING id INTO new_id;
  RETURN new_id;
END $fn$;

REVOKE ALL ON FUNCTION public.kaliza_approve_creator_campaign(uuid, uuid), public.kaliza_accept_creator_assignment(uuid, uuid), public.kaliza_record_performance(uuid, bigint, bigint, text, jsonb), public.kaliza_close_creator_campaign(uuid, text), public.kaliza_request_creator_payout(uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.kaliza_approve_creator_campaign(uuid, uuid), public.kaliza_accept_creator_assignment(uuid, uuid), public.kaliza_record_performance(uuid, bigint, bigint, text, jsonb), public.kaliza_close_creator_campaign(uuid, text), public.kaliza_request_creator_payout(uuid, uuid) TO service_role;
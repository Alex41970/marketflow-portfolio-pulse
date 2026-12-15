-- =====================================================================
-- Private bank upgrade. For a database that already runs the client portal.
-- Paste everything into the SQL Editor and click Run once. Safe to run again.
-- =====================================================================

-- Private file store for verification documents
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('kyc-documents', 'kyc-documents', false, 10485760, ARRAY['image/jpeg','image/png','image/webp','application/pdf'])
ON CONFLICT (id) DO NOTHING;

-- 1. Client profile details -------------------------------------------
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS base_currency text NOT NULL DEFAULT 'EUR',
  ADD COLUMN IF NOT EXISTS iban text,
  ADD COLUMN IF NOT EXISTS country text,
  ADD COLUMN IF NOT EXISTS tax_residence text,
  ADD COLUMN IF NOT EXISTS product text NOT NULL DEFAULT 'current',
  ADD COLUMN IF NOT EXISTS tier text NOT NULL DEFAULT 'silver';
ALTER TABLE public.profiles ALTER COLUMN base_currency SET DEFAULT 'USD';
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_base_currency_check;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_base_currency_check CHECK (base_currency IN ('USD','EUR','PAB'));
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_product_check;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_product_check CHECK (product IN ('current','numbered'));
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_tier_check;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_tier_check CHECK (tier IN ('silver','gold','platinum','private'));
CREATE UNIQUE INDEX IF NOT EXISTS profiles_iban_key ON public.profiles (iban);

CREATE OR REPLACE FUNCTION public.gen_iban()
RETURNS text LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public AS $$
DECLARE v text;
BEGIN
  LOOP
    v := 'PA' || lpad((floor(random() * 90) + 10)::int::text, 2, '0')
      || '-' || lpad(floor(random() * 10000)::int::text, 4, '0')
      || '-' || lpad(floor(random() * 10000)::int::text, 4, '0')
      || '-' || lpad(floor(random() * 10000)::int::text, 4, '0');
    EXIT WHEN NOT EXISTS (SELECT 1 FROM public.profiles WHERE iban = v);
  END LOOP;
  RETURN v;
END;
$$;
REVOKE ALL ON FUNCTION public.gen_iban() FROM public, anon, authenticated;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE m jsonb := coalesce(NEW.raw_user_meta_data, '{}'::jsonb);
BEGIN
  INSERT INTO public.profiles (id, username, email, virtual_balance, bonus, first_name, last_name, account_type, phone, terms_accepted_at,
                               base_currency, iban, country, tax_residence, product)
  VALUES (
    NEW.id,
    coalesce(nullif(trim(m->>'username'), ''), 'client_' || replace(NEW.id::text, '-', '')),
    NEW.email, 0, 0,
    nullif(left(trim(m->>'first_name'), 100), ''),
    nullif(left(trim(m->>'last_name'), 100), ''),
    CASE WHEN m->>'account_type' = 'business' THEN 'business' ELSE 'personal' END,
    nullif(left(trim(m->>'phone'), 20), ''),
    CASE WHEN m->>'terms_accepted' = 'true' THEN now() ELSE NULL END,
    CASE WHEN upper(m->>'base_currency') IN ('USD','EUR','PAB') THEN upper(m->>'base_currency') ELSE 'USD' END,
    public.gen_iban(),
    nullif(left(trim(m->>'country'), 80), ''),
    nullif(left(trim(m->>'tax_residence'), 80), ''),
    CASE WHEN m->>'product' = 'numbered' THEN 'numbered' ELSE 'current' END
  );
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'user');
  RETURN NEW;
END;
$$;

-- Balance not already promised to pending outgoing transfers
CREATE OR REPLACE FUNCTION public.available_balance(_uid uuid)
RETURNS numeric LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT p.virtual_balance - coalesce((SELECT sum(f.amount) FROM public.funding_requests f
    WHERE f.user_id = _uid AND f.kind = 'withdrawal' AND f.status = 'pending'), 0)
  FROM public.profiles p WHERE p.id = _uid;
$$;
REVOKE ALL ON FUNCTION public.available_balance(uuid) FROM public, anon, authenticated;

CREATE OR REPLACE FUNCTION public.admin_set_tier(_target uuid, _tier text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Forbidden'; END IF;
  IF _tier NOT IN ('silver','gold','platinum','private') THEN RAISE EXCEPTION 'Invalid tier'; END IF;
  UPDATE public.profiles SET tier = _tier WHERE id = _target;
  IF NOT FOUND THEN RAISE EXCEPTION 'Client not found'; END IF;
  INSERT INTO public.admin_audit_log (admin_id, target_user_id, action, reason) VALUES (auth.uid(), _target, 'tier', 'Tier set to ' || _tier);
END;
$$;
REVOKE ALL ON FUNCTION public.admin_set_tier(uuid, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_tier(uuid, text) TO authenticated;

-- 2. Virtual cards ----------------------------------------------------
CREATE TABLE IF NOT EXISTS public.cards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  label text NOT NULL DEFAULT 'Virtual card',
  pan text NOT NULL UNIQUE,
  cvv text NOT NULL,
  exp_month int NOT NULL,
  exp_year int NOT NULL,
  balance numeric(14,2) NOT NULL DEFAULT 0 CHECK (balance >= 0),
  frozen boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS cards_user_id_idx ON public.cards (user_id);
GRANT SELECT ON public.cards TO authenticated;
GRANT ALL ON public.cards TO service_role;
ALTER TABLE public.cards ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "own cards or admin" ON public.cards;
CREATE POLICY "own cards or admin" ON public.cards FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.create_card(_label text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE uid uuid := auth.uid(); n int; v text; cid uuid;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Not signed in'; END IF;
  PERFORM 1 FROM public.profiles WHERE id = uid FOR UPDATE;
  SELECT count(*) INTO n FROM public.cards WHERE user_id = uid;
  IF n >= 3 THEN RAISE EXCEPTION 'You can hold up to 3 virtual cards'; END IF;
  LOOP
    v := '9' || lpad(floor(random() * 1e15)::bigint::text, 15, '0');
    EXIT WHEN NOT EXISTS (SELECT 1 FROM public.cards WHERE pan = v);
  END LOOP;
  INSERT INTO public.cards (user_id, label, pan, cvv, exp_month, exp_year)
  VALUES (uid, coalesce(nullif(left(trim(_label), 40), ''), 'Virtual card'), v,
          lpad(floor(random() * 1000)::int::text, 3, '0'),
          extract(month FROM now())::int, extract(year FROM now())::int + 3)
  RETURNING id INTO cid;
  RETURN cid;
END;
$$;

CREATE OR REPLACE FUNCTION public.card_transfer(_card uuid, _amount numeric, _load boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE uid uuid := auth.uid(); c public.cards%ROWTYPE; amt numeric := round(_amount, 2);
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Not signed in'; END IF;
  IF amt IS NULL OR amt <= 0 THEN RAISE EXCEPTION 'Amount must be positive'; END IF;
  PERFORM 1 FROM public.profiles WHERE id = uid FOR UPDATE;
  SELECT * INTO c FROM public.cards WHERE id = _card AND user_id = uid FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Card not found'; END IF;
  IF c.frozen THEN RAISE EXCEPTION 'This card is frozen'; END IF;
  IF _load THEN
    IF amt > public.available_balance(uid) THEN RAISE EXCEPTION 'Amount exceeds available balance'; END IF;
    UPDATE public.profiles SET virtual_balance = virtual_balance - amt WHERE id = uid;
    UPDATE public.cards SET balance = balance + amt WHERE id = _card;
    INSERT INTO public.transactions (user_id, kind, amount, note) VALUES (uid, 'card_load', -amt, 'To card ending ' || right(c.pan, 4));
  ELSE
    IF amt > c.balance THEN RAISE EXCEPTION 'Amount exceeds card balance'; END IF;
    UPDATE public.cards SET balance = balance - amt WHERE id = _card;
    UPDATE public.profiles SET virtual_balance = virtual_balance + amt WHERE id = uid;
    INSERT INTO public.transactions (user_id, kind, amount, note) VALUES (uid, 'card_unload', amt, 'From card ending ' || right(c.pan, 4));
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.set_card_frozen(_card uuid, _frozen boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Not signed in'; END IF;
  UPDATE public.cards SET frozen = coalesce(_frozen, false) WHERE id = _card AND user_id = auth.uid();
  IF NOT FOUND THEN RAISE EXCEPTION 'Card not found'; END IF;
END;
$$;
REVOKE ALL ON FUNCTION public.create_card(text) FROM public, anon;
REVOKE ALL ON FUNCTION public.card_transfer(uuid, numeric, boolean) FROM public, anon;
REVOKE ALL ON FUNCTION public.set_card_frozen(uuid, boolean) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.create_card(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.card_transfer(uuid, numeric, boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.set_card_frozen(uuid, boolean) TO authenticated;

-- 3. Term deposits ----------------------------------------------------
CREATE TABLE IF NOT EXISTS public.deposit_rates (
  tenor_months int PRIMARY KEY CHECK (tenor_months BETWEEN 1 AND 120),
  rate numeric(5,2) NOT NULL CHECK (rate >= 0 AND rate <= 50),
  active boolean NOT NULL DEFAULT true
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.deposit_rates TO authenticated;
GRANT ALL ON public.deposit_rates TO service_role;
ALTER TABLE public.deposit_rates ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "read deposit rates" ON public.deposit_rates;
CREATE POLICY "read deposit rates" ON public.deposit_rates FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "admin insert deposit rates" ON public.deposit_rates;
CREATE POLICY "admin insert deposit rates" ON public.deposit_rates FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
DROP POLICY IF EXISTS "admin update deposit rates" ON public.deposit_rates;
CREATE POLICY "admin update deposit rates" ON public.deposit_rates FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
DROP POLICY IF EXISTS "admin delete deposit rates" ON public.deposit_rates;
CREATE POLICY "admin delete deposit rates" ON public.deposit_rates FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
INSERT INTO public.deposit_rates (tenor_months, rate) VALUES (3, 2.50), (6, 3.10), (12, 3.75), (24, 4.20)
ON CONFLICT (tenor_months) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.term_deposits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  principal numeric(14,2) NOT NULL CHECK (principal > 0),
  rate numeric(5,2) NOT NULL,
  tenor_months int NOT NULL,
  opened_at timestamptz NOT NULL DEFAULT now(),
  matures_at timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','redeemed','closed_early')),
  payout numeric(14,2),
  closed_at timestamptz
);
CREATE INDEX IF NOT EXISTS term_deposits_user_id_idx ON public.term_deposits (user_id);
GRANT SELECT ON public.term_deposits TO authenticated;
GRANT ALL ON public.term_deposits TO service_role;
ALTER TABLE public.term_deposits ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "own deposits or admin" ON public.term_deposits;
CREATE POLICY "own deposits or admin" ON public.term_deposits FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.open_term_deposit(_amount numeric, _tenor int)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE uid uuid := auth.uid(); amt numeric := round(_amount, 2); r numeric; did uuid;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Not signed in'; END IF;
  IF amt IS NULL OR amt <= 0 THEN RAISE EXCEPTION 'Amount must be positive'; END IF;
  SELECT rate INTO r FROM public.deposit_rates WHERE tenor_months = _tenor AND active;
  IF NOT FOUND THEN RAISE EXCEPTION 'This term is not available'; END IF;
  PERFORM 1 FROM public.profiles WHERE id = uid FOR UPDATE;
  IF amt > public.available_balance(uid) THEN RAISE EXCEPTION 'Amount exceeds available balance'; END IF;
  UPDATE public.profiles SET virtual_balance = virtual_balance - amt WHERE id = uid;
  INSERT INTO public.term_deposits (user_id, principal, rate, tenor_months, matures_at)
  VALUES (uid, amt, r, _tenor, now() + make_interval(months => _tenor)) RETURNING id INTO did;
  INSERT INTO public.transactions (user_id, kind, amount, note) VALUES (uid, 'deposit_open', -amt, _tenor || '-month term deposit at ' || r || '%');
  RETURN did;
END;
$$;

-- At or after maturity: principal plus simple interest. Before maturity: principal only.
CREATE OR REPLACE FUNCTION public.redeem_term_deposit(_id uuid)
RETURNS numeric LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE uid uuid := auth.uid(); d public.term_deposits%ROWTYPE; pay numeric; matured boolean;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Not signed in'; END IF;
  SELECT * INTO d FROM public.term_deposits WHERE id = _id AND user_id = uid FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Deposit not found'; END IF;
  IF d.status <> 'active' THEN RAISE EXCEPTION 'This deposit is already closed'; END IF;
  matured := now() >= d.matures_at;
  pay := CASE WHEN matured THEN round(d.principal + d.principal * d.rate / 100 * d.tenor_months / 12, 2) ELSE d.principal END;
  UPDATE public.profiles SET virtual_balance = virtual_balance + pay WHERE id = uid;
  UPDATE public.term_deposits SET status = CASE WHEN matured THEN 'redeemed' ELSE 'closed_early' END, payout = pay, closed_at = now() WHERE id = _id;
  INSERT INTO public.transactions (user_id, kind, amount, note)
  VALUES (uid, 'deposit_redeem', pay, CASE WHEN matured THEN 'Term deposit matured, principal and interest' ELSE 'Term deposit closed early, principal only' END);
  RETURN pay;
END;
$$;
REVOKE ALL ON FUNCTION public.open_term_deposit(numeric, int) FROM public, anon;
REVOKE ALL ON FUNCTION public.redeem_term_deposit(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.open_term_deposit(numeric, int) TO authenticated;
GRANT EXECUTE ON FUNCTION public.redeem_term_deposit(uuid) TO authenticated;

-- 4. Beneficiaries ----------------------------------------------------
CREATE TABLE IF NOT EXISTS public.beneficiaries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 120),
  iban text NOT NULL CHECK (char_length(iban) BETWEEN 5 AND 42),
  bank text CHECK (char_length(bank) <= 120),
  swift text CHECK (char_length(swift) <= 11),
  country text CHECK (char_length(country) <= 80),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS beneficiaries_user_id_idx ON public.beneficiaries (user_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.beneficiaries TO authenticated;
GRANT ALL ON public.beneficiaries TO service_role;
ALTER TABLE public.beneficiaries ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "read own beneficiaries" ON public.beneficiaries;
CREATE POLICY "read own beneficiaries" ON public.beneficiaries FOR SELECT TO authenticated USING (user_id = auth.uid());
DROP POLICY IF EXISTS "add own beneficiaries" ON public.beneficiaries;
CREATE POLICY "add own beneficiaries" ON public.beneficiaries FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
DROP POLICY IF EXISTS "edit own beneficiaries" ON public.beneficiaries;
CREATE POLICY "edit own beneficiaries" ON public.beneficiaries FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
DROP POLICY IF EXISTS "remove own beneficiaries" ON public.beneficiaries;
CREATE POLICY "remove own beneficiaries" ON public.beneficiaries FOR DELETE TO authenticated USING (user_id = auth.uid());

-- 5. Verification documents -------------------------------------------
CREATE TABLE IF NOT EXISTS public.kyc_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  doc_type text NOT NULL CHECK (doc_type IN ('passport','utility_bill','proof_of_residence')),
  path text NOT NULL,
  status text NOT NULL DEFAULT 'under_review' CHECK (status IN ('under_review','approved','rejected')),
  note text,
  reviewed_by uuid,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, doc_type)
);
GRANT SELECT ON public.kyc_documents TO authenticated;
GRANT ALL ON public.kyc_documents TO service_role;
ALTER TABLE public.kyc_documents ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "own documents or admin" ON public.kyc_documents;
CREATE POLICY "own documents or admin" ON public.kyc_documents FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.submit_kyc_document(_doc_type text, _path text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE uid uuid := auth.uid();
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Not signed in'; END IF;
  IF _doc_type NOT IN ('passport','utility_bill','proof_of_residence') THEN RAISE EXCEPTION 'Invalid document type'; END IF;
  IF _path IS NULL OR position(uid::text || '/' IN _path) <> 1 OR char_length(_path) > 300 THEN RAISE EXCEPTION 'Invalid file'; END IF;
  IF EXISTS (SELECT 1 FROM public.kyc_documents WHERE user_id = uid AND doc_type = _doc_type AND status = 'approved') THEN
    RAISE EXCEPTION 'This document is already approved';
  END IF;
  INSERT INTO public.kyc_documents (user_id, doc_type, path) VALUES (uid, _doc_type, _path)
  ON CONFLICT (user_id, doc_type) DO UPDATE
    SET path = excluded.path, status = 'under_review', note = NULL, reviewed_by = NULL, reviewed_at = NULL, created_at = now();
END;
$$;

CREATE OR REPLACE FUNCTION public.review_kyc_document(_id uuid, _approve boolean, _note text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE d public.kyc_documents%ROWTYPE;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Forbidden'; END IF;
  SELECT * INTO d FROM public.kyc_documents WHERE id = _id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Document not found'; END IF;
  UPDATE public.kyc_documents SET status = CASE WHEN _approve THEN 'approved' ELSE 'rejected' END,
    note = nullif(left(trim(_note), 300), ''), reviewed_by = auth.uid(), reviewed_at = now() WHERE id = _id;
  INSERT INTO public.admin_audit_log (admin_id, target_user_id, action, reason)
  VALUES (auth.uid(), d.user_id, CASE WHEN _approve THEN 'kyc_approved' ELSE 'kyc_rejected' END,
          replace(d.doc_type, '_', ' ') || coalesce(': ' || nullif(left(trim(_note), 300), ''), ''));
END;
$$;
REVOKE ALL ON FUNCTION public.submit_kyc_document(text, text) FROM public, anon;
REVOKE ALL ON FUNCTION public.review_kyc_document(uuid, boolean, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.submit_kyc_document(text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.review_kyc_document(uuid, boolean, text) TO authenticated;

-- Private file store for the documents: clients use their own folder, admins can read all.
DROP POLICY IF EXISTS "kyc upload own folder" ON storage.objects;
CREATE POLICY "kyc upload own folder" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'kyc-documents' AND (storage.foldername(name))[1] = auth.uid()::text);
DROP POLICY IF EXISTS "kyc read own or admin" ON storage.objects;
CREATE POLICY "kyc read own or admin" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'kyc-documents' AND ((storage.foldername(name))[1] = auth.uid()::text OR public.has_role(auth.uid(), 'admin')));

-- 6. Contact form enquiries -------------------------------------------
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 120),
  email text NOT NULL CHECK (char_length(email) BETWEEN 3 AND 255),
  topic text CHECK (char_length(topic) <= 120),
  message text NOT NULL CHECK (char_length(message) BETWEEN 1 AND 2000),
  handled boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.contact_messages TO anon, authenticated;
GRANT SELECT, UPDATE ON public.contact_messages TO authenticated;
GRANT ALL ON public.contact_messages TO service_role;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anyone can send an enquiry" ON public.contact_messages;
CREATE POLICY "anyone can send an enquiry" ON public.contact_messages FOR INSERT TO anon, authenticated WITH CHECK (handled = false);
DROP POLICY IF EXISTS "admins read enquiries" ON public.contact_messages;
CREATE POLICY "admins read enquiries" ON public.contact_messages FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
DROP POLICY IF EXISTS "admins update enquiries" ON public.contact_messages;
CREATE POLICY "admins update enquiries" ON public.contact_messages FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 7. Existing data -----------------------------------------------------
DO $$ DECLARE r record; BEGIN
  FOR r IN SELECT id FROM public.profiles WHERE iban IS NULL LOOP
    UPDATE public.profiles SET iban = public.gen_iban() WHERE id = r.id;
  END LOOP;
END $$;

UPDATE public.site_settings SET brand_name = 'Panama Holdings Ventura', brand_suffix = 'Istmo Private Bank', brand_mark = 'PHV',
  tagline = 'Swiss discretion. Panamanian agility.',
  footer_text = 'Panama Holdings Ventura (Istmo Private Bank), Panama City, Republic of Panama. Accounts, cards and deposits are opened subject to approval and client due-diligence requirements.',
  copyright = '', updated_at = now() WHERE id = 1;

-- =====================================================================
-- Full Database Setup Script
-- Paste everything into the SQL Editor of a NEW, EMPTY project and click Run once.
-- =====================================================================

-- 1. Roles and Users
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username text NOT NULL UNIQUE,
  email text NOT NULL,
  first_name text,
  last_name text,
  account_type text NOT NULL DEFAULT 'personal',
  phone text,
  terms_accepted_at timestamptz,
  virtual_balance numeric(14,2) NOT NULL DEFAULT 0 CHECK (virtual_balance >= 0),
  bonus numeric(14,2) NOT NULL DEFAULT 0 CHECK (bonus >= 0),
  must_change_password boolean NOT NULL DEFAULT false,
  disclaimer_accepted_at timestamptz,
  last_seen_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role);
$$;

CREATE POLICY "own roles" ON public.user_roles
  FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "own profile read" ON public.profiles
  FOR SELECT TO authenticated USING (id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

-- 2. Holdings & Transactions
CREATE TABLE public.holdings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  symbol text NOT NULL,
  quantity numeric(14,4) NOT NULL DEFAULT 0,
  avg_cost numeric(14,4) NOT NULL DEFAULT 0,
  UNIQUE(user_id, symbol)
);
GRANT SELECT ON public.holdings TO authenticated;
GRANT ALL ON public.holdings TO service_role;
ALTER TABLE public.holdings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own holdings" ON public.holdings
  FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE TABLE public.transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  kind text NOT NULL,
  symbol text,
  quantity numeric(14,4),
  price numeric(14,4),
  amount numeric(14,2) NOT NULL,
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.transactions TO authenticated;
GRANT ALL ON public.transactions TO service_role;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own tx" ON public.transactions
  FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

-- 3. Audit Log
CREATE TABLE public.admin_audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id uuid NOT NULL,
  target_user_id uuid NOT NULL,
  action text NOT NULL,
  amount numeric(14,2),
  reason text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.admin_audit_log TO authenticated;
GRANT ALL ON public.admin_audit_log TO service_role;
ALTER TABLE public.admin_audit_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admins read audit" ON public.admin_audit_log
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- 4. Automatic Profile Creation on Signup (new accounts start at €0)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, username, email, virtual_balance, bonus, first_name, last_name, account_type, phone, terms_accepted_at)
  VALUES (
    NEW.id,
    coalesce(nullif(trim(NEW.raw_user_meta_data->>'username'), ''), 'client_' || replace(NEW.id::text, '-', '')),
    NEW.email, 0, 0,
    nullif(trim(NEW.raw_user_meta_data->>'first_name'), ''),
    nullif(trim(NEW.raw_user_meta_data->>'last_name'), ''),
    CASE WHEN NEW.raw_user_meta_data->>'account_type' = 'business' THEN 'business' ELSE 'personal' END,
    nullif(trim(NEW.raw_user_meta_data->>'phone'), ''),
    CASE WHEN NEW.raw_user_meta_data->>'terms_accepted' = 'true' THEN now() ELSE NULL END
  );
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'user');
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 5. Orders (legacy, unused but referenced by app types)
CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  symbol text NOT NULL,
  side text NOT NULL CHECK (side IN ('buy','sell')),
  order_type text NOT NULL DEFAULT 'limit' CHECK (order_type IN ('market','limit')),
  quantity numeric(14,4) NOT NULL CHECK (quantity > 0),
  limit_price numeric(14,4),
  status text NOT NULL DEFAULT 'working' CHECK (status IN ('working','filled','cancelled')),
  created_at timestamptz NOT NULL DEFAULT now(),
  filled_at timestamptz
);
GRANT SELECT ON public.orders TO authenticated;
GRANT ALL ON public.orders TO service_role;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own orders read" ON public.orders FOR SELECT TO authenticated USING (user_id = auth.uid());

-- 6. Payment Methods (Crypto & Bank Wire)
CREATE TABLE public.payment_methods (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind text NOT NULL CHECK (kind IN ('crypto','wire')),
  label text NOT NULL,
  network text,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  active boolean NOT NULL DEFAULT true,
  sort int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.payment_methods TO authenticated;
GRANT ALL ON public.payment_methods TO service_role;
ALTER TABLE public.payment_methods ENABLE ROW LEVEL SECURITY;
CREATE POLICY "read payment methods" ON public.payment_methods FOR SELECT TO authenticated USING (active OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "admin insert pm" ON public.payment_methods FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "admin update pm" ON public.payment_methods FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "admin delete pm" ON public.payment_methods FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'admin'));

-- 7. Funding Requests (Top-ups & Withdrawals)
CREATE TABLE public.funding_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  kind text NOT NULL CHECK (kind IN ('deposit','withdrawal')),
  method text NOT NULL CHECK (method IN ('crypto','wire')),
  amount numeric NOT NULL CHECK (amount > 0),
  network text,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  reference text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','declined')),
  admin_note text,
  decided_by uuid,
  decided_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.funding_requests TO authenticated;
GRANT ALL ON public.funding_requests TO service_role;
ALTER TABLE public.funding_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "read own or admin requests" ON public.funding_requests FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));

-- 8. Dynamic Branding Settings (edited from the admin Branding page)
CREATE TABLE public.site_settings (
  id integer PRIMARY KEY DEFAULT 1,
  brand_name text NOT NULL DEFAULT 'Ledgerline',
  brand_suffix text NOT NULL DEFAULT 'Markets',
  brand_mark text NOT NULL DEFAULT 'LM',
  tagline text NOT NULL DEFAULT 'Institutional-grade execution and multi-asset liquidity.',
  footer_text text NOT NULL DEFAULT 'Ledgerline Markets operates as an independent liquidity and technology provider.',
  copyright text NOT NULL DEFAULT '© 2026 Ledgerline Markets. All rights reserved.',
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT single_row CHECK (id = 1)
);
ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS awards_enabled boolean NOT NULL DEFAULT false, ADD COLUMN IF NOT EXISTS awards_heading text NOT NULL DEFAULT 'Recognised for service', ADD COLUMN IF NOT EXISTS awards jsonb NOT NULL DEFAULT '[]'::jsonb;
INSERT INTO public.site_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;
GRANT SELECT ON public.site_settings TO anon, authenticated;
GRANT UPDATE ON public.site_settings TO authenticated;
GRANT ALL ON public.site_settings TO service_role;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "allow read branding" ON public.site_settings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "admin update branding" ON public.site_settings FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 9. Secure Functions (only way balances can change)
CREATE OR REPLACE FUNCTION public.create_funding_request(_kind text, _method text, _amount numeric, _network text, _details jsonb, _reference text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE uid uuid := auth.uid(); bal numeric; pend numeric; rid uuid;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Not signed in'; END IF;
  IF _kind NOT IN ('deposit','withdrawal') OR _method NOT IN ('crypto','wire') THEN RAISE EXCEPTION 'Invalid request'; END IF;
  IF _amount IS NULL OR _amount <= 0 THEN RAISE EXCEPTION 'Amount must be positive'; END IF;
  IF _kind = 'withdrawal' THEN
    SELECT virtual_balance INTO bal FROM public.profiles WHERE id = uid FOR UPDATE;
    SELECT coalesce(sum(amount),0) INTO pend FROM public.funding_requests WHERE user_id = uid AND kind='withdrawal' AND status='pending';
    IF _amount + pend > bal THEN RAISE EXCEPTION 'Amount exceeds available balance'; END IF;
  END IF;
  INSERT INTO public.funding_requests (user_id, kind, method, amount, network, details, reference)
  VALUES (uid, _kind, _method, round(_amount,2), _network, coalesce(_details,'{}'::jsonb), nullif(trim(_reference),''))
  RETURNING id INTO rid;
  RETURN rid;
END;
$$;

CREATE OR REPLACE FUNCTION public.decide_funding_request(_id uuid, _approve boolean, _note text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r record;
BEGIN
  IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Forbidden'; END IF;
  SELECT * INTO r FROM public.funding_requests WHERE id = _id FOR UPDATE;
  IF r IS NULL THEN RAISE EXCEPTION 'Request not found'; END IF;
  IF r.status <> 'pending' THEN RAISE EXCEPTION 'Already decided'; END IF;
  IF _approve THEN
    IF r.kind = 'deposit' THEN
      UPDATE public.profiles SET virtual_balance = virtual_balance + r.amount WHERE id = r.user_id;
      INSERT INTO public.transactions (user_id, kind, amount, note) VALUES (r.user_id, 'topup', r.amount, 'Top-up via ' || r.method);
    ELSE
      UPDATE public.profiles SET virtual_balance = virtual_balance - r.amount WHERE id = r.user_id AND virtual_balance >= r.amount;
      IF NOT FOUND THEN RAISE EXCEPTION 'Insufficient balance'; END IF;
      INSERT INTO public.transactions (user_id, kind, amount, note) VALUES (r.user_id, 'withdrawal', -r.amount, 'Withdrawal via ' || r.method);
    END IF;
  END IF;
  UPDATE public.funding_requests SET status = CASE WHEN _approve THEN 'approved' ELSE 'declined' END,
    admin_note = nullif(trim(_note),''), decided_by = auth.uid(), decided_at = now() WHERE id = _id;
  INSERT INTO public.admin_audit_log (admin_id, target_user_id, action, amount, reason)
  VALUES (auth.uid(), r.user_id, r.kind || (CASE WHEN _approve THEN '_approved' ELSE '_declined' END), r.amount, coalesce(nullif(trim(_note),''), '—'));
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_adjust(_target uuid, _field text, _delta numeric, _reason text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Forbidden'; END IF;
  IF coalesce(trim(_reason),'') = '' THEN RAISE EXCEPTION 'Reason required'; END IF;
  IF _field = 'balance' THEN
    UPDATE public.profiles SET virtual_balance = virtual_balance + _delta WHERE id = _target AND virtual_balance + _delta >= 0;
  ELSIF _field = 'bonus' THEN
    UPDATE public.profiles SET bonus = bonus + _delta WHERE id = _target AND bonus + _delta >= 0;
  ELSE RAISE EXCEPTION 'Invalid field'; END IF;
  IF NOT FOUND THEN RAISE EXCEPTION 'Result would be negative or user not found'; END IF;
  INSERT INTO public.transactions (user_id, kind, amount, note) VALUES (_target, 'admin_' || _field, _delta, _reason);
  INSERT INTO public.admin_audit_log (admin_id, target_user_id, action, amount, reason) VALUES (auth.uid(), _target, _field, _delta, _reason);
END;
$$;

CREATE OR REPLACE FUNCTION public.clear_password_flag()
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE public.profiles SET must_change_password = false WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.accept_disclaimer()
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE public.profiles SET disclaimer_accepted_at = now() WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.touch_seen()
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE public.profiles SET last_seen_at = now() WHERE id = auth.uid();
$$;

-- Only signed-in users may call these functions
REVOKE EXECUTE ON FUNCTION public.create_funding_request(text,text,numeric,text,jsonb,text) FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.decide_funding_request(uuid,boolean,text) FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.admin_adjust(uuid,text,numeric,text) FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.clear_password_flag() FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.accept_disclaimer() FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.touch_seen() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.create_funding_request(text,text,numeric,text,jsonb,text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.decide_funding_request(uuid,boolean,text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_adjust(uuid,text,numeric,text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.clear_password_flag() TO authenticated;
GRANT EXECUTE ON FUNCTION public.accept_disclaimer() TO authenticated;
GRANT EXECUTE ON FUNCTION public.touch_seen() TO authenticated;

-- 10. Private bank: cards, term deposits, beneficiaries, documents, enquiries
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

-- =====================================================================
-- AFTER RUNNING: make the first admin.
-- 1) Sign up on the live site with the admin email (or add the user under Authentication -> Users, Auto Confirm on).
-- 2) Run this, with the real email:
--    insert into public.user_roles (user_id, role)
--    select id, 'admin' from auth.users where email = 'admin@yourcompany.com'
--    on conflict do nothing;
-- =====================================================================


-- =====================================================================
-- Security upgrade: registration by promo code, blocked clients, blocked IPs.
-- Paste everything into the SQL Editor and click Run once. Safe to run again.
-- =====================================================================

-- 1. Tables and columns -------------------------------------------------
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS promo_code text,
  ADD COLUMN IF NOT EXISTS blocked boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS last_ip text;

CREATE TABLE IF NOT EXISTS public.promo_codes (
  code text PRIMARY KEY CHECK (code ~ '^[A-Z0-9-]{8,40}$'),
  note text CHECK (char_length(note) <= 200),
  max_uses integer NOT NULL DEFAULT 1 CHECK (max_uses BETWEEN 1 AND 100000),
  uses integer NOT NULL DEFAULT 0,
  expires_at timestamptz,
  active boolean NOT NULL DEFAULT true,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.promo_codes TO authenticated;
GRANT ALL ON public.promo_codes TO service_role;
ALTER TABLE public.promo_codes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "admins read promo codes" ON public.promo_codes;
CREATE POLICY "admins read promo codes" ON public.promo_codes FOR SELECT TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')));

CREATE TABLE IF NOT EXISTS public.blocked_ips (
  ip text PRIMARY KEY,
  reason text CHECK (char_length(reason) <= 200),
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.blocked_ips TO authenticated;
GRANT ALL ON public.blocked_ips TO service_role;
ALTER TABLE public.blocked_ips ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "admins read blocked ips" ON public.blocked_ips;
CREATE POLICY "admins read blocked ips" ON public.blocked_ips FOR SELECT TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')));

-- 2. Caller address and access checks ----------------------------------
-- Address of the browser calling the database, as reported by the hosting network.
CREATE OR REPLACE FUNCTION public.request_ip()
RETURNS text LANGUAGE plpgsql STABLE SET search_path = public AS $$
DECLARE h json; v text;
BEGIN
  BEGIN
    h := nullif(current_setting('request.headers', true), '')::json;
  EXCEPTION WHEN others THEN RETURN NULL; END;
  IF h IS NULL THEN RETURN NULL; END IF;
  v := coalesce(nullif(trim(h->>'cf-connecting-ip'), ''), nullif(trim(split_part(h->>'x-forwarded-for', ',', 1)), ''));
  IF v IS NULL THEN RETURN NULL; END IF;
  BEGIN
    RETURN host(v::inet);
  EXCEPTION WHEN others THEN RETURN NULL; END;
END $$;

CREATE OR REPLACE FUNCTION public.is_ip_blocked(_ip text)
RETURNS boolean LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE v text;
BEGIN
  BEGIN
    v := host(trim(_ip)::inet);
  EXCEPTION WHEN others THEN RETURN false; END;
  RETURN EXISTS (SELECT 1 FROM public.blocked_ips WHERE ip = v);
END $$;

-- Stops blocked clients and blocked addresses. Called first by every client action.
CREATE OR REPLACE FUNCTION public.assert_caller_allowed()
RETURNS void LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE v text := public.request_ip();
BEGIN
  IF EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND blocked) THEN
    RAISE EXCEPTION 'This account is blocked. Please contact the bank.';
  END IF;
  IF v IS NOT NULL AND EXISTS (SELECT 1 FROM public.blocked_ips WHERE ip = v) THEN
    RAISE EXCEPTION 'Access denied';
  END IF;
END $$;

CREATE OR REPLACE FUNCTION public.touch_seen()
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE public.profiles SET last_seen_at = now(), last_ip = coalesce(public.request_ip(), last_ip) WHERE id = auth.uid() $$;

-- 3. Promo codes --------------------------------------------------------
CREATE OR REPLACE FUNCTION public.check_promo_code(_code text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.promo_codes
    WHERE code = upper(trim(coalesce(_code, ''))) AND active AND uses < max_uses AND (expires_at IS NULL OR expires_at > now()))
    AND NOT public.is_ip_blocked(coalesce(public.request_ip(), ''));
$$;

CREATE OR REPLACE FUNCTION public.admin_create_promo_code(_code text, _note text, _max_uses integer, _expires_at timestamptz)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c text := upper(trim(coalesce(_code, '')));
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Forbidden'; END IF;
  IF c = '' THEN c := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12)); END IF;
  IF c !~ '^[A-Z0-9-]{8,40}$' THEN RAISE EXCEPTION 'Use 8 to 40 letters, digits or dashes'; END IF;
  IF coalesce(_max_uses, 1) NOT BETWEEN 1 AND 100000 THEN RAISE EXCEPTION 'Uses must be between 1 and 100000'; END IF;
  IF _expires_at IS NOT NULL AND _expires_at <= now() THEN RAISE EXCEPTION 'Expiry must be in the future'; END IF;
  IF EXISTS (SELECT 1 FROM public.promo_codes WHERE code = c) THEN RAISE EXCEPTION 'This code already exists'; END IF;
  INSERT INTO public.promo_codes (code, note, max_uses, expires_at, created_by)
  VALUES (c, nullif(left(trim(coalesce(_note, '')), 200), ''), coalesce(_max_uses, 1), _expires_at, auth.uid());
  RETURN c;
END $$;

CREATE OR REPLACE FUNCTION public.admin_set_promo_active(_code text, _active boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Forbidden'; END IF;
  UPDATE public.promo_codes SET active = coalesce(_active, false) WHERE code = _code;
  IF NOT FOUND THEN RAISE EXCEPTION 'Code not found'; END IF;
END $$;

-- 4. Blocked addresses and blocked clients ------------------------------
CREATE OR REPLACE FUNCTION public.admin_block_ip(_ip text, _reason text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v text;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Forbidden'; END IF;
  BEGIN
    v := host(trim(_ip)::inet);
  EXCEPTION WHEN others THEN RAISE EXCEPTION 'Enter a valid IP address'; END;
  IF v = public.request_ip() THEN RAISE EXCEPTION 'This is your own address. Blocking it would lock you out.'; END IF;
  INSERT INTO public.blocked_ips (ip, reason, created_by)
  VALUES (v, nullif(left(trim(coalesce(_reason, '')), 200), ''), auth.uid())
  ON CONFLICT (ip) DO UPDATE SET reason = excluded.reason;
END $$;

CREATE OR REPLACE FUNCTION public.admin_unblock_ip(_ip text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Forbidden'; END IF;
  DELETE FROM public.blocked_ips WHERE ip = _ip;
END $$;

CREATE OR REPLACE FUNCTION public.admin_set_blocked(_target uuid, _blocked boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Forbidden'; END IF;
  IF _target = auth.uid() OR public.has_role(_target, 'admin') THEN RAISE EXCEPTION 'Admin accounts cannot be blocked'; END IF;
  UPDATE public.profiles SET blocked = coalesce(_blocked, false) WHERE id = _target;
  IF NOT FOUND THEN RAISE EXCEPTION 'Client not found'; END IF;
  INSERT INTO public.admin_audit_log (admin_id, target_user_id, action, reason)
  VALUES (auth.uid(), _target, CASE WHEN _blocked THEN 'blocked' ELSE 'unblocked' END, CASE WHEN _blocked THEN 'Client blocked' ELSE 'Client unblocked' END);
END $$;

-- Removes everything a client owns except the sign-in itself, which the server deletes afterwards.
CREATE OR REPLACE FUNCTION public.admin_delete_client_data(_target uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE who text;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Forbidden'; END IF;
  IF _target = auth.uid() OR public.has_role(_target, 'admin') THEN RAISE EXCEPTION 'Admin accounts cannot be deleted'; END IF;
  SELECT email INTO who FROM public.profiles WHERE id = _target;
  IF NOT FOUND THEN RAISE EXCEPTION 'Client not found'; END IF;
  DELETE FROM public.funding_requests WHERE user_id = _target;
  DELETE FROM public.transactions WHERE user_id = _target;
  IF to_regclass('public.holdings') IS NOT NULL THEN EXECUTE 'DELETE FROM public.holdings WHERE user_id = $1' USING _target; END IF;
  IF to_regclass('public.orders') IS NOT NULL THEN EXECUTE 'DELETE FROM public.orders WHERE user_id = $1' USING _target; END IF;
  DELETE FROM public.cards WHERE user_id = _target;
  DELETE FROM public.term_deposits WHERE user_id = _target;
  DELETE FROM public.beneficiaries WHERE user_id = _target;
  DELETE FROM public.kyc_documents WHERE user_id = _target;
  UPDATE public.profiles SET blocked = true WHERE id = _target;
  INSERT INTO public.admin_audit_log (admin_id, target_user_id, action, reason)
  VALUES (auth.uid(), _target, 'client_deleted', 'Deleted client ' || who);
END $$;

-- 5. Registration: a valid promo code is required ----------------------
-- While no admin exists yet (brand-new install) the first account may register without a code.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE m jsonb := coalesce(NEW.raw_user_meta_data, '{}'::jsonb);
        pc text := upper(trim(coalesce(NEW.raw_user_meta_data->>'promo_code', '')));
BEGIN
  IF EXISTS (SELECT 1 FROM public.user_roles WHERE role = 'admin') THEN
    IF lower(split_part(NEW.email, '@', 2)) ~ '(^|\.)(example\.(com|org|net)|test|invalid|localhost)$' THEN
      RAISE EXCEPTION 'This email address cannot be used to register';
    END IF;
    UPDATE public.promo_codes SET uses = uses + 1
      WHERE code = pc AND active AND uses < max_uses AND (expires_at IS NULL OR expires_at > now());
    IF NOT FOUND THEN RAISE EXCEPTION 'A valid promo code is required to register'; END IF;
  ELSE
    pc := NULL;
  END IF;
  INSERT INTO public.profiles (id, username, email, virtual_balance, bonus, first_name, last_name, account_type, phone, terms_accepted_at,
                               base_currency, iban, country, tax_residence, product, promo_code)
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
    CASE WHEN m->>'product' = 'numbered' THEN 'numbered' ELSE 'current' END,
    pc
  );
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'user');
  RETURN NEW;
END;
$$;

-- 6. Client actions: refuse blocked callers, cap request size and count --
CREATE OR REPLACE FUNCTION public.create_funding_request(_kind text, _method text, _amount numeric, _network text, _details jsonb, _reference text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
declare uid uuid := auth.uid(); bal numeric; pend numeric; n int; rid uuid;
begin
  if uid is null then raise exception 'Not signed in'; end if;
  perform public.assert_caller_allowed();
  if _kind not in ('deposit','withdrawal') or _method not in ('crypto','wire') then raise exception 'Invalid request'; end if;
  if _amount is null or _amount <= 0 then raise exception 'Amount must be positive'; end if;
  if _amount > 10000000 then raise exception 'Amount exceeds the limit of 10,000,000 per request'; end if;
  if pg_column_size(coalesce(_details,'{}'::jsonb)) > 4000 then raise exception 'Invalid request'; end if;
  select virtual_balance into bal from public.profiles where id = uid for update;
  select count(*) into n from public.funding_requests where user_id = uid and status = 'pending';
  if n >= 5 then raise exception 'You already have 5 requests awaiting a decision'; end if;
  if _kind = 'withdrawal' then
    select coalesce(sum(amount),0) into pend from public.funding_requests where user_id = uid and kind='withdrawal' and status='pending';
    if _amount + pend > bal then raise exception 'Amount exceeds available balance'; end if;
  end if;
  insert into public.funding_requests (user_id, kind, method, amount, network, details, reference)
  values (uid, _kind, _method, round(_amount,2), left(_network, 120), coalesce(_details,'{}'::jsonb), nullif(left(trim(_reference), 120),''))
  returning id into rid;
  return rid;
end $$;

CREATE OR REPLACE FUNCTION public.card_transfer(_card uuid, _amount numeric, _load boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE uid uuid := auth.uid(); c public.cards%ROWTYPE; amt numeric := round(_amount, 2);
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Not signed in'; END IF;
  PERFORM public.assert_caller_allowed();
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

CREATE OR REPLACE FUNCTION public.create_card(_label text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE uid uuid := auth.uid(); n int; v text; cid uuid;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Not signed in'; END IF;
  PERFORM public.assert_caller_allowed();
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

CREATE OR REPLACE FUNCTION public.open_term_deposit(_amount numeric, _tenor integer)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE uid uuid := auth.uid(); amt numeric := round(_amount, 2); r numeric; did uuid;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Not signed in'; END IF;
  PERFORM public.assert_caller_allowed();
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

CREATE OR REPLACE FUNCTION public.redeem_term_deposit(_id uuid)
RETURNS numeric LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE uid uuid := auth.uid(); d public.term_deposits%ROWTYPE; pay numeric; matured boolean;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Not signed in'; END IF;
  PERFORM public.assert_caller_allowed();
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

CREATE OR REPLACE FUNCTION public.submit_kyc_document(_doc_type text, _path text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE uid uuid := auth.uid();
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Not signed in'; END IF;
  PERFORM public.assert_caller_allowed();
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

-- 7. Who may call what --------------------------------------------------
REVOKE EXECUTE ON FUNCTION public.request_ip() FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.assert_caller_allowed() FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.touch_seen() FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.admin_create_promo_code(text,text,integer,timestamptz) FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.admin_set_promo_active(text,boolean) FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.admin_block_ip(text,text) FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.admin_unblock_ip(text) FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.admin_set_blocked(uuid,boolean) FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.admin_delete_client_data(uuid) FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM public, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.create_funding_request(text,text,numeric,text,jsonb,text) FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.card_transfer(uuid,numeric,boolean) FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.create_card(text) FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.open_term_deposit(numeric,integer) FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.redeem_term_deposit(uuid) FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.submit_kyc_document(text,text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.request_ip() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.assert_caller_allowed() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.touch_seen() TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_create_promo_code(text,text,integer,timestamptz) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_set_promo_active(text,boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_block_ip(text,text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_unblock_ip(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_set_blocked(uuid,boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_delete_client_data(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.create_funding_request(text,text,numeric,text,jsonb,text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.card_transfer(uuid,numeric,boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.create_card(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.open_term_deposit(numeric,integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.redeem_term_deposit(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.submit_kyc_document(text,text) TO authenticated;
-- The registration form (signed out) and the website's own server ask these two questions only.
GRANT EXECUTE ON FUNCTION public.check_promo_code(text) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_ip_blocked(text) TO anon, authenticated, service_role;


-- =====================================================================
-- Security hardening after the code review. Safe to run again.
-- =====================================================================

-- 1. Leftover trading functions and tables can no longer be used by clients.
-- (Each step is skipped when that old object is not in this database.)
DO $$
BEGIN
  IF to_regprocedure('public.place_trade(text,text,numeric,numeric)') IS NOT NULL THEN
    EXECUTE 'REVOKE ALL ON FUNCTION public.place_trade(text,text,numeric,numeric) FROM public, anon, authenticated';
  END IF;
  IF to_regclass('public.orders') IS NOT NULL THEN
    EXECUTE 'REVOKE INSERT, UPDATE, DELETE ON public.orders FROM anon, authenticated';
  END IF;
  IF to_regclass('public.holdings') IS NOT NULL THEN
    EXECUTE 'REVOKE INSERT, UPDATE, DELETE ON public.holdings FROM anon, authenticated';
  END IF;
END $$;

-- 2. Roles: a signed-in person can ask only about their own role; admins can ask about anyone.
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
    AND (auth.uid() IS NULL OR _user_id = auth.uid()
         OR EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin'));
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;
REVOKE EXECUTE ON FUNCTION public.decide_funding_request(uuid,boolean,text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.decide_funding_request(uuid,boolean,text) TO authenticated;

-- 3. An admin cannot act on their own account: no self-credit, self-approval, own tier or own documents.
CREATE OR REPLACE FUNCTION public.admin_adjust(_target uuid, _field text, _delta numeric, _reason text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
begin
  if not public.has_role(auth.uid(),'admin') then raise exception 'Forbidden'; end if;
  if _target = auth.uid() then raise exception 'You cannot adjust your own account. Ask another administrator.'; end if;
  if coalesce(trim(_reason),'') = '' then raise exception 'Reason required'; end if;
  if _field = 'balance' then
    update public.profiles set virtual_balance = virtual_balance + _delta where id = _target and virtual_balance + _delta >= 0;
  elsif _field = 'bonus' then
    update public.profiles set bonus = bonus + _delta where id = _target and bonus + _delta >= 0;
  else raise exception 'Invalid field'; end if;
  if not found then raise exception 'Result would be negative or user not found'; end if;
  insert into public.transactions (user_id, kind, amount, note) values (_target, 'admin_' || _field, _delta, _reason);
  insert into public.admin_audit_log (admin_id, target_user_id, action, amount, reason) values (auth.uid(), _target, _field, _delta, _reason);
end $$;

CREATE OR REPLACE FUNCTION public.decide_funding_request(_id uuid, _approve boolean, _note text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
declare r record;
begin
  if not public.has_role(auth.uid(),'admin') then raise exception 'Forbidden'; end if;
  select * into r from public.funding_requests where id = _id for update;
  if r is null then raise exception 'Request not found'; end if;
  if r.status <> 'pending' then raise exception 'Already decided'; end if;
  if _approve and r.user_id = auth.uid() then raise exception 'You cannot approve your own request. Ask another administrator.'; end if;
  if _approve then
    if r.kind = 'deposit' then
      update public.profiles set virtual_balance = virtual_balance + r.amount where id = r.user_id;
      insert into public.transactions (user_id, kind, amount, note) values (r.user_id, 'topup', r.amount, 'Top-up via ' || r.method);
    else
      update public.profiles set virtual_balance = virtual_balance - r.amount where id = r.user_id and virtual_balance >= r.amount;
      if not found then raise exception 'Insufficient balance'; end if;
      insert into public.transactions (user_id, kind, amount, note) values (r.user_id, 'withdrawal', -r.amount, 'Withdrawal via ' || r.method);
    end if;
  end if;
  update public.funding_requests set status = case when _approve then 'approved' else 'declined' end,
    admin_note = nullif(trim(_note),''), decided_by = auth.uid(), decided_at = now() where id = _id;
  insert into public.admin_audit_log (admin_id, target_user_id, action, amount, reason)
  values (auth.uid(), r.user_id, r.kind || (case when _approve then '_approved' else '_declined' end), r.amount, coalesce(nullif(trim(_note),''), '—'));
end $$;

CREATE OR REPLACE FUNCTION public.admin_set_tier(_target uuid, _tier text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Forbidden'; END IF;
  IF _target = auth.uid() THEN RAISE EXCEPTION 'You cannot change your own tier. Ask another administrator.'; END IF;
  IF _tier NOT IN ('silver','gold','platinum','private') THEN RAISE EXCEPTION 'Invalid tier'; END IF;
  UPDATE public.profiles SET tier = _tier WHERE id = _target;
  IF NOT FOUND THEN RAISE EXCEPTION 'Client not found'; END IF;
  INSERT INTO public.admin_audit_log (admin_id, target_user_id, action, reason) VALUES (auth.uid(), _target, 'tier', 'Tier set to ' || _tier);
END;
$$;

CREATE OR REPLACE FUNCTION public.review_kyc_document(_id uuid, _approve boolean, _note text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE d public.kyc_documents%ROWTYPE;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Forbidden'; END IF;
  SELECT * INTO d FROM public.kyc_documents WHERE id = _id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Document not found'; END IF;
  IF d.user_id = auth.uid() THEN RAISE EXCEPTION 'You cannot review your own documents. Ask another administrator.'; END IF;
  UPDATE public.kyc_documents SET status = CASE WHEN _approve THEN 'approved' ELSE 'rejected' END,
    note = nullif(left(trim(_note), 300), ''), reviewed_by = auth.uid(), reviewed_at = now() WHERE id = _id;
  INSERT INTO public.admin_audit_log (admin_id, target_user_id, action, reason)
  VALUES (auth.uid(), d.user_id, CASE WHEN _approve THEN 'kyc_approved' ELSE 'kyc_rejected' END,
          replace(d.doc_type, '_', ' ') || coalesce(': ' || nullif(left(trim(_note), 300), ''), ''));
END;
$$;

-- 4. A blocked client can no longer read their records (only the profile, which shows the block notice).
CREATE OR REPLACE FUNCTION public.caller_blocked()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce((SELECT blocked FROM public.profiles WHERE id = auth.uid()), false) $$;
REVOKE EXECUTE ON FUNCTION public.caller_blocked() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.caller_blocked() TO authenticated, service_role;

DROP POLICY IF EXISTS "read own or admin requests" ON public.funding_requests;
CREATE POLICY "read own or admin requests" ON public.funding_requests FOR SELECT TO authenticated
  USING ((user_id = (select auth.uid()) AND NOT (select public.caller_blocked())) OR (select public.has_role((select auth.uid()), 'admin')));
DROP POLICY IF EXISTS "own documents or admin" ON public.kyc_documents;
CREATE POLICY "own documents or admin" ON public.kyc_documents FOR SELECT TO authenticated
  USING ((user_id = (select auth.uid()) AND NOT (select public.caller_blocked())) OR (select public.has_role((select auth.uid()), 'admin')));
DROP POLICY IF EXISTS "own tx" ON public.transactions;
CREATE POLICY "own tx" ON public.transactions FOR SELECT TO authenticated
  USING ((user_id = (select auth.uid()) AND NOT (select public.caller_blocked())) OR (select public.has_role((select auth.uid()), 'admin')));
DROP POLICY IF EXISTS "own cards or admin" ON public.cards;
CREATE POLICY "own cards or admin" ON public.cards FOR SELECT TO authenticated
  USING ((user_id = (select auth.uid()) AND NOT (select public.caller_blocked())) OR (select public.has_role((select auth.uid()), 'admin')));
DROP POLICY IF EXISTS "own deposits or admin" ON public.term_deposits;
CREATE POLICY "own deposits or admin" ON public.term_deposits FOR SELECT TO authenticated
  USING ((user_id = (select auth.uid()) AND NOT (select public.caller_blocked())) OR (select public.has_role((select auth.uid()), 'admin')));
DO $$
BEGIN
  IF to_regclass('public.orders') IS NOT NULL THEN
    EXECUTE 'DROP POLICY IF EXISTS "own orders read" ON public.orders';
    EXECUTE 'CREATE POLICY "own orders read" ON public.orders FOR SELECT TO authenticated USING (user_id = (select auth.uid()) AND NOT (select public.caller_blocked()))';
  END IF;
  IF to_regclass('public.holdings') IS NOT NULL THEN
    EXECUTE 'DROP POLICY IF EXISTS "own holdings" ON public.holdings';
    EXECUTE 'CREATE POLICY "own holdings" ON public.holdings FOR SELECT TO authenticated USING (user_id = (select auth.uid()) AND NOT (select public.caller_blocked()))';
  END IF;
END $$;
DROP POLICY IF EXISTS "read own beneficiaries" ON public.beneficiaries;
CREATE POLICY "read own beneficiaries" ON public.beneficiaries FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()) AND NOT (select public.caller_blocked()));
DROP POLICY IF EXISTS "add own beneficiaries" ON public.beneficiaries;
CREATE POLICY "add own beneficiaries" ON public.beneficiaries FOR INSERT TO authenticated
  WITH CHECK (user_id = (select auth.uid()) AND NOT (select public.caller_blocked()));

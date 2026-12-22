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

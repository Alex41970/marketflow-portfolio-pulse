# Invitation-only registration, client removal, blocking and IP bans

## What this solves
Today anyone who finds the site can open an account and send requests, which is how the "probe" account got in. No money moved, but the door is open. After this work, nobody can open an account without a code that only an admin can create, and the admin gets tools to remove, block and ban.

One correction to my earlier message: I told you to set that client to "Suspended". That option does not exist yet. It is part of this plan.

## 1. Promo codes (registration by invitation only)
- New admin page **Promo codes**: create a code (generated automatically, long and random, or typed by you), with an optional note, a maximum number of uses and an optional expiry date. You can switch a code off at any time and see who registered with each code.
- The registration form gets a required **Promo code** field as its first step. A wrong, expired, used-up or switched-off code stops the registration with a clear message.
- The check is enforced inside the database itself, not only in the form. A bot that skips the website and talks to the database directly is refused as well. This is the part that actually locks the door.
- Existing clients are not affected. Only admins can see or create codes.
- Safety net for a brand-new install: while no admin exists yet, the first registration is allowed without a code, so the owner can never lock himself out.

## 2. Delete client (admin)
- In **Clients & funds → Manage**, a **Delete client** button. You must type the client's email to confirm.
- It removes the sign-in, the profile and everything belonging to that client (requests, cards, deposits, beneficiaries, documents and uploaded files, history).
- It cannot be undone. Admin accounts and your own account cannot be deleted this way.
- A line stays in the audit log saying who deleted whom and when.

## 3. Block client (admin)
- A **Block / Unblock** switch next to Delete, for when you want to keep the records but stop the person.
- A blocked client is signed out, cannot sign in again, and the database refuses any request from them.

## 4. IP bans (admin)
- The client list shows each client's **last known IP address**.
- New admin page **Blocked IPs**: add an address with a reason, remove it later; plus a one-click **Ban this IP** in the client's Manage panel.
- A banned address gets an "access denied" page instead of the site, and the database refuses its requests.
- Honest limit: an attacker can change IP address in seconds (VPN). IP bans slow down nuisance traffic; the promo code and the block switch are what really stop them.

## 5. Extra hardening
- Upper limit on the amount of a top-up or withdrawal request, so nobody can file 999,999,999 again (limit editable in the code; I will start with 10,000,000 unless you say otherwise).
- Limit on how many requests a client can have waiting at the same time (5).
- Registration refuses placeholder email domains such as example.com.
- A full security scan of the app, and I fix what it finds in the same work.
- Tests for the new rules (code validity, amount limit, who can delete or block).

## What you will need to do on your own server
This change needs the database updated once. I will give you one SQL block to paste into your database's SQL editor, then the usual update command on the VPS. I will also give you the exact steps to clean out the "probe" account using the new Delete button.

## Technical details
- New tables: `promo_codes` (code, note, max_uses, uses, expires_at, active, created_by), `blocked_ips` (ip, reason, created_by); new columns `profiles.promo_code`, `profiles.blocked`, `profiles.last_ip`. RLS: admin-only read; writes only through SECURITY DEFINER functions (`admin_create_promo_code`, `admin_set_promo_active`, `admin_block_ip`, `admin_unblock_ip`, `admin_set_blocked`).
- `handle_new_user` reads `promo_code` from signup metadata, locks the row, validates and increments `uses`, and raises if invalid; skipped only when `user_roles` has no admin. `check_promo_code(text)` returns a boolean for the form (anon-callable; codes are long random strings).
- Delete and block run in `createServerFn` with `requireSupabaseAuth` + `has_role` before loading `supabaseAdmin` (same pattern as the password reset): delete removes storage files under `<user id>/`, child rows in tables without a foreign key (funding_requests, transactions, holdings, orders, cards, term_deposits, beneficiaries, kyc_documents), then the auth user; block sets the auth ban and `profiles.blocked`.
- `touch_seen()` stores the caller IP from the request headers. A helper `assert_caller_allowed()` (blocked profile or banned IP) is called at the start of `create_funding_request`, `card_transfer`, `create_card`, `open_term_deposit`, `redeem_term_deposit`, `submit_kyc_document`.
- Site-level IP ban: request middleware in `src/start.ts` reads the client IP (`cf-connecting-ip`, else `x-real-ip` / `x-forwarded-for` from Nginx), checks a short-lived cached list of banned IPs and returns 403. The Nginx config from the guide must pass `X-Real-IP`; I will confirm the line.
- Amount cap and pending-request cap in `create_funding_request`, mirrored as pure functions in `src/lib/funding.ts` with tests.
- SQL written idempotently in `supabase/sql/`, mirrored into `docs/upgrade-private-bank.sql` and `docs/setup.sql`.
- Memory: save "registration is by admin-issued promo code only".

## Optional ideas
- Real second sign-in step with an authenticator app for admin accounts.
- Email to the admin whenever a new client registers.

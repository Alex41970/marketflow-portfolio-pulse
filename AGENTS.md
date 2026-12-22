<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Project rules
- Money moves only through SECURITY DEFINER SQL functions (admin_adjust, decide_funding_request, card_transfer, open_term_deposit, redeem_term_deposit); profiles, cards and term_deposits have no client write grant, so clients can't edit their own funds.
- Incoming funds and outgoing transfers go through funding_requests (create_funding_request, admin-only decide_funding_request), so the current account moves only on admin approval; card and term-deposit moves stay inside the client's own balances and must check available_balance (ledger minus pending outgoing).
- Admin password ops run in createServerFn with requireSupabaseAuth + has_role check before loading supabaseAdmin.
- Each client has one base currency on profiles.base_currency; format money with fmt() from src/lib/currency.ts (the client shell sets the active currency, admin views pass the client's currency) and never add or convert amounts across currencies.
- The app must keep an original brand; never imitate a real bank or broker. Regulatory claims ship only when the bank has supplied the mark: the home-page SBP seal uses the original image artwork stored in src/assets/site like every other site image (hosted asset pointers do not load on the self-hosted VPS), not a redraw, to preserve its proportions and lettering; deposit-protection wording stays out until the bank confirms it, and nothing regulatory is invented in copy.
- Brand name, descriptor, monogram, tagline and footer text are admin-editable in the site_settings singleton (read via useBrand); src/lib/brand.ts only holds fallbacks, and static page titles use BRAND.name so BrandTitleSync can swap it.
- Signup validation and safe metadata mapping live in src/lib/registration.ts; handle_new_user whitelists every metadata value and assigns only the user role, preventing registration metadata from granting privileges.
- Rules the UI mirrors from SQL (wire approval label, deposit interest, KYC status, withdraw limits) live as pure functions in src/lib with a test beside them, keeping client hints and database rules in step.
- Verification files live in the private kyc-documents bucket under <user id>/; rows change only via submit_kyc_document and admin-only review_kyc_document, and admins view files on the review page by downloading them with their own session (no pop-up window or shareable link).
- Admin document review defaults to all submissions, uses URL status/page filters and database pagination, and distinguishes loading or query failure from an empty list so reviewed files stay discoverable.
- Client-area queries filter by the signed-in user id even where RLS would allow more, because admins can read every client's rows.
- Shared values and components are exported from src/components/portal/Portal.tsx or src/lib, never from route files, because route modules are code-split.
- Database changes are written idempotently in supabase/sql/ and mirrored into docs/upgrade-private-bank.sql (existing external databases) and docs/setup.sql (empty databases only), so self-hosted installs stay in step.
- Upgrade scripts in docs/ must run cleanly, twice, on every earlier setup.sql version: create what is missing and guard optional old objects with to_regclass/to_regprocedure, because self-hosted databases are at unknown versions.
- Public pages are composed from src/components/site (SitePage frame, ui.tsx primitives, blocks.tsx sections) on the paper, sand and navy tones, with photographs from IMG in src/lib/images.ts; no icon-card grids or one-off colours, so every page keeps the same private-bank editorial look.
- Every public path is listed in SitePath (src/components/site/nav.ts) and must not reuse a client-area path such as /accounts, /cards, /transfers or /documents, because the pathless _authenticated routes share the same URL space.
- Virtual cards never appear on the landing page; publicly they are described only on /online-banking, because the owner wants them presented as a feature inside the bank.
- Public copy states only what the app does and well-known public facts about Panama; no invented figures, history, licences or rates, and drawn previews of the client area are aria-hidden with a caption saying the figures are examples.
- Insights are a small fixed set in src/lib/insights.ts; move them to the database if they become a growing publication, since code-file text loads on every request.
- place_trade, orders and holdings are deprecated leftovers of the earlier trading portal; do not build on them.

- Confidentiality topics use separate public routes linked directly from the footer; keep their related-page links together so readers can navigate between topics.
- Registration is gated in handle_new_user (promo code row updated atomically), not only in the form, because browsers reach the auth API directly; the form's check_promo_code call is a courtesy.
- Every client-callable SECURITY DEFINER function starts with assert_caller_allowed() (blocked profile or blocked IP); site-level IP bans run in the request middleware in src/start.ts via src/lib/ip-ban.ts and fail open.
- Client deletion and blocking run in createServerFn (admin.functions.ts): database rules via admin_* RPCs as the caller, then the auth admin API, so admin checks hold even if the service key step fails.
- Admin SQL functions refuse the caller as target (no self-credit, self-approval, own tier or own documents), and has_role answers about other users only for admins; legacy place_trade has no client grant.

# Public site redesign (private-bank editorial look)
- [x] New type, colours and motion; reference study of established private banks.
- [x] Photo set: one art direction across every page (26 photographs).
- [x] Header with menus, utility bar and phone menu; rich footer.
- [x] Home page: long, photo-led, no virtual cards.
- [x] Pages: Private Banking, Accounts, Term Deposits (with calculator), Online Banking, Individuals and Families, Entrepreneurs and Companies, International Clients, Why Panama, About, Security, Fees, Opening an Account, Insights (six guides), Contact, Help, Terms, Privacy.
- [x] Sign-in and registration screens and the not-found page in the new look.
- [x] Old links redirect to the new pages.
- [x] Client area: headings, figures and background brought in line with the new look.
- [x] Sitemap for search engines at /sitemap.xml.
- [x] Four separate confidentiality pages, each linked directly from the footer: Banking secrecy, How secrecy is kept, What a search returns, Legal basis.
- [x] Checked in the running app: all 19 public pages at phone, tablet and desktop widths (no sideways scroll, no errors), menu, phone menu, calculator, help search, contact form, old links, missing pages, sign-in and registration screens, client area pages.

# Ready next
- [ ] Bank reviews the wording of every public page, the six guides and the service-tier descriptions (written by us).
- [ ] Replace the illustrative photographs with the bank's own (office, people) where it has them.
- [ ] Show the bank's live deposit rates on the public Term Deposits page (needs a one-line database permission; today visitors set the rate in the calculator themselves).
- [ ] Spanish version of the public site.
- [ ] More guides for Insights; move them to the database if it becomes a regular publication.
- [ ] Client area: a deeper layout pass on the Overview page.

# Carried over
- [ ] Not yet checked in the running app: admin pages (tier, document review, deposit rates, enquiries), a real document upload, and a full registration through to the welcome summary.
- [ ] Bank supplies real fees, deposit rates, contact details and approved legal wording (current values are placeholders).
- [ ] Bank checks the legal citations on /confidentiality-legal-basis (Commercial Code art. 89, Law 52 of 1917, Decree-Law 9 of 1998, Law 25 of 1995 art. 35, Law 2 of 2011, Law 81 of 2019 with Executive Decree 285 of 2021) before publishing.
- [x] Supervision mark of the Superintendencia de Bancos de Panamá on the home page, redrawn in the site's own ink from the seal the bank supplied.
- [ ] Deposit-protection wording: still left out until the bank confirms it; editable in Admin, Branding.
- [ ] Second sign-in step: the brief asked for a code shown on screen, which protects nothing; a real authenticator-app step is not built.
- [ ] Cards are balances inside the bank only; real card issuing needs a card provider.
- [ ] External server: run docs/upgrade-private-bank.sql, then the usual update commands. Not done by us.
- [ ] Carried over: new-account confirmation email delivery was never verified.

# Security lock-down
- [x] Registration by admin-issued promo code only, enforced in the database.
- [x] Admin: Promo codes page, Blocked IPs page, block / unblock client, delete client, ban a client's last IP.
- [x] Request limits: 10,000,000 per request, 5 waiting at a time; placeholder email domains refused.
- [ ] External server: run docs/upgrade-security.sql, then the usual update commands. Not done by us.

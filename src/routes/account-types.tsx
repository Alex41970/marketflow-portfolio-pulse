import { createFileRoute, Link } from "@tanstack/react-router";
import { SitePage } from "@/components/site/SiteChrome";
import { Eyebrow, OpenAccountCta, Reveal, Section, SectionHead, TextLink } from "@/components/site/ui";
import { Columns, CtaBand, Faq, HairlineList, Related, SpecTable, SplitFeature, SplitHero, SubNav } from "@/components/site/blocks";
import { IMG } from "@/lib/images";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/account-types")({
  head: () => pageHead("Accounts", "Current and numbered accounts held in US dollars, Panamanian balboas or euros, with wires, statements and an account identifier issued at registration.", "/account-types"),
  component: Page,
});

function Page() {
  return (
    <SitePage>
      <SplitHero img={IMG.desk} alt="A leather folio, a fountain pen and reading glasses on a walnut desk" crumbs={[{ label: "Private Banking", to: "/private-banking" }, { label: "Accounts" }]} eyebrow="Accounts" title="An account that does one thing well" lead="A current account or a numbered account, held in the currency your affairs are conducted in, with every movement accounted for.">
        <OpenAccountCta size="lg" variant="navy" />
      </SplitHero>
      <SubNav items={[{ id: "current", label: "Current account" }, { id: "numbered", label: "Numbered account" }, { id: "currencies", label: "Currencies" }, { id: "features", label: "At a glance" }, { id: "questions", label: "Questions" }]} />

      <Section id="current" tone="white">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-20">
          <Reveal className="lg:col-span-5">
            <Eyebrow>Current account</Eyebrow>
            <h2 className="headline mt-6 text-[2.1rem] text-balance md:text-5xl">The account everything else is built on</h2>
            <p className="mt-6 text-[17px] leading-[1.7] text-ink-soft">Your current account receives your incoming wires, funds your term deposits and your cards, and pays your outgoing transfers. It carries its own account identifier, issued the moment you register.</p>
            <p className="mt-5 text-[17px] leading-[1.7] text-ink-soft">It shows two figures, and the difference between them matters.</p>
          </Reveal>
          <Reveal delay={120} className="lg:col-span-7">
            <div className="grid gap-px bg-line md:grid-cols-2">
              <div className="bg-card p-8 md:p-10">
                <p className="label-caps text-gold-ink">Ledger balance</p>
                <p className="display num mt-5 text-5xl">198,310.00</p>
                <p className="mt-5 text-[15px] leading-[1.7] text-ink-soft">What is booked on your account today.</p>
              </div>
              <div className="bg-card p-8 md:p-10">
                <p className="label-caps text-gold-ink">Available balance</p>
                <p className="display num mt-5 text-5xl">180,110.00</p>
                <p className="mt-5 text-[15px] leading-[1.7] text-ink-soft">The ledger balance, less outgoing transfers waiting to be released.</p>
              </div>
            </div>
            <p className="mt-4 text-xs text-ink-soft">Example figures. An outgoing transfer of 18,200.00 is awaiting release.</p>
            <HairlineList className="mt-10" items={[
              "Incoming wires are credited once the bank has confirmed the payment",
              "Outgoing wires debit the account when the bank releases them",
              "Transfers between your account and your cards are immediate",
              "Monthly statements can be printed or exported",
            ]} />
          </Reveal>
        </div>
      </Section>

      <Section id="numbered">
        <SplitFeature tall img={IMG.vault} alt="A wall of brass safe-deposit boxes in low light" eyebrow="Numbered account" title="Referred to by number, not by name" body={[
          "A numbered account works exactly as a current account does. The difference is one of reserve: in day-to-day correspondence and on routine paperwork, the account is referred to by its number rather than by your name.",
          "It is not an anonymous account. The bank knows who holds every account, the same documents are required, and the same legal obligations apply.",
        ]} bullets={["The same wires, statements and term deposits", "The same verification as any other account", "Chosen in the second step of registration"]}>
          <Link to="/insights/$slug" params={{ slug: "numbered-accounts" }} className="group/tl inline-flex items-center gap-2.5 text-sm font-medium text-navy">
            <span className="border-b border-navy/30 pb-1 transition-colors duration-300 group-hover/tl:border-gold">What a numbered account is, and is not</span>
          </Link>
        </SplitFeature>
      </Section>

      <Section id="currencies" tone="navy">
        <SectionHead dark eyebrow="Currencies" title="One base currency, chosen once" lead="You choose the currency of your account when you register. Balances, statements and term deposits are kept in it, and amounts are never converted inside the account." className="mb-14 md:mb-20" />
        <Columns dark items={[
          { label: "USD", title: "US dollar", body: "The currency of international trade and of Panama itself. The usual choice for clients who send and receive wires across borders." },
          { label: "PAB", title: "Panamanian balboa", body: "Panama's own unit, fixed at par with the dollar since 1904. One balboa is one dollar." },
          { label: "EUR", title: "Euro", body: "For clients whose income and commitments are in euros and who prefer not to carry the exchange risk." },
        ]} />
        <TextLink to="/why-panama" dark className="mt-14">Why Panama uses the dollar</TextLink>
      </Section>

      <Section id="features" tone="white">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4"><SectionHead eyebrow="At a glance" title="What every account includes" /></div>
          <div className="lg:col-span-8">
            <SpecTable rows={[
              ["Account types", "Current account or numbered account, for an individual or for a company"],
              ["Base currency", "US dollars, Panamanian balboas or euros, chosen at registration"],
              ["Account identifier", "Issued at registration and shown at the top of your client area"],
              ["Incoming funds", "By wire, using the instructions shown under Transfers. Credited once the payment is confirmed"],
              ["Outgoing wires", "Released by the bank. Wires above 10,000 are held for approval and show as Awaiting approval"],
              ["Beneficiaries", "Saved payees, so details are entered and checked once"],
              ["Statements", "Monthly, with print and CSV export"],
              ["Term deposits", "Opened from your available balance, at a rate fixed that day"],
              ["Cards", "Virtual cards funded from the account, managed in your client area"],
              ["Charges", <>As set out in the <Link to="/fees" className="border-b border-navy/30 text-navy transition-colors hover:border-gold">schedule of charges</Link></>],
            ]} />
          </div>
        </div>
      </Section>

      <Section id="questions">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4"><SectionHead eyebrow="Questions" title="Accounts in brief" /><TextLink to="/help" className="mt-8">Help center</TextLink></div>
          <div className="lg:col-span-8">
            <Faq items={[
              ["Can I change my base currency later?", "The base currency is set when the account is opened. If your circumstances change, write to the bank and your banker will explain the options."],
              ["Where do I find my account identifier?", "At the top of your client area and under Accounts. It is issued as soon as you register."],
              ["Why is my available balance lower than my ledger balance?", "Because an outgoing transfer is waiting to be released. The amount is set aside so that it cannot be spent twice."],
              ["Is a numbered account anonymous?", "No. The bank identifies and verifies the holder of every account. A numbered account limits where your name appears in routine correspondence."],
              ["Can a company open an account?", "Yes. Choose Business at registration. The bank may ask for additional documents for a company."],
            ]} />
          </div>
        </div>
      </Section>

      <Related items={[
        { to: "/term-deposits", label: "Deposits", title: "Term deposits at a fixed rate" },
        { to: "/online-banking", label: "Client area", title: "Online banking" },
        { to: "/fees", label: "Charges", title: "Schedule of charges" },
      ]} />
      <CtaBand img={IMG.palmShadow} />
    </SitePage>
  );
}

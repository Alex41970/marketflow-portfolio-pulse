import { createFileRoute } from "@tanstack/react-router";
import { SitePage } from "@/components/site/SiteChrome";
import { Container, OpenAccountCta, Photo, Reveal, Section, SectionHead, TextLink } from "@/components/site/ui";
import { Columns, CtaBand, Faq, PlainHero, Related } from "@/components/site/blocks";
import { FEE_GROUPS } from "@/components/site/Bank";
import { IMG } from "@/lib/images";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/fees")({
  head: () => pageHead("Fees", "The bank's schedule of charges for accounts, transfers, term deposits and cards. One schedule for every client.", "/fees"),
  component: Page,
});

function Page() {
  return (
    <SitePage>
      <PlainHero crumbs={[{ label: "Private Banking", to: "/private-banking" }, { label: "Fees" }]} eyebrow="Schedule of charges" title="One schedule, for every client" lead="Every charge the bank makes is on this page. Charges are stated in US dollars and applied in the base currency of your account.">
        <OpenAccountCta size="lg" variant="navy" />
      </PlainHero>

      <Section tone="white">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-32">
              <Reveal className="group"><Photo img={IMG.ledger} alt="An open ledger with a brass ruler and a fountain pen" className="aspect-[4/3]" /></Reveal>
              <p className="mt-6 text-sm leading-relaxed text-ink-soft">Term deposit rates are not charges. They are shown in your client area and fixed on the day a deposit is opened.</p>
              <TextLink to="/term-deposits" className="mt-6">Term deposits</TextLink>
            </div>
          </div>
          <div className="space-y-16 lg:col-span-8">
            {FEE_GROUPS.map((g) => (
              <Reveal key={g.title}>
                <table className="w-full text-left">
                  <caption className="headline pb-6 text-left text-[2rem]">{g.title}</caption>
                  <thead className="label-caps text-ink-soft">
                    <tr className="border-b border-navy">
                      <th scope="col" className="pb-3 font-medium">Service</th>
                      <th scope="col" className="hidden pb-3 font-medium sm:table-cell">Basis</th>
                      <th scope="col" className="pb-3 text-right font-medium">Charge</th>
                    </tr>
                  </thead>
                  <tbody>
                    {g.rows.map(([service, basis, charge]) => (
                      <tr key={service} className="border-b border-line align-baseline">
                        <th scope="row" className="py-5 pr-6 font-serif text-[1.15rem] font-normal">{service}<span className="mt-1 block font-sans text-[13px] text-ink-soft sm:hidden">{basis}</span></th>
                        <td className="hidden py-5 pr-6 text-[15px] text-ink-soft sm:table-cell">{basis}</td>
                        <td className="num whitespace-nowrap py-5 text-right text-[15px] font-medium">{charge}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Reveal>
            ))}
          </div>
        </div>
      </Section>

      <Section tone="sand">
        <SectionHead eyebrow="How charges are applied" title="Three rules, and no small print beyond them" className="mb-14 md:mb-20" />
        <Columns numbered items={[
          { title: "Stated before you commit", body: "A charge that applies to an instruction is part of the schedule on this page. Nothing is added afterwards." },
          { title: "Applied in your currency", body: "Charges are stated in US dollars and debited in the base currency of your account." },
          { title: "The same for every tier", body: "Silver, Gold, Platinum and Private clients are charged from the same schedule." },
        ]} />
      </Section>

      <Section>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4"><SectionHead eyebrow="Questions" title="Charges in brief" /><TextLink to="/help" className="mt-8">Help centre</TextLink></div>
          <div className="lg:col-span-8">
            <Faq items={[
              ["Is there a charge to open an account?", "No. Opening a current or a numbered account carries no charge."],
              ["When is the maintenance charge taken?", "Monthly, per account, as shown in the schedule. It appears on your statement as its own entry."],
              ["Does the receiving bank charge for a wire I send?", "Other banks in the chain may make their own charges. Those are theirs to set and are not part of this schedule."],
              ["What does closing a term deposit early cost?", "There is no fee. The principal is returned in full and the interest for the term is forfeited."],
              ["Do charges differ by service tier?", "No. One schedule applies to every client."],
            ]} />
          </div>
        </div>
      </Section>

      <Related items={[
        { to: "/account-types", label: "Accounts", title: "Current and numbered accounts" },
        { to: "/term-deposits", label: "Deposits", title: "Term deposits and calculator" },
        { to: "/open-an-account", label: "Become a client", title: "Opening an account" },
      ]} />
      <CtaBand />
    </SitePage>
  );
}

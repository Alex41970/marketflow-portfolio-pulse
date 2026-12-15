import { createFileRoute } from "@tanstack/react-router";
import { SitePage } from "@/components/site/SiteChrome";
import { Eyebrow, OpenAccountCta, Reveal, Section, SectionHead, TextLink } from "@/components/site/ui";
import { Columns, CtaBand, Faq, InsightCard, Related, SpecTable, SplitHero, Steps, SubNav } from "@/components/site/blocks";
import { DepositCalculator } from "@/components/site/DepositCalculator";
import { DepositVignette } from "@/components/site/Vignettes";
import { IMG } from "@/lib/images";
import { insightBySlug } from "@/lib/insights";
import { maturityInterest } from "@/lib/deposits";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/term-deposits")({
  head: () => pageHead("Term Deposits", "Fixed-rate term deposits over three, six, twelve or twenty-four months. Simple interest, paid with your principal at maturity. Includes a calculator.", "/term-deposits"),
  component: Page,
});

const EXAMPLES = [[25_000, 2.5, 3], [50_000, 3.1, 6], [50_000, 3.75, 12], [100_000, 4.2, 24]] as const;
const money = (n: number) => n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function Page() {
  const guide = insightBySlug("how-a-term-deposit-works");
  return (
    <SitePage>
      <SplitHero img={IMG.staircase} alt="A marble spiral staircase with a brass handrail, seen from below" crumbs={[{ label: "Private Banking", to: "/private-banking" }, { label: "Term deposits" }]} eyebrow="Term deposits" title="A fixed rate, and nothing to watch" lead="Place a sum for a set period. The rate is fixed on the day you subscribe and does not move until your deposit matures.">
        <OpenAccountCta size="lg" variant="navy" />
      </SplitHero>
      <SubNav items={[{ id: "how", label: "How it works" }, { id: "calculator", label: "Calculator" }, { id: "maturity", label: "Maturity and early closure" }, { id: "terms", label: "Key terms" }, { id: "questions", label: "Questions" }]} />

      <Section id="how" tone="white">
        <SectionHead eyebrow="How it works" title="Three decisions, made once" lead="A term deposit is the simplest agreement a bank offers. Once it is opened there is nothing further to do until the date it matures." className="mb-16 md:mb-20" />
        <Steps items={[
          { title: "Choose the term", body: "Three, six, twelve or twenty-four months. Choose a date you are confident you will not need the money before." },
          { title: "Confirm the rate", body: "Your client area shows the rate on offer for each term. The rate you confirm is fixed for the life of the deposit." },
          { title: "Receive it back", body: "At maturity your principal and the interest are credited to your current account. Nothing is renewed without your instruction." },
        ]} />
      </Section>

      <Section id="calculator" tone="sand">
        <div className="grid items-start gap-14 lg:grid-cols-12 lg:gap-20">
          <Reveal className="min-w-0 lg:col-span-6">
            <Eyebrow>Calculator</Eyebrow>
            <h2 className="headline mt-6 text-[2.1rem] text-balance md:text-5xl">The arithmetic, in one line</h2>
            <p className="mt-6 max-w-xl text-[17px] leading-[1.7] text-ink-soft">Interest is simple interest for the full term. There is no compounding and no tiering to work out.</p>
            <p className="lead-serif mt-10 border-y border-navy/15 py-8 text-[1.5rem] text-navy md:text-[1.8rem]">Principal × annual rate × <span className="whitespace-nowrap">months ÷ 12</span></p>
            <h3 className="label-caps mt-12 text-gold-ink">Worked examples</h3>
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[420px] text-left text-[15px]">
                <thead className="label-caps text-ink-soft">
                  <tr><th className="pb-3 font-medium">Principal</th><th className="pb-3 font-medium">Rate</th><th className="pb-3 font-medium">Term</th><th className="pb-3 text-right font-medium">Interest</th></tr>
                </thead>
                <tbody className="num">
                  {EXAMPLES.map(([p, r, t]) => (
                    <tr key={`${p}-${t}`} className="border-t border-navy/15">
                      <td className="py-4">{money(p)}</td><td className="py-4">{r.toFixed(2)}%</td><td className="py-4">{t} months</td><td className="py-4 text-right font-medium">{money(maturityInterest(p, r, t))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-ink-soft">Rates in these examples are for illustration. The rates on offer are shown in your client area.</p>
          </Reveal>
          <Reveal delay={140} className="min-w-0 lg:sticky lg:top-36 lg:col-span-6 lg:pl-6">
            <DepositCalculator />
          </Reveal>
        </div>
      </Section>

      <Section id="maturity">
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-20">
          <div className="lg:col-span-7">
            <SectionHead eyebrow="Maturity and early closure" title="Two ways a deposit ends" className="mb-12" />
            <Columns items={[
              { label: "At maturity", title: "Principal and interest", body: "On the maturity date both are credited to your current account, in the currency of the deposit. To place the funds again, open a new deposit at the rate then on offer." },
              { label: "Before maturity", title: "Principal only", body: "You may close a deposit early at any time. Your principal is returned in full to your current account, and the interest for the term is forfeited." },
            ]} />
          </div>
          <Reveal delay={120} className="lg:col-span-5">
            <figure><DepositVignette /><figcaption className="mt-4 text-xs text-ink-soft">How a deposit appears in your client area. Figures are examples.</figcaption></figure>
          </Reveal>
        </div>
      </Section>

      <Section id="terms" tone="white">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4"><SectionHead eyebrow="Key terms" title="The whole agreement, on one page" /><TextLink to="/fees" className="mt-8">Schedule of charges</TextLink></div>
          <div className="lg:col-span-8">
            <SpecTable rows={[
              ["Terms offered", "Three, six, twelve and twenty-four months"],
              ["Rate", "Annual, fixed on the day the deposit is opened. Current rates are shown in your client area"],
              ["Interest", "Simple interest for the full term, paid once, at maturity"],
              ["Currency", "The base currency of your account. No conversion takes place"],
              ["Funding", "From your available balance: the booked balance less transfers awaiting release"],
              ["At maturity", "Principal and interest are credited to your current account"],
              ["Early closure", "Principal returned in full; interest forfeited"],
              ["Renewal", "None without your instruction"],
            ]} />
          </div>
        </div>
      </Section>

      <Section id="questions">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4"><SectionHead eyebrow="Questions" title="Term deposits in brief" /></div>
          <div className="lg:col-span-8">
            <Faq items={[
              ["Where do I see the current rates?", "In your client area, under Term Deposits. The rate for each term is shown before you confirm."],
              ["Can the rate change after I subscribe?", "No. The rate you confirm is fixed until the deposit matures, whatever happens to rates in the meantime."],
              ["Is interest paid monthly?", "No. Interest is paid once, at maturity, together with your principal."],
              ["What happens if I need the money early?", "Close the deposit from your client area. Your principal returns to your current account in full and the interest is forfeited."],
              ["Can I hold several deposits at once?", "Yes. Each is opened separately from your available balance and has its own term and maturity date."],
              ["Does a deposit renew automatically?", "No. At maturity the funds return to your current account and stay there until you decide otherwise."],
            ]} />
          </div>
        </div>
      </Section>

      {guide && (
        <Section tone="white">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4"><Eyebrow>Further reading</Eyebrow><p className="lead-serif mt-6 text-[1.6rem] text-navy">The same subject at more length, with the arithmetic worked through.</p></div>
            <div className="lg:col-span-8"><InsightCard a={guide} large /></div>
          </div>
        </Section>
      )}

      <Related items={[
        { to: "/account-types", label: "Accounts", title: "Current and numbered accounts" },
        { to: "/online-banking", label: "Client area", title: "Online banking" },
        { to: "/open-an-account", label: "Become a client", title: "Opening an account" },
      ]} />
      <CtaBand img={IMG.hourglass} />
    </SitePage>
  );
}

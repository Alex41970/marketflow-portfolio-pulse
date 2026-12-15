import { createFileRoute } from "@tanstack/react-router";
import { SitePage } from "@/components/site/SiteChrome";
import { Cta, Eyebrow, OpenAccountCta, Section, SectionHead, TextLink } from "@/components/site/ui";
import { CtaBand, Figures, HairlineList, ImageHero, InsightCard, QuoteBand, Related, SplitFeature, Statement, SubNav } from "@/components/site/blocks";
import { IMG } from "@/lib/images";
import { insightBySlug } from "@/lib/insights";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/why-panama")({
  head: () => pageHead("Why Panama", "A dollar economy since 1904, a canal between two oceans, New York's business hours and a banking centre built for clients from abroad.", "/why-panama"),
  component: Page,
});

function Page() {
  const guide = insightBySlug("the-dollar-and-the-balboa");
  return (
    <SitePage overlay>
      <ImageHero img={IMG.bayDusk} crumbs={[{ label: "Why Panama" }]} eyebrow="Why Panama" title={<>A dollar economy at the crossing of <em className="text-gold-soft">two oceans</em></>} lead="For more than a century Panama has been where the trade of the Americas changes hands. That history is why it suits clients whose affairs do not stop at one border.">
        <OpenAccountCta size="lg" />
        <Cta to="/international-clients" variant="light" size="lg" arrow={false}>Banking from abroad</Cta>
      </ImageHero>
      <SubNav items={[{ id: "figures", label: "In four figures" }, { id: "dollar", label: "The dollar" }, { id: "crossing", label: "The crossing" }, { id: "hours", label: "The hours" }, { id: "centre", label: "The banking centre" }, { id: "plainly", label: "Said plainly" }]} />

      <Section id="figures">
        <Statement eyebrow="In four figures">
          A country a little larger than Ireland, with the dollar as its money and a canal through its middle. Four numbers explain most of what follows.
        </Statement>
        <Figures className="mt-20 md:mt-28" items={[
          { value: "1904", label: "The year the US dollar became legal tender in Panama" },
          { value: "1 : 1", label: "The balboa's fixed parity with the dollar, unchanged since" },
          { value: "1914", label: "The year the canal opened, joining the Atlantic to the Pacific" },
          { value: "UTC−5", label: "Panama's time all year: the business day of New York" },
        ]} />
      </Section>

      <Section id="dollar" tone="white">
        <SplitFeature tall img={IMG.cascoViejo} alt="A sunlit street in Panama City's colonial old quarter" eyebrow="The dollar" title="Money that needs no translation" body={[
          "Shortly after independence, Panama adopted the US dollar as legal tender and set its own unit, the balboa, at par with it. Prices are written in balboas and paid in dollars; the two are the same amount.",
          "Panama mints balboa coins, but the paper money in circulation is the dollar. With no paper currency of its own, the country has no exchange rate against the dollar to defend or to lose.",
          "For a client this means something simple. A dollar sent to Panama arrives as a dollar and stays one.",
        ]} bullets={["No local currency between your funds and the world", "Accounts also offered in balboas and in euros", "Amounts are never converted inside your account"]}>
          <TextLink to="/account-types">Accounts and currencies</TextLink>
        </SplitFeature>
      </Section>

      <Section id="crossing">
        <SplitFeature reverse img={IMG.canal} alt="A cargo ship passing through the Panama Canal at dawn" eyebrow="The crossing" title="Where the trade of two oceans meets" body={[
          "The canal opened in 1914 and has been enlarged since to take the largest ships of the present day. A considerable share of the goods that move between Asia, the Americas and Europe passes through it.",
          "Trade brings the things trade needs: shipping agents, insurers, lawyers, and banks that are used to payments arriving from, and leaving for, every part of the world.",
        ]} bullets={["A century of handling international payments", "Direct air links across the Americas and to Europe", "Spanish in daily life, English in business"]} />
      </Section>

      <Section id="hours" tone="sand">
        <SplitFeature img={IMG.bridge} alt="A bridge over the entrance to the canal at sunrise" eyebrow="The hours" title="The business day of the Americas" body={[
          "Panama keeps UTC−5 throughout the year and does not change its clocks. In winter that is New York's time exactly; in summer it is one hour behind.",
          "A payment instruction given in the morning in Panama meets the dollar's home market on the same day. For clients in Europe, the afternoon overlaps with Panama's morning.",
        ]} bullets={["No daylight-saving changes to remember", "The same working day as the dollar's clearing banks", "A morning overlap with European afternoons"]} />
      </Section>

      <Section id="centre" tone="white">
        <SplitFeature reverse tall img={IMG.district} alt="Office towers in Panama City's banking district, framed by palms" eyebrow="The banking centre" title="Organised around clients from abroad" body={[
          "Panama has been an international banking centre since 1970. Banks here have long served clients who live elsewhere, and the habits that requires, from verifying foreign documents to routing payments through several countries, are ordinary work.",
          "The city that grew up around it is the one in the photograph: a modern financial district facing the Pacific, a few minutes from the old quarter where the city began.",
        ]}>
          <TextLink to="/about">About the bank</TextLink>
        </SplitFeature>
      </Section>

      <Section id="plainly" tone="navy">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-20">
          <div className="lg:col-span-5">
            <SectionHead dark eyebrow="Said plainly" title="What Panama is, and what it is not" />
            <p className="mt-6 text-[17px] leading-[1.7] text-navy-muted">An account here is a sensible arrangement for an international life. It is not a hiding place, and a bank worth trusting says so before you ask.</p>
          </div>
          <div className="lg:col-span-7">
            <HairlineList dark items={[
              "Every client is identified and their documents verified before an account is opened",
              "Discretion governs who sees your file inside the bank. It does not override the law",
              "Where the bank is required to report or to share information, it does so",
              "Your tax obligations in the country where you live remain your own",
              "The bank does not give tax or legal advice. Take your own before you decide",
            ]} />
          </div>
        </div>
      </Section>

      {guide && (
        <Section>
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4"><Eyebrow>Further reading</Eyebrow><p className="lead-serif mt-6 text-[1.6rem] text-navy">How two currencies of the same value work side by side, and what to choose for your account.</p></div>
            <div className="lg:col-span-8"><InsightCard a={guide} large /></div>
          </div>
        </Section>
      )}

      <QuoteBand img={IMG.heroBay} quote="A dollar sent to Panama arrives as a dollar, and stays one." cite="The jurisdiction, in a sentence" />

      <Related items={[
        { to: "/international-clients", label: "International clients", title: "Banking from wherever you are" },
        { to: "/account-types", label: "Accounts", title: "Dollars, balboas or euros" },
        { to: "/open-an-account", label: "Become a client", title: "Opening an account" },
      ]} />
      <CtaBand />
    </SitePage>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { SitePage } from "@/components/site/SiteChrome";
import { Cta, OpenAccountCta, Section, SectionHead, TextLink } from "@/components/site/ui";
import { Columns, CtaBand, Faq, ImageHero, Related, SplitFeature, Statement, Steps, SubNav } from "@/components/site/blocks";
import { IMG } from "@/lib/images";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/individuals")({
  head: () => pageHead("Individuals and Families", "A private account in dollars, balboas or euros for individuals and families: savings held apart from the day-to-day, fixed-term deposits and a named banker.", "/individuals"),
  component: Page,
});

function Page() {
  return (
    <SitePage overlay>
      <ImageHero img={IMG.family} position="object-[50%_35%]" crumbs={[{ label: "Who we serve" }, { label: "Individuals and families" }]} eyebrow="Individuals and families" title={<>A calm home for what you have <em className="text-gold-soft">set aside</em></>} lead="For people who want part of their savings held in a reserve currency, in a stable place, with someone to write to when something needs doing.">
        <OpenAccountCta size="lg" />
        <Cta to="/private-banking" variant="light" size="lg" arrow={false}>How the relationship works</Cta>
      </ImageHero>
      <SubNav items={[{ id: "why", label: "Why clients come" }, { id: "uses", label: "What it is used for" }, { id: "family", label: "Families" }, { id: "start", label: "Getting started" }, { id: "questions", label: "Questions" }]} />

      <Section id="why">
        <Statement eyebrow="Why clients come">
          Private savings rarely need to be clever. They need to be safe, reachable when wanted, and looked after by someone who remembers what was agreed.
        </Statement>
        <div className="mt-20 md:mt-28">
          <SplitFeature tall img={IMG.palmShadow} alt="Palm shadows on a plaster wall beside a tall wooden door" eyebrow="Apart from the day-to-day" title="Money you do not intend to spend this year" body={[
            "Most clients keep their everyday banking where they live. What they hold with us is the part they wish to keep separate: a reserve in dollars or euros, away from daily spending and local circumstances.",
            "The account does a small number of things, and you can see all of them at a glance.",
          ]} bullets={["A base currency of your choosing: dollars, balboas or euros", "Balances that are never converted inside the account", "Wires released by the bank, with larger ones held for approval"]} />
        </div>
      </Section>

      <Section id="uses" tone="white">
        <SectionHead eyebrow="What it is used for" title="Four ordinary purposes" lead="There is nothing exotic about a private account. These are the reasons clients give." className="mb-14 md:mb-20" />
        <Columns numbered items={[
          { title: "A reserve in a hard currency", body: "Savings held in dollars or euros, independent of the currency you earn and spend in." },
          { title: "Income from abroad", body: "A place to receive payments from other countries without converting them on arrival." },
          { title: "A sum set aside for a date", body: "A term deposit for money you know you will need in six months, a year or two." },
          { title: "Commitments elsewhere", body: "Regular payments to people and institutions abroad, made to beneficiaries you have saved once." },
        ]} />
      </Section>

      <Section id="family" tone="sand">
        <SplitFeature reverse img={IMG.lounge} alt="A quiet client lounge with rattan armchairs" eyebrow="Families" title="When more than one of you banks with us" body={[
          "Each account is held in one person's name and opened by that person. Where several members of a family are clients, tell the bank, so that your files can be read together when you wish them to be.",
          "Parents often open an account first and introduce the next generation when the time is right.",
        ]}>
          <TextLink to="/contact">Write to the bank</TextLink>
        </SplitFeature>
      </Section>

      <Section>
        <SplitFeature img={IMG.hourglass} alt="A brass hourglass on a windowsill above the sea" eyebrow="Term deposits" title="For the sum you will not touch" body="Place it for three months or for two years at a rate fixed on the day you subscribe. At maturity your principal and the interest return to your account, and nothing is renewed without your say-so.">
          <TextLink to="/term-deposits">Term deposits and calculator</TextLink>
        </SplitFeature>
      </Section>

      <Section id="start" tone="white">
        <div className="mb-16 flex flex-col justify-between gap-8 md:mb-20 md:flex-row md:items-end">
          <SectionHead eyebrow="Getting started" title="Three steps from here" />
          <TextLink to="/open-an-account" className="shrink-0">What to prepare</TextLink>
        </div>
        <Steps items={[
          { title: "Register", body: "Your details, your country and tax residence, then the account type and currency. A few minutes." },
          { title: "Verify", body: "A passport, a utility bill and proof of residence, uploaded in your client area and reviewed by the bank." },
          { title: "Fund", body: "A wire from your existing bank, using the instructions shown in your client area." },
        ]} />
      </Section>

      <Section id="questions">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4"><SectionHead eyebrow="Questions" title="For individuals" /><TextLink to="/help" className="mt-8">Help centre</TextLink></div>
          <div className="lg:col-span-8">
            <Faq items={[
              ["Do I need to live in Panama?", "No. Registration and verification are completed online, and many clients live elsewhere."],
              ["Which currency should I choose?", "The one in which you expect to receive and make payments. If your affairs are in dollars, hold dollars. The base currency is set when the account is opened."],
              ["How do I put money into the account?", "By wire from your existing bank, using the instructions shown under Transfers, Add funds. Your account is credited once the payment is confirmed."],
              ["How do I take money out?", "Send an outgoing wire to a saved beneficiary. The bank releases it after its checks; wires above 10,000 are held for approval first."],
              ["Can I also open an account for my company?", "Yes. Register separately and choose Business. Many clients keep private and company money in separate accounts."],
            ]} />
          </div>
        </div>
      </Section>

      <Related title="Who we serve" items={[
        { to: "/business", label: "Entrepreneurs and companies", title: "An account for trade" },
        { to: "/international-clients", label: "International clients", title: "Banking from wherever you are" },
        { to: "/why-panama", label: "The jurisdiction", title: "Why clients choose Panama" },
      ]} />
      <CtaBand />
    </SitePage>
  );
}

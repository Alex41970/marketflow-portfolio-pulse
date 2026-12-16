import { createFileRoute } from "@tanstack/react-router";
import { SitePage } from "@/components/site/SiteChrome";
import { Cta, Eyebrow, OpenAccountCta, Reveal, Section, SectionHead, TextLink } from "@/components/site/ui";
import { Columns, CtaBand, Faq, ImageCards, ImageHero, Related, SplitFeature, Statement, SubNav } from "@/components/site/blocks";
import { IMG } from "@/lib/images";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/private-banking")({
  head: () => pageHead("Private Banking", "One relationship, one banker, one file: accounts in three currencies, term deposits and a tiered private banking service from Panama City.", "/private-banking"),
  component: Page,
});

const TIERS = [
  { name: "Silver", label: "Where every relationship begins", body: "The full offering from the first day: your account, wires, term deposits and the client area, with a banker assigned to your file." },
  { name: "Gold", label: "An established relationship", body: "For clients whose banking with us has become regular. Your banker knows the pattern of your affairs and plans around it." },
  { name: "Platinum", label: "A broader mandate", body: "For clients who keep the larger part of their liquid funds with the bank and expect closer, more frequent contact." },
  { name: "Private", label: "By arrangement", body: "For the bank's widest relationships, agreed individually with the client and reviewed with them in person." },
];

function Page() {
  return (
    <SitePage overlay>
      <ImageHero img={IMG.bankerMeeting} position="object-[60%_center]" crumbs={[{ label: "Private Banking" }]} eyebrow="Private Banking" title={<>One relationship. One banker. <em className="text-gold-soft">One file.</em></>} lead="Accounts for individuals and for companies, held in dollars, balboas or euros, with a named banker who is responsible for everything that concerns you.">
        <OpenAccountCta size="lg" />
        <Cta to="/contact" variant="light" size="lg" arrow={false}>Speak with the bank</Cta>
      </ImageHero>
      <SubNav items={[{ id: "relationship", label: "The relationship" }, { id: "included", label: "What is included" }, { id: "tiers", label: "Service tiers" }, { id: "principles", label: "How we work" }, { id: "questions", label: "Questions" }]} />

      <Section id="relationship">
        <Statement eyebrow="The relationship">
          Most banks are organised around products. A private bank is organised around the client: one person knows your affairs, takes your instructions and answers when something needs attention.
        </Statement>
        <div className="mt-20 md:mt-28">
          <SplitFeature tall img={IMG.bankerPortrait} alt="A private banker standing by a window" eyebrow="Your banker" title="Someone who knows the file before you call" body={[
            "From the day your account is opened, one banker follows it. They review your documents with the bank's team, release your transfers, and are the person you write to.",
            "You do not explain yourself twice. When your circumstances change, the banker who hears it is the one who acts on it.",
          ]} bullets={["A single point of contact for every instruction", "Transfers released by a person, not a queue", "Charges and rates stated before you commit"]} />
        </div>
      </Section>

      <Section id="included" tone="white">
        <SectionHead eyebrow="What is included" title="Three services, one registration" lead="Every client has access to the same offering. Nothing here is sold separately or unlocked later." className="mb-14 md:mb-20" />
        <ImageCards items={[
          { to: "/account-types", img: IMG.desk, label: "Accounts", title: "Current and numbered accounts", body: "Held in US dollars, balboas or euros. Wires in and out, monthly statements, and an account identifier issued at registration." },
          { to: "/term-deposits", img: IMG.staircase, label: "Deposits", title: "Term deposits at a fixed rate", body: "Three, six, twelve or twenty-four months. The rate is set on the day you subscribe; interest is paid at maturity." },
          { to: "/online-banking", img: IMG.cafePhone, label: "Client area", title: "Online banking that tells you where things stand", body: "Transfers, beneficiaries, statements, cards and documents, with the status of every instruction in plain view." },
        ]} />
      </Section>

      <Section id="tiers" tone="sand">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionHead eyebrow="Service tiers" title="Four tiers, one standard" />
            <p className="mt-6 text-[17px] leading-[1.7] text-ink-soft">Every client is assigned a tier by the bank. It reflects the scope of the relationship, not the quality of the service, and it is shown in your client area.</p>
            <p className="mt-5 text-sm leading-relaxed text-ink-soft">The schedule of charges is the same for every tier.</p>
            <TextLink to="/fees" className="mt-8">Schedule of charges</TextLink>
          </div>
          <ol className="lg:col-span-8">
            {TIERS.map((t, i) => (
              <li key={t.name}>
                <Reveal delay={i * 80} className="grid gap-3 border-t border-navy/15 py-8 md:grid-cols-[4rem_13rem_minmax(0,1fr)] md:gap-8 md:py-10">
                  <span className="num label-caps pt-3 text-gold-ink">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3 className="display text-5xl">{t.name}</h3>
                    <p className="label-caps mt-3 text-ink-soft">{t.label}</p>
                  </div>
                  <p className="text-[15px] leading-[1.75] text-ink-soft md:pt-3">{t.body}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      <Section id="principles" tone="navy">
        <SectionHead dark eyebrow="How we work" title="Four habits we do not relax" className="mb-14 md:mb-20" />
        <Columns dark numbered items={[
          { title: "Discretion", body: "Your affairs are discussed with you. Inside the bank, a file is seen by those who need to see it." },
          { title: "Clarity", body: "Balances, charges and the status of each instruction are plain to see, without a call to ask." },
          { title: "Prudence", body: "Every outgoing wire is checked before it leaves. Larger wires are held for a second approval." },
          { title: "Continuity", body: "The same banker follows your file, so the history of the relationship is not lost at each contact." },
        ]} />
      </Section>

      <Section>
        <SplitFeature reverse img={IMG.lounge} alt="A quiet client lounge with rattan armchairs and louvred shutters" eyebrow="Personal and business" title="In your own name, or for a company you represent" body={[
          "An account may be opened by an individual or in the name of a company. The choice is made at registration, and the same client area serves both.",
          "Families and business owners often hold one of each: private savings kept apart from the money a company works with.",
        ]}>
          <TextLink to="/individuals">Individuals and families</TextLink>
          <TextLink to="/business">Entrepreneurs and companies</TextLink>
        </SplitFeature>
      </Section>

      <Section id="questions" tone="white">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4"><SectionHead eyebrow="Questions" title="Private banking in brief" /><TextLink to="/help" className="mt-8">Help center</TextLink></div>
          <div className="lg:col-span-8">
            <Faq items={[
              ["Who can become a client?", "Individuals and companies. You register online, the bank reviews your documents, and your account is opened subject to that review."],
              ["How is my tier decided?", "The bank assigns it. Every relationship begins at Silver; the tier is reviewed as the relationship develops and is always visible in your client area."],
              ["Does a higher tier cost more?", "No. One schedule of charges applies to every client."],
              ["Can I hold more than one currency?", "Each account has one base currency, chosen at registration: US dollars, Panamanian balboas or euros. Amounts are not converted inside the account."],
              ["How do I reach my banker?", "Write through the contact form from the email address registered with the bank. Existing clients are answered by the team responsible for their file."],
            ]} />
          </div>
        </div>
      </Section>

      <Related items={[
        { to: "/account-types", label: "Accounts", title: "Current and numbered accounts" },
        { to: "/open-an-account", label: "Become a client", title: "What to prepare before you register" },
        { to: "/why-panama", label: "The jurisdiction", title: "Why clients choose Panama" },
      ]} />
      <CtaBand />
    </SitePage>
  );
}

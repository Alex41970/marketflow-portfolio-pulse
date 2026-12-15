import { createFileRoute } from "@tanstack/react-router";
import { SitePage } from "@/components/site/SiteChrome";
import { Cta, OpenAccountCta, Section, SectionHead, TextLink } from "@/components/site/ui";
import { Columns, CtaBand, ImageHero, QuoteBand, Related, SplitFeature, Statement, Steps, SubNav } from "@/components/site/blocks";
import { useBrand } from "@/lib/useBrand";
import { IMG } from "@/lib/images";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/about")({
  head: () => pageHead("About the Bank", "A private bank in Panama City with a deliberately short offering: accounts, term deposits and the means to move money across borders, run by people who answer for each file.", "/about"),
  component: Page,
});

function Page() {
  const b = useBrand();
  return (
    <SitePage overlay>
      <ImageHero img={IMG.lobby} crumbs={[{ label: "The Bank", to: "/about" }, { label: "About" }]} eyebrow="About the bank" title={<>A private bank, deliberately <em className="text-gold-soft">small in what it offers</em></>} lead={`${b.name} serves individuals and companies who want their banking handled with discretion, without delay, and by someone who knows their name.`}>
        <OpenAccountCta size="lg" />
        <Cta to="/contact" variant="light" size="lg" arrow={false}>Write to the bank</Cta>
      </ImageHero>
      <SubNav items={[{ id: "approach", label: "Our approach" }, { id: "principles", label: "Principles" }, { id: "file", label: "How a file is handled" }, { id: "where", label: "Where we are" }]} />

      <Section id="approach">
        <Statement eyebrow="Our approach">
          We keep the list of what we do short on purpose. Accounts, term deposits, and the means to move money across borders. What matters is how they are run.
        </Statement>
        <div className="mt-20 md:mt-28">
          <SplitFeature img={IMG.bankerMeeting} alt="A banker and a client in conversation across a table" eyebrow="People, not departments" title="Someone answers for every file" body={[
            "A client of the bank is known to a person, not routed through a menu. That person reviews the documents, releases the transfers and is the one who replies when the client writes.",
            "It is an old-fashioned way to run a bank. We have found nothing that works better.",
          ]} bullets={["Accounts in US dollars, Panamanian balboas and euros", "A banker responsible for each relationship", "One schedule of charges, stated in advance"]}>
            <TextLink to="/private-banking">Private banking</TextLink>
          </SplitFeature>
        </div>
      </Section>

      <Section id="principles" tone="navy">
        <SectionHead dark eyebrow="Principles" title="What we hold to" lead="Four habits, none of them remarkable on their own. Kept together, every day, they are the whole of the service." className="mb-14 md:mb-20" />
        <Columns dark numbered items={[
          { title: "Discretion", body: "Client affairs are discussed with the client. Inside the bank, a file is seen by those who need to see it and by no one else." },
          { title: "Clarity", body: "Balances, charges and the status of every instruction are plain to see. A client should never have to ask where something stands." },
          { title: "Prudence", body: "Instructions are checked before funds move. We would rather be a day slower than wrong." },
          { title: "Continuity", body: "The same banker follows the file. What was agreed last year is remembered this year." },
        ]} />
      </Section>

      <Section id="file" tone="white">
        <SectionHead eyebrow="How a file is handled" title="From a first enquiry to a standing relationship" className="mb-16 md:mb-20" />
        <Steps items={[
          { title: "It is read", body: "Each registration is read by a person. The details you give and the documents you upload are reviewed together, not ticked off a list." },
          { title: "It is decided", body: "Documents are approved or sent back with a reason. Where something is unclear the bank asks, rather than guessing or declining in silence." },
          { title: "It is kept", body: "Every action the bank takes on your account is recorded with its author and its reason, so the history of the file is never in doubt." },
        ]} />
        <div className="mt-16"><TextLink to="/security">How your account is protected</TextLink></div>
      </Section>

      <Section id="where" tone="sand">
        <SplitFeature reverse tall img={IMG.district} alt="Office towers in Panama City's banking district, framed by palms" eyebrow="Where we are" title="Panama City, between the old quarter and the Pacific" body={[
          "The bank is headquartered in Panama City, in a country that has used the dollar for more than a century and has served clients from abroad for most of that time.",
          "Panama keeps UTC−5 all year. If you write in the morning from the Americas or in the afternoon from Europe, you reach us during our working day.",
        ]}>
          <TextLink to="/why-panama">Why Panama</TextLink>
          <TextLink to="/contact">Contact</TextLink>
        </SplitFeature>
      </Section>

      <QuoteBand quote="We would rather be a day slower than wrong." cite="Prudence, as we practise it" />

      <Related title="The Bank" items={[
        { to: "/security", label: "Security", title: "How your account is protected" },
        { to: "/insights", label: "Insights", title: "Guides to banking across borders" },
        { to: "/fees", label: "Charges", title: "Schedule of charges" },
      ]} />
      <CtaBand />
    </SitePage>
  );
}

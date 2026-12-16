import { createFileRoute } from "@tanstack/react-router";
import { SitePage } from "@/components/site/SiteChrome";
import { Cta, OpenAccountCta, Section, SectionHead, TextLink } from "@/components/site/ui";
import { Checklist, Columns, CtaBand, Faq, ImageHero, Related, SplitFeature, Statement, SubNav } from "@/components/site/blocks";
import { IMG } from "@/lib/images";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/business")({
  head: () => pageHead("Entrepreneurs and Companies", "A dollar account in Panama for owners and companies trading across the Americas: saved beneficiaries, wires checked before release, statements for the books.", "/business"),
  component: Page,
});

function Page() {
  return (
    <SitePage overlay>
      <ImageHero img={IMG.entrepreneur} position="object-[60%_30%]" crumbs={[{ label: "Who we serve" }, { label: "Entrepreneurs and companies" }]} eyebrow="Entrepreneurs and companies" title={<>An account for the <em className="text-gold-soft">business of trade</em></>} lead="For owners and companies that buy and sell across borders and want their dollars held where the trade of the Americas passes.">
        <OpenAccountCta size="lg" />
        <Cta to="/contact" variant="light" size="lg" arrow={false}>Speak with the bank</Cta>
      </ImageHero>
      <SubNav items={[{ id: "why", label: "Why a company banks here" }, { id: "working", label: "The working account" }, { id: "opening", label: "Opening for a company" }, { id: "questions", label: "Questions" }]} />

      <Section id="why">
        <Statement eyebrow="Why a company banks here">
          A trading business needs three things from its bank: dollars it can rely on, payments that arrive where they were sent, and a record its accountant can read.
        </Statement>
        <div className="mt-20 md:mt-28">
          <SplitFeature img={IMG.bridge} alt="A ship passing under a bridge at the entrance to the canal at sunrise" eyebrow="Dollars, without a detour" title="Receive and pay in the currency of the trade" body={[
            "Panama's own money is the dollar. A dollar received into your account is a dollar held: there is no local currency for it to pass through and no rate to watch.",
            "Suppliers are paid from the same balance, to beneficiaries you have saved once and checked once.",
          ]} bullets={["Accounts in US dollars, balboas or euros", "No conversion inside the account", "The same business hours as New York"]}>
            <TextLink to="/why-panama">Why Panama</TextLink>
          </SplitFeature>
        </div>
      </Section>

      <Section id="working" tone="white">
        <SectionHead eyebrow="The working account" title="Built for the routine of paying and being paid" className="mb-14 md:mb-20" />
        <Columns numbered items={[
          { title: "Saved beneficiaries", body: "Enter a supplier's details once. Every later payment reuses them, which removes the commonest cause of a returned wire." },
          { title: "Checked before release", body: "Each outgoing wire is released by the bank. Wires above 10,000 are held for approval, a second pair of eyes on larger sums." },
          { title: "Statements for the books", body: "A statement for every month, ready to print, with a CSV export your accountant can load directly." },
          { title: "Idle balances put to work", body: "Cash you will not need for a quarter or a year can be placed on term deposit at a fixed rate." },
        ]} />
        <div className="mt-14 flex flex-wrap gap-x-10 gap-y-4">
          <TextLink to="/online-banking">Tour the client area</TextLink>
          <TextLink to="/term-deposits">Term deposits</TextLink>
        </div>
      </Section>

      <Section id="opening" tone="sand">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-20">
          <div className="lg:col-span-5">
            <SectionHead eyebrow="Opening for a company" title="Registered by the person who represents it" />
            <p className="mt-6 text-[17px] leading-[1.7] text-ink-soft">Choose Business at the second step of registration. The person who registers acts for the company and is the one the bank verifies first.</p>
            <p className="mt-5 text-[17px] leading-[1.7] text-ink-soft">Because a company has owners and officers of its own, the bank will usually ask for more than it asks of an individual. Your banker tells you exactly what applies.</p>
            <TextLink to="/open-an-account" className="mt-9">The full opening process</TextLink>
          </div>
          <div className="lg:col-span-7">
            <Checklist items={[
              { title: "The representative's passport", body: "The photograph page, in colour and in date, uploaded in the client area." },
              { title: "Proof of the representative's address", body: "A utility bill and a proof of residence showing the same name and address." },
              { title: "The company's own documents", body: "Typically those showing that the company exists, who owns it and who may act for it. The bank will tell you which it needs and how to send them." },
              { title: "A short description of the business", body: "What the company does, where it trades and the kind of payments the account will see, so that your transfers are not questioned later." },
            ]} />
          </div>
        </div>
      </Section>

      <Section>
        <SplitFeature reverse img={IMG.signing} alt="A hand signing a document with a fountain pen" eyebrow="Owner and company" title="Two accounts, kept apart" body="Many owners hold a private account alongside the company's. Money the business works with stays in one; what you have taken out of it rests in the other. Each has its own statements and its own history.">
          <TextLink to="/individuals">Individuals and families</TextLink>
        </SplitFeature>
      </Section>

      <Section id="questions" tone="white">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4"><SectionHead eyebrow="Questions" title="For companies" /><TextLink to="/help" className="mt-8">Help center</TextLink></div>
          <div className="lg:col-span-8">
            <Faq items={[
              ["Does the company need to be Panamanian?", "No. Tell the bank where the company is established when you write or register, and it will explain what it needs."],
              ["Who can register for a company?", "Someone entitled to act for it. That person is verified first, and the bank may then ask about the company's owners and officers."],
              ["Why was my wire held?", "Wires above 10,000 are held for approval before release. Your available balance already reflects the amount, so nothing further is needed from you unless the bank asks."],
              ["Can my accountant see the statements?", "Statements can be printed or exported as CSV from the client area and passed to whoever keeps your books."],
              ["What does the account cost?", "The same schedule of charges applies to every client, personal or business."],
            ]} />
          </div>
        </div>
      </Section>

      <Related title="Who we serve" items={[
        { to: "/individuals", label: "Individuals and families", title: "A calm home for savings" },
        { to: "/international-clients", label: "International clients", title: "Banking from wherever you are" },
        { to: "/fees", label: "Charges", title: "Schedule of charges" },
      ]} />
      <CtaBand img={IMG.canal} />
    </SitePage>
  );
}

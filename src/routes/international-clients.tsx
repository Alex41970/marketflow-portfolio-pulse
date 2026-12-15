import { createFileRoute } from "@tanstack/react-router";
import { SitePage } from "@/components/site/SiteChrome";
import { Cta, OpenAccountCta, Section, SectionHead, TextLink } from "@/components/site/ui";
import { Columns, CtaBand, Faq, HairlineList, ImageHero, Related, SplitFeature, Statement, Steps, SubNav } from "@/components/site/blocks";
import { IMG } from "@/lib/images";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/international-clients")({
  head: () => pageHead("International Clients", "Open and run an account in Panama while living elsewhere: online registration and verification, wires in dollars or euros, and a client area that shows where everything stands.", "/international-clients"),
  component: Page,
});

function Page() {
  return (
    <SitePage overlay>
      <ImageHero img={IMG.traveller} position="object-[60%_40%]" crumbs={[{ label: "Who we serve" }, { label: "International clients" }]} eyebrow="International clients" title={<>Banking in Panama, from <em className="text-gold-soft">wherever you live</em></>} lead="You do not need to be resident, and you do not need to travel. The account is opened, verified and run online, with a banker at the other end.">
        <OpenAccountCta size="lg" />
        <Cta to="/why-panama" variant="light" size="lg" arrow={false}>Why Panama</Cta>
      </ImageHero>
      <SubNav items={[{ id: "distance", label: "At a distance" }, { id: "process", label: "From abroad, step by step" }, { id: "practical", label: "Practical matters" }, { id: "responsibility", label: "Your responsibilities" }, { id: "questions", label: "Questions" }]} />

      <Section id="distance">
        <Statement eyebrow="At a distance">
          A bank you never visit has to be clearer than one you can walk into. Everything you would ask at a counter, your client area answers on the screen.
        </Statement>
        <div className="mt-20 md:mt-28">
          <SplitFeature img={IMG.cafePhone} alt="A person holding a telephone at a café table by the sea" eyebrow="Run entirely online" title="What is booked, what is available, what is waiting" body={[
            "Every transfer carries a status from the moment you give the instruction. Every document shows whether it has been approved. Nothing depends on a telephone call across time zones.",
            "When you do need a person, you write to the bank and the team responsible for your file replies.",
          ]} bullets={["Registration and verification completed online", "The status of each instruction always visible", "Statements to print or export wherever you are"]}>
            <TextLink to="/online-banking">Tour the client area</TextLink>
          </SplitFeature>
        </div>
      </Section>

      <Section id="process" tone="white">
        <SectionHead eyebrow="From abroad, step by step" title="No branch, no courier, no notary's stamp to begin" className="mb-16 md:mb-20" />
        <Steps items={[
          { title: "Register online", body: "Give your details, your country of residence and your tax residence, then choose the account type and its currency." },
          { title: "Upload your documents", body: "A passport, a utility bill and proof of residence, photographed or scanned. The bank reviews each and tells you if one needs replacing." },
          { title: "Send your first wire", body: "From your bank at home, using the instructions shown in your client area. Your account is credited once the payment is confirmed." },
        ]} />
      </Section>

      <Section id="practical" tone="sand">
        <SectionHead eyebrow="Practical matters" title="Four things clients abroad ask first" className="mb-14 md:mb-20" />
        <Columns numbered items={[
          { title: "Hours", body: "Panama keeps UTC−5 all year. Instructions given outside the bank's day are dealt with on the next one." },
          { title: "Currency", body: "Hold dollars, balboas or euros. The account keeps to its base currency; nothing is converted inside it." },
          { title: "Documents", body: "Upload the documents you hold in your own country. If the bank needs a translation or something further, it says so on the document." },
          { title: "Language", body: "The client area and the bank's correspondence are in English." },
        ]} />
      </Section>

      <Section id="responsibility" tone="navy">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-20">
          <div className="lg:col-span-5">
            <SectionHead dark eyebrow="Your responsibilities" title="An account abroad is not an account out of sight" />
            <p className="mt-6 text-[17px] leading-[1.7] text-navy-muted">Discretion is how the bank handles your affairs. It is not a way around the rules of the country you live in, and the bank does not present it as one.</p>
          </div>
          <div className="lg:col-span-7">
            <HairlineList dark items={[
              "You are asked for your tax residence when you register, and it forms part of your file",
              "Declaring the account and any income from it where you are tax-resident remains your responsibility",
              "The bank identifies every client and verifies their documents before an account is opened",
              "Where the law requires the bank to report or to share information, it does so",
              "The bank does not give tax or legal advice. Take your own before you open an account abroad",
            ]} />
          </div>
        </div>
      </Section>

      <Section>
        <SplitFeature reverse img={IMG.cascoViejo} alt="A sunlit street in Panama City's colonial old quarter" eyebrow="The jurisdiction" title="Why Panama, of all places" body="A dollar economy for more than a century, a canal that a great part of the world's trade passes through, and a banking centre organised around clients from abroad. The longer answer has a page of its own.">
          <TextLink to="/why-panama">Why clients choose Panama</TextLink>
        </SplitFeature>
      </Section>

      <Section id="questions" tone="white">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4"><SectionHead eyebrow="Questions" title="For clients abroad" /><TextLink to="/help" className="mt-8">Help centre</TextLink></div>
          <div className="lg:col-span-8">
            <Faq items={[
              ["Do I have to visit Panama to open an account?", "No. Registration and document verification are completed online. The bank may ask to speak with you where it needs to understand your file better."],
              ["Can I open an account from any country?", "You choose your country of residence at registration. The bank reviews each application and may decline where it cannot meet its obligations."],
              ["How long does verification take?", "It depends on the documents. Each one shows as Pending until reviewed, then Approved or Rejected with a reason, so you always know where it stands."],
              ["Will my home bank let me send a wire to Panama?", "International wires in dollars or euros are routine. Use the instructions in your client area and quote the reference shown there."],
              ["Does the bank report to my home country?", "The bank meets whatever reporting obligations the law places on it. It does not advise on your own obligations; those remain yours."],
            ]} />
          </div>
        </div>
      </Section>

      <Related title="Who we serve" items={[
        { to: "/individuals", label: "Individuals and families", title: "A calm home for savings" },
        { to: "/business", label: "Entrepreneurs and companies", title: "An account for trade" },
        { to: "/open-an-account", label: "Become a client", title: "What to prepare before you register" },
      ]} />
      <CtaBand img={IMG.bayDusk} />
    </SitePage>
  );
}

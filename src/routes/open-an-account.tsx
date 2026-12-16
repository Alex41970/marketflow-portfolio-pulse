import { createFileRoute } from "@tanstack/react-router";
import { SitePage } from "@/components/site/SiteChrome";
import { Cta, Eyebrow, OpenAccountCta, Reveal, Section, SectionHead, TextLink } from "@/components/site/ui";
import { Checklist, Columns, CtaBand, Faq, InsightCard, Related, SpecTable, SplitHero, SubNav } from "@/components/site/blocks";
import { IMG } from "@/lib/images";
import { insightBySlug } from "@/lib/insights";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/open-an-account")({
  head: () => pageHead("Opening an Account", "How to become a client: three steps, what you will be asked, the documents to prepare and what happens after you register.", "/open-an-account"),
  component: Page,
});

const STAGES = [
  { n: "01", title: "Register", time: "A few minutes", body: "Three short screens: who you are, what kind of account you want, and a password.", points: ["Your name, email address and telephone number", "Your country of residence and your tax residence", "Personal or business; current or numbered; dollars, balboas or euros", "A password, and your agreement to the terms and the privacy notice"] },
  { n: "02", title: "Verify", time: "Reviewed by the bank", body: "Upload three documents from your client area. Each is reviewed and marked Approved or Rejected.", points: ["A passport, a utility bill and proof of residence", "JPG, PNG, WebP or PDF, up to 10 MB each", "A reason is given for any rejection", "A replacement returns to review at once"] },
  { n: "03", title: "Fund", time: "When your wire arrives", body: "Send a first wire from your existing bank. Your account is credited once the bank has confirmed the payment.", points: ["Instructions shown under Transfers, Add funds", "Quote the reference shown beside them", "Tell the bank on the same screen once you have sent it", "Your balance updates when the payment is confirmed"] },
];

function Page() {
  const guide = insightBySlug("preparing-your-documents");
  return (
    <SitePage>
      <SplitHero img={IMG.signing} alt="A hand signing a document with a fountain pen" crumbs={[{ label: "Private Banking", to: "/private-banking" }, { label: "Opening an account" }]} eyebrow="Becoming a client" title="Three steps, and no branch visit" lead="Registration takes a few minutes. Verification is done from your client area, and your account is ready to receive funds as soon as the bank has approved your documents.">
        <OpenAccountCta size="lg" variant="navy">Begin registration</OpenAccountCta>
        <Cta to="/contact" variant="outline" size="lg" arrow={false}>Ask a question first</Cta>
      </SplitHero>
      <SubNav items={[{ id: "steps", label: "The three steps" }, { id: "asked", label: "What you will be asked" }, { id: "documents", label: "Documents" }, { id: "after", label: "After you register" }, { id: "questions", label: "Questions" }]} />

      <Section id="steps" tone="white">
        <SectionHead eyebrow="The three steps" title="From here to a funded account" className="mb-14 md:mb-20" />
        <ol>
          {STAGES.map((s, i) => (
            <li key={s.n}>
              <Reveal delay={i * 60} className="grid gap-8 border-t border-line py-12 lg:grid-cols-12 lg:gap-16 lg:py-16">
                <div className="lg:col-span-5">
                  <div className="flex items-baseline gap-6">
                    <span className="display text-7xl text-gold md:text-8xl">{s.n}</span>
                    <span className="label-caps text-ink-soft">{s.time}</span>
                  </div>
                  <h3 className="headline mt-6 text-4xl md:text-5xl">{s.title}</h3>
                  <p className="mt-5 max-w-md text-[17px] leading-[1.7] text-ink-soft">{s.body}</p>
                </div>
                <ul className="self-end lg:col-span-7">
                  {s.points.map((p) => (
                    <li key={p} className="flex gap-4 border-b border-line py-4 text-[15px] leading-relaxed first:border-t">
                      <span aria-hidden className="mt-[0.72em] h-px w-4 shrink-0 bg-gold" />{p}
                    </li>
                  ))}
                </ul>
              </Reveal>
            </li>
          ))}
        </ol>
        <div className="mt-6 border-t border-line pt-12"><OpenAccountCta variant="navy" size="lg">Begin registration</OpenAccountCta></div>
      </Section>

      <Section id="asked">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionHead eyebrow="What you will be asked" title="Every question on the form, and why" />
            <p className="mt-6 text-[17px] leading-[1.7] text-ink-soft">Nothing on the registration form is there for marketing. Each answer is something the bank needs in order to open and run your account.</p>
          </div>
          <div className="lg:col-span-8">
            <SpecTable rows={[
              ["Name", "As it appears on your passport. It must match the documents you upload"],
              ["Email address", "Where the bank writes to you, and what you sign in with"],
              ["Telephone", "With its country code, so that the bank can reach you about your file"],
              ["Country of residence", "Where you live. It tells the bank which documents to expect"],
              ["Tax residence", "Where you are resident for tax. It forms part of your file"],
              ["Account type", "Personal, in your own name, or business, in the name of a company you represent"],
              ["Account", "A current account, or a numbered account referred to by number in correspondence"],
              ["Base currency", "US dollars, Panamanian balboas or euros. Set once, when the account is opened"],
              ["Password", "At least eight characters. The form shows its strength as you type"],
            ]} />
          </div>
        </div>
      </Section>

      <Section id="documents" tone="sand">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-20">
          <div className="lg:col-span-5">
            <SectionHead eyebrow="Documents" title="Three documents, uploaded once" />
            <p className="mt-6 text-[17px] leading-[1.7] text-ink-soft">Have these to hand before you begin and verification need not take long. A clear photograph from a telephone is acceptable; a scan is better.</p>
            <p className="mt-5 border-l border-gold pl-5 text-sm leading-relaxed text-ink-soft">For a company, or where the law requires it, the bank may ask for further documents. Your banker will tell you which.</p>
          </div>
          <div className="lg:col-span-7">
            <Checklist items={[
              { title: "Passport", body: "The photograph page, in colour, with all four corners visible. It must be valid on the day you upload it." },
              { title: "Utility bill", body: "Electricity, water, gas, telephone or internet, in your name and showing your address. A recent one." },
              { title: "Proof of residence", body: "A document showing where you live: a bank statement, a tenancy agreement or a letter from a public authority." },
            ]} />
          </div>
        </div>
      </Section>

      <Section id="after" tone="navy">
        <SectionHead dark eyebrow="After you register" title="What happens, and what you will see" className="mb-14 md:mb-20" />
        <Columns dark numbered items={[
          { title: "A summary of your account", body: "Registration ends with your account identifier, your account type and its currency. Keep a note of the identifier." },
          { title: "An email from the bank", body: "If you are asked to confirm your email address, do so before signing in for the first time." },
          { title: "Your client area", body: "It opens at once. Documents is where verification begins, and every document shows its status." },
          { title: "A tier and a banker", body: "Every relationship begins at Silver. The bank assigns your tier and it is shown beside your name." },
        ]} />
      </Section>

      {guide && (
        <Section tone="white">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4"><Eyebrow>Further reading</Eyebrow><p className="lead-serif mt-6 text-[1.6rem] text-navy">The commonest reasons a document is sent back, and how to avoid each of them.</p></div>
            <div className="lg:col-span-8"><InsightCard a={guide} large /></div>
          </div>
        </Section>
      )}

      <Section id="questions">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4"><SectionHead eyebrow="Questions" title="Opening an account" /><TextLink to="/help" className="mt-8">Help center</TextLink></div>
          <div className="lg:col-span-8">
            <Faq items={[
              ["Do I need to visit a branch?", "No. Registration and verification are completed online."],
              ["How long does it take?", "Registration takes a few minutes. Verification depends on your documents; each shows as Pending until the bank has reviewed it."],
              ["Can I use my account before my documents are approved?", "Your client area opens once you have registered. The bank may restrict services until your documents have been approved."],
              ["My document was rejected. What now?", "The reason is shown on the document. Upload a replacement and it returns to review; you do not start again."],
              ["Can I change my account type or currency afterwards?", "Both are set when the account is opened. If your circumstances change, write to the bank."],
              ["Is my application certain to be accepted?", "No. Accounts are opened subject to the bank's review of each application."],
            ]} />
          </div>
        </div>
      </Section>

      <Related items={[
        { to: "/account-types", label: "Accounts", title: "Current or numbered, in three currencies" },
        { to: "/fees", label: "Charges", title: "Schedule of charges" },
        { to: "/security", label: "Security", title: "How your account is protected" },
      ]} />
      <CtaBand title="Ready when you are." body="Three short screens, then your client area. If you would rather ask something first, write to the bank." />
    </SitePage>
  );
}

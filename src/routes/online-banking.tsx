import { createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { SitePage } from "@/components/site/SiteChrome";
import { Container, Cta, Eyebrow, LoginCta, OpenAccountCta, Reveal, Section, SectionHead, TextLink } from "@/components/site/ui";
import { Columns, CtaBand, Faq, HairlineList, PlainHero, Related, SubNav } from "@/components/site/blocks";
import { PortalPreview } from "@/components/site/PortalPreview";
import { CardVignette, DepositVignette, DocumentVignette, StatementVignette, TransferVignette } from "@/components/site/Vignettes";
import { IMG } from "@/lib/images";
import { pageHead } from "@/lib/head";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/online-banking")({
  head: () => pageHead("Online Banking", "Your client area: balances, wires to saved beneficiaries, statements, term deposits, virtual cards and document verification, with the status of every instruction.", "/online-banking"),
  component: Page,
});

function Feature({ id, eyebrow, title, body, bullets, visual, reverse, tone = "paper", note }: { id: string; eyebrow: string; title: string; body: string[]; bullets: string[]; visual: ReactNode; reverse?: boolean; tone?: "paper" | "white" | "sand"; note?: string }) {
  return (
    <Section id={id} tone={tone}>
      <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-20">
        <Reveal className={cn("lg:col-span-6", reverse && "lg:order-2")}>
          <Eyebrow>{eyebrow}</Eyebrow>
          <h2 className="headline mt-6 text-[2.1rem] text-balance md:text-[2.75rem]">{title}</h2>
          <div className="mt-6 space-y-5 text-[17px] leading-[1.7] text-ink-soft">{body.map((p) => <p key={p}>{p}</p>)}</div>
          <HairlineList items={bullets} className="mt-8" />
          {note && <p className="mt-6 border-l border-gold pl-5 text-sm leading-relaxed text-ink-soft">{note}</p>}
        </Reveal>
        <Reveal delay={140} className="lg:col-span-6">
          <figure className={cn("mx-auto max-w-lg", reverse ? "lg:mr-auto lg:ml-0" : "lg:ml-auto lg:mr-0")}>
            {visual}
            <figcaption className="mt-4 text-xs text-ink-soft">Illustration. Names and figures are examples.</figcaption>
          </figure>
        </Reveal>
      </div>
    </Section>
  );
}

function Page() {
  return (
    <SitePage>
      <PlainHero crumbs={[{ label: "Private Banking", to: "/private-banking" }, { label: "Online banking" }]} eyebrow="Online banking" title="Every instruction, and where it stands" lead="Your client area shows what is booked, what is available and what is waiting for the bank. It is where you move money, open deposits and send us your documents.">
        <OpenAccountCta size="lg" variant="navy" />
        <LoginCta variant="outline" size="lg">Client login</LoginCta>
      </PlainHero>

      <section className="bg-sand pb-20 pt-16 md:pb-28 md:pt-20">
        <Container>
          <Reveal>
            <figure>
              <PortalPreview withCards />
              <figcaption className="mt-4 text-xs text-ink-soft">An illustration of the client area. Names and figures are examples.</figcaption>
            </figure>
          </Reveal>
        </Container>
      </section>
      <SubNav items={[{ id: "overview", label: "Overview" }, { id: "transfers", label: "Transfers" }, { id: "statements", label: "Statements" }, { id: "deposits", label: "Term deposits" }, { id: "cards", label: "Cards" }, { id: "documents", label: "Documents" }, { id: "questions", label: "Questions" }]} />

      <Section id="overview" tone="white">
        <SectionHead eyebrow="Overview" title="Nine sections, nothing hidden" lead="The client area is arranged the way a statement is: what you hold, what has moved, and what is still to happen." className="mb-14 md:mb-20" />
        <Columns numbered items={[
          { title: "Overview", body: "Total, available and ledger balances, where your funds are held, and your latest movements." },
          { title: "Accounts", body: "Your account identifier, base currency and full history of entries." },
          { title: "Transfers", body: "Outgoing wires, moves between your account and cards, and instructions for adding funds." },
          { title: "Beneficiaries", body: "Payees saved once and reused, so details are not retyped." },
          { title: "Statements", body: "One statement a month, to print or to export." },
          { title: "Term deposits", body: "The rates on offer, your open deposits and what each will pay." },
          { title: "Cards", body: "Virtual cards you fund from your account and can freeze at will." },
          { title: "Documents", body: "Your verification documents and the status of each." },
          { title: "Settings", body: "Your details, your password and how the bank reaches you." },
        ]} />
      </Section>

      <Feature id="transfers" eyebrow="Transfers" title="A wire that tells you where it is" visual={<TransferVignette />} body={[
        "Choose a saved beneficiary, give the amount, a reference and an execution date. From that moment the transfer has a status you can see.",
        "Your account is debited when the bank releases the wire, not before. Until then the amount is set aside in your available balance.",
      ]} bullets={["Beneficiaries saved once and reused", "Every outgoing wire released by the bank", "Wires above 10,000 held for approval", "Incoming funds credited once confirmed"]} />

      <Feature id="statements" reverse tone="white" eyebrow="Statements" title="A month on one page" visual={<StatementVignette />} body={[
        "Every month is closed into a statement showing each entry and the closing balance. Print it for your records or export it for your accountant.",
      ]} bullets={["One statement per month", "Print-ready layout", "CSV export for bookkeeping"]} />

      <Feature id="deposits" eyebrow="Term deposits" title="Opened in a few clicks, left alone until maturity" visual={<DepositVignette />} body={[
        "The rates on offer are shown beside each term. Choose one, enter the amount and confirm: the rate is fixed from that moment.",
        "Each deposit shows its maturity date and the interest it will pay, so nothing needs to be worked out.",
      ]} bullets={["Funded from your available balance", "Interest and maturity date shown up front", "Early closure returns your principal"]} />

      <Feature id="cards" reverse tone="sand" eyebrow="Cards" title="Virtual cards, funded only with what you choose" visual={<CardVignette />} body={[
        "Create a virtual card in your client area and move onto it the amount you intend to spend. The rest of your balance stays in your account.",
        "You may hold up to three cards, name each one, and freeze any of them in a moment.",
      ]} bullets={["Up to three virtual cards per client", "Money moves between account and card at once", "Freeze and unfreeze whenever you wish", "Held in the base currency of your account"]} note="Credit cards are in preparation and will appear under Cards once they are offered." />

      <Feature id="documents" tone="white" eyebrow="Documents" title="Verification without the post" visual={<DocumentVignette />} body={[
        "Upload your passport, a utility bill and proof of residence from your client area. Each is reviewed by the bank and marked Approved or Rejected, with the reason given.",
        "Files are held in private storage and are visible only to you and to the bank's review team.",
      ]} bullets={["JPG, PNG, WebP or PDF, up to 10 MB", "A reason given for any rejection", "Replace a document and it returns to review"]} />

      <section className="bg-navy py-20 text-navy-foreground md:py-24">
        <Container className="flex flex-col justify-between gap-10 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <Eyebrow dark>Security</Eyebrow>
            <h2 className="headline mt-6 text-[2.1rem] text-balance md:text-[2.75rem]">Access is yours alone. Funds move only when the bank releases them.</h2>
          </div>
          <Cta to="/security" variant="light" size="lg">How your account is protected</Cta>
        </Container>
      </section>

      <Section id="questions">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4"><SectionHead eyebrow="Questions" title="Online banking in brief" /><TextLink to="/help" className="mt-8">Help center</TextLink></div>
          <div className="lg:col-span-8">
            <Faq items={[
              ["How do I get access?", "Register on this site. Your client area opens once you have registered; the bank may restrict services until your documents are approved."],
              ["Why does my transfer say Awaiting approval?", "Wires above 10,000 are held for approval. Your balance is debited when the bank releases the transfer."],
              ["How do I add funds?", "Open Transfers, choose Add funds and send the payment using the instructions shown. Your account is credited once the payment is confirmed."],
              ["Can I use a card for more than its balance?", "No. A card holds only what you have moved onto it. Move any unused amount back to your account whenever you wish."],
              ["I have forgotten my password.", "Choose Forgot password on the sign-in page to receive a reset link by email."],
            ]} />
          </div>
        </div>
      </Section>

      <Related items={[
        { to: "/security", label: "Security", title: "How your account is protected" },
        { to: "/term-deposits", label: "Deposits", title: "Term deposits and calculator" },
        { to: "/help", label: "Support", title: "Help center" },
      ]} />
      <CtaBand img={IMG.cafePhone} />
    </SitePage>
  );
}

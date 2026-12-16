import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { SitePage } from "@/components/site/SiteChrome";
import { Container, Cta, Eyebrow, OpenAccountCta, Photo, Reveal, Section, SectionHead, TextLink } from "@/components/site/ui";
import { CtaBand, Figures, HairlineList, ImageTiles, IndexList, InsightCard, QuoteBand, Statement, Steps, SupervisionBand } from "@/components/site/blocks";
import { DepositCalculator } from "@/components/site/DepositCalculator";
import { PortalPreview } from "@/components/site/PortalPreview";
import { BRAND } from "@/lib/brand";
import { taglineLines, useBrand } from "@/lib/useBrand";
import { IMG } from "@/lib/images";
import { INSIGHTS } from "@/lib/insights";
import { cn } from "@/lib/utils";

const DESC = "Private banking from Panama City: current and numbered accounts in dollars, balboas and euros, fixed-term deposits and a named banker.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: `${BRAND.name} — ${BRAND.suffix}` },
      { name: "description", content: DESC },
      { property: "og:title", content: `${BRAND.name} — ${BRAND.suffix}` },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

const STRIP = [
  { to: "/account-types", title: "Accounts", body: "Current and numbered, in three currencies" },
  { to: "/term-deposits", title: "Term deposits", body: "A rate fixed on the day you subscribe" },
  { to: "/online-banking", title: "Online banking", body: "Transfers, statements and documents" },
  { to: "/why-panama", title: "Why Panama", body: "A dollar economy between two oceans" },
] as const;

const PANAMA_FACTS = [
  ["1904", "The year the US dollar became legal tender in Panama. It has circulated ever since."],
  ["1 : 1", "The balboa stands at par with the dollar. There is no exchange rate between them."],
  ["UTC−5", "The same business day as New York, all year round, with no clock changes."],
] as const;

function Index() {
  const b = useBrand();
  const lines = taglineLines(b.tagline);
  return (
    <SitePage overlay>
      {/* Hero */}
      <section className="relative isolate flex min-h-[min(100svh,1040px)] flex-col overflow-hidden bg-navy text-navy-foreground">
        <img src={IMG.heroBay.src} alt="" width={IMG.heroBay.w} height={IMG.heroBay.h} fetchPriority="high" className="animate-settle absolute inset-0 -z-20 size-full object-cover object-[70%_center]" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-b from-navy/70 via-navy/10 to-navy/90" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-r from-navy/55 to-transparent" />
        <Container className="flex flex-1 flex-col justify-end pt-40">
          <div className="max-w-4xl pb-14 md:pb-20">
            <Eyebrow dark className="animate-rise">{b.suffix || "Private Bank"} · Panama City</Eyebrow>
            <h1 className="display animate-rise mt-7 text-[3.1rem] [animation-delay:120ms] sm:text-7xl lg:text-[6.25rem]">
              {lines.map((l, i) => <span key={i} className={cn("block", i > 0 && "italic text-gold-soft")}>{l}</span>)}
            </h1>
            <p className="animate-rise mt-8 max-w-xl text-lg leading-relaxed text-navy-foreground/85 [animation-delay:240ms]">
              A private bank for clients whose lives cross borders. Accounts in dollars, balboas and euros, fixed-term deposits, and a banker who knows your file.
            </p>
            <div className="animate-rise mt-10 flex flex-wrap gap-4 [animation-delay:340ms]">
              <OpenAccountCta size="lg" />
              <Cta to="/private-banking" variant="light" size="lg" arrow={false}>Discover private banking</Cta>
            </div>
          </div>
          <nav aria-label="Highlights" className="animate-rise hidden border-t border-navy-foreground/20 [animation-delay:460ms] md:grid md:grid-cols-4">
            {STRIP.map((s, i) => (
              <Link key={s.to} to={s.to} className="group relative border-l border-navy-foreground/20 px-7 py-7 transition-colors duration-300 first:border-l-0 first:pl-0 hover:bg-navy-foreground/5">
                <span aria-hidden className="absolute inset-x-0 -top-px h-px origin-left scale-x-0 bg-gold transition-transform duration-500 group-hover:scale-x-100" />
                <span className="num text-[11px] tracking-[0.2em] text-gold-soft">{String(i + 1).padStart(2, "0")}</span>
                <span className="mt-3 flex items-center justify-between gap-3 font-serif text-[1.35rem]">
                  {s.title}
                  <ArrowUpRight aria-hidden className="size-4 text-gold opacity-0 transition-opacity duration-300 group-hover:opacity-100" strokeWidth={1.5} />
                </span>
                <span className="mt-1.5 block text-[13px] leading-relaxed text-navy-foreground/70">{s.body}</span>
              </Link>
            ))}
          </nav>
        </Container>
      </section>

      {/* The bank in a paragraph */}
      <Section>
        <Statement eyebrow="The bank" after={<TextLink to="/about">Our approach</TextLink>}>
          A private bank is a relationship before it is an account. We keep the offering deliberately short, and we run it with people who know the client and answer for the file.
        </Statement>
        <Figures className="mt-20 md:mt-28" items={[
          { value: "3", label: "Base currencies: US dollars, Panamanian balboas and euros" },
          { value: "1", label: "Banker responsible for your file, from the first day" },
          { value: "3", label: "Steps to register, completed in a few minutes" },
          { value: "4", label: "Service tiers, from Silver to Private" },
        ]} />
      </Section>

      {/* Services */}
      <Section tone="white">
        <SectionHead eyebrow="What we do" title="A short list, done properly" lead="Everything the bank offers is on this page. Each service is opened from the same registration and managed from the same client area." className="mb-14 md:mb-20" />
        <IndexList items={[
          { to: "/account-types", title: "Current account", body: "Held in US dollars, balboas or euros, with its own account identifier, wires in and out, and monthly statements.", img: IMG.desk },
          { to: "/account-types", hash: "numbered", title: "Numbered account", body: "Referred to by number rather than by name in day-to-day correspondence, for clients who value reserve.", img: IMG.vault },
          { to: "/term-deposits", title: "Term deposits", body: "A fixed rate over three, six, twelve or twenty-four months. Interest is paid with your principal at maturity.", img: IMG.staircase },
          { to: "/online-banking", title: "Online banking", body: "Transfers, saved beneficiaries, statements and documents, in one client area that shows the status of every instruction.", img: IMG.cafePhone },
          { to: "/private-banking", title: "A named banker", body: "One person who follows your file, and a service tier that reflects the scope of the relationship.", img: IMG.bankerPortrait },
        ]} />
      </Section>

      {/* Who we serve */}
      <Section>
        <div className="mb-14 flex flex-col justify-between gap-8 md:mb-20 md:flex-row md:items-end">
          <SectionHead eyebrow="Who we serve" title="Clients whose affairs cross more than one border" />
          <TextLink to="/open-an-account" className="shrink-0">How to become a client</TextLink>
        </div>
        <ImageTiles items={[
          { to: "/individuals", img: IMG.family, label: "Individuals and families", title: "A calm home for savings", body: "Funds held in a reserve currency, apart from the day-to-day, with a banker who knows your file." },
          { to: "/business", img: IMG.entrepreneur, label: "Entrepreneurs and companies", title: "An account for trade", body: "Receive and pay in dollars across the Americas, with every wire checked before it leaves." },
          { to: "/international-clients", img: IMG.traveller, label: "International clients", title: "Banking from wherever you are", body: "Open and run your account without living in Panama. Your documents are reviewed online." },
        ]} />
      </Section>

      {/* Why Panama */}
      <section className="bg-navy text-navy-foreground">
        <div className="grid lg:grid-cols-2">
          <div className="group relative min-h-[380px] overflow-hidden lg:min-h-[820px]">
            <img src={IMG.canal.src} alt="A cargo ship passing through the Panama Canal at dawn" width={IMG.canal.w} height={IMG.canal.h} loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-[2400ms] ease-out group-hover:scale-[1.03]" />
          </div>
          <div className="flex flex-col justify-center px-6 py-20 md:px-14 lg:py-28 xl:px-24">
            <Reveal className="max-w-xl">
              <Eyebrow dark>Why Panama</Eyebrow>
              <h2 className="headline mt-6 text-[2.1rem] text-balance md:text-5xl">A dollar economy at the crossing of two oceans</h2>
              <p className="mt-6 text-[17px] leading-[1.7] text-navy-muted">For more than a century Panama has been where the trade of the Americas changes hands. Its money is the dollar, its hours are New York's, and its banking centre was built for clients from abroad.</p>
              <dl className="mt-12 border-t border-navy-foreground/20">
                {PANAMA_FACTS.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[7.5rem_minmax(0,1fr)] items-baseline gap-6 border-b border-navy-foreground/20 py-6 md:grid-cols-[10rem_minmax(0,1fr)]">
                    <dt className="display num text-[2.2rem] text-gold-soft md:text-5xl">{k}</dt>
                    <dd className="text-[15px] leading-relaxed text-navy-foreground/85">{v}</dd>
                  </div>
                ))}
              </dl>
              <TextLink to="/why-panama" dark className="mt-10">Why clients choose Panama</TextLink>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Term deposits */}
      <Section tone="sand">
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-20">
          <Reveal className="lg:col-span-6">
            <Eyebrow>Term deposits</Eyebrow>
            <h2 className="headline mt-6 text-[2.1rem] text-balance md:text-5xl">A rate fixed on the day you subscribe</h2>
            <p className="mt-6 max-w-xl text-[17px] leading-[1.7] text-ink-soft">Place a sum for three months or for two years. The rate you confirm is the rate you receive, whatever happens to rates afterwards.</p>
            <HairlineList className="mt-9 max-w-xl" items={[
              "Simple interest, calculated for the full term",
              "Paid with your principal at maturity, to your current account",
              "Closing early returns your principal in full",
            ]} />
            <TextLink to="/term-deposits" className="mt-10">How term deposits work</TextLink>
          </Reveal>
          <Reveal delay={140} className="min-w-0 lg:col-span-6 lg:pl-6">
            <DepositCalculator />
          </Reveal>
        </div>
      </Section>

      {/* Online banking */}
      <Section>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionHead eyebrow="Online banking" title="Every instruction, and where it stands" />
            <p className="mt-6 text-[17px] leading-[1.7] text-ink-soft">Your client area shows what is booked, what is available and what is waiting for the bank. Nothing is left to guesswork.</p>
            <HairlineList className="mt-9" items={[
              "Wires to saved beneficiaries",
              "Monthly statements to print or export",
              "Term deposits opened in a few clicks",
              "Verification documents uploaded privately",
            ]} />
            <TextLink to="/online-banking" className="mt-10">Tour the client area</TextLink>
          </div>
          <Reveal delay={120} className="lg:col-span-8">
            <figure>
              <PortalPreview />
              <figcaption className="mt-4 text-xs text-ink-soft">An illustration of the client area. Names and figures are examples.</figcaption>
            </figure>
          </Reveal>
        </div>
      </Section>

      <QuoteBand quote="We would rather do a few things properly than many things adequately." cite="Our approach" />

      {/* Opening an account */}
      <Section tone="white">
        <div className="mb-16 flex flex-col justify-between gap-8 md:mb-20 md:flex-row md:items-end">
          <SectionHead eyebrow="Becoming a client" title="Three steps, and no branch visit" />
          <OpenAccountCta variant="navy" className="self-start md:self-auto" />
        </div>
        <Steps items={[
          { title: "Register", body: "Give your details, your country and tax residence, then choose your account type and base currency. It takes a few minutes." },
          { title: "Verify", body: "Upload a passport, a utility bill and proof of residence in your client area. The bank reviews each one and tells you where it stands." },
          { title: "Fund", body: "Send a wire using the instructions shown in your client area. Your account is credited once the payment is confirmed." },
        ]} />
        <Reveal className="group mt-20 md:mt-24">
          <Photo img={IMG.signing} alt="A client signing a document with a fountain pen" className="aspect-[16/9] md:aspect-[21/9]" />
        </Reveal>
      </Section>

      {/* Insights */}
      <Section>
        <div className="mb-14 flex flex-col justify-between gap-8 md:mb-16 md:flex-row md:items-end">
          <SectionHead eyebrow="Insights" title="Plain guides to banking across borders" />
          <TextLink to="/insights" className="shrink-0">All insights</TextLink>
        </div>
        <div className="grid gap-x-8 gap-y-14 md:grid-cols-3">
          {INSIGHTS.slice(0, 3).map((a, i) => <Reveal key={a.slug} delay={i * 100}><InsightCard a={a} /></Reveal>)}
        </div>
      </Section>

      <SupervisionBand />

      <CtaBand />
    </SitePage>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Banknote, CreditCard, Hash, Landmark, Lock, Scale, TrendingUp, UserRound, Wallet } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { FeatureGrid, KeyValueTable, Section } from "@/components/site/Sections";
import { ContactForm, FEES } from "@/components/site/Bank";
import { Button } from "@/components/ui/button";
import { BRAND } from "@/lib/brand";
import { useBrand } from "@/lib/useBrand";
import { IMG } from "@/lib/images";

const DESC = "Private banking from Panama City: multi-currency current accounts, numbered accounts, term deposits and virtual cards.";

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

const PRODUCTS = [
  { icon: Wallet, title: "Multi-currency Current Account", body: "A current account held in US dollars, Panamanian balboas or euros, with wires, statements and a dedicated account identifier." },
  { icon: Hash, title: "Numbered Account", body: "An account referenced by number rather than by name in day-to-day correspondence, for clients who value reserve." },
  { icon: TrendingUp, title: "Term Deposit", body: "Fixed-rate deposits across a range of tenors. The rate is set on the day you subscribe and interest is paid at maturity." },
  { icon: UserRound, title: "Private Banking", body: "A named banker, tiered service from Silver to Private, and arrangements shaped around your affairs." },
];

function Index() {
  const b = useBrand();
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <section className="relative isolate overflow-hidden bg-navy text-navy-foreground">
        <img src={IMG.skyline} alt="" fetchPriority="high" width={1792} height={1008} className="absolute inset-0 -z-20 size-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-navy/80" />
        <div className="mx-auto max-w-7xl px-6 py-28 md:py-40">
          <p className="eyebrow text-gold">{b.suffix || "Private Bank"} · Panama City</p>
          <h1 className="mt-6 max-w-3xl text-5xl font-semibold leading-[1.05] md:text-7xl">{b.tagline}</h1>
          <div className="hairline-gold mt-8 w-32" />
          <p className="mt-8 max-w-xl text-lg leading-relaxed text-navy-foreground/85">Accounts in dollars, balboas and euros, term deposits and virtual cards, with a private banker who knows your affairs.</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Button asChild size="lg" variant="gold"><Link to="/auth" search={{ mode: "signup" }}>Open an account <ArrowRight /></Link></Button>
            <Button asChild size="lg" variant="outline" className="border-navy-foreground/40 bg-transparent text-navy-foreground hover:bg-navy-foreground/10 hover:text-navy-foreground"><Link to="/auth">Log in</Link></Button>
          </div>
        </div>
      </section>

      <Section eyebrow="Accounts and services" title="Banking arranged around the client" sub="Four services form the core of the relationship. Each is opened from the same registration.">
        <FeatureGrid cols={4} items={PRODUCTS} />
      </Section>

      <section className="border-y bg-card">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 md:grid-cols-2">
          <div>
            <p className="eyebrow text-gold">Virtual cards</p>
            <h2 className="mt-3 text-3xl font-semibold">A card you fund when you need it</h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">Issue a virtual card from your client area, move money onto it from your current account, and freeze it at any moment. Credit cards will follow.</p>
            <Button asChild variant="outline" className="mt-6"><Link to="/virtual-cards">About virtual cards <ArrowRight /></Link></Button>
          </div>
          <div className="mx-auto flex aspect-[1.586] w-full max-w-sm flex-col justify-between rounded-lg border border-navy bg-navy p-6 text-navy-foreground">
            <div className="flex items-start justify-between"><div><div className="font-serif text-sm font-semibold">{b.name}</div><div className="eyebrow mt-1 text-gold">Virtual card</div></div><CreditCard className="h-6 w-6 text-gold" strokeWidth={1.25} /></div>
            <div><div className="num text-xl tracking-[0.14em]">•••• •••• •••• ••••</div><div className="mt-4 flex justify-between text-xs"><span className="uppercase tracking-wider opacity-70">Cardholder</span><span className="opacity-70">Valid thru</span></div></div>
          </div>
        </div>
      </section>

      <Section eyebrow="Why Panama" title="A jurisdiction built for international clients">
        <FeatureGrid items={[
          { icon: Lock, title: "Confidentiality", body: "Panamanian law treats client banking information as confidential. Your affairs are discussed with you and with no one else, within the limits the law sets." },
          { icon: Banknote, title: "The US dollar as legal tender", body: "The dollar circulates as legal tender alongside the balboa, at par. Clients hold and move dollars without a domestic currency in between." },
          { icon: Scale, title: "Jurisdictional stability", body: "A long-established international banking centre at the crossing point of the Americas, with a legal system familiar to international counsel." },
        ]} />
      </Section>

      <Section muted eyebrow="Schedule of charges" title="Fees" sub="Charges are stated in US dollars and applied in your base currency.">
        <KeyValueTable head={["Service", "Basis", "Charge"]} rows={FEES} />
        <Link to="/fees" className="mt-6 inline-flex items-center gap-1 text-sm text-primary hover:underline">Full schedule <ArrowRight className="h-3.5 w-3.5" /></Link>
      </Section>

      <Section eyebrow="Contact" title="Write to the bank">
        <div className="grid gap-12 md:grid-cols-[1.3fr_1fr]">
          <ContactForm />
          <div className="space-y-6 text-sm leading-relaxed text-muted-foreground">
            <div className="flex gap-4"><Landmark className="h-5 w-5 shrink-0 text-primary" strokeWidth={1.25} /><div><div className="font-medium text-foreground">{b.name}</div><div>Panama City, Republic of Panama</div></div></div>
            <p>Existing clients are asked to write from the address registered with the bank. Please do not include passwords or card details in your message.</p>
          </div>
        </div>
      </Section>
      <SiteFooter />
    </div>
  );
}

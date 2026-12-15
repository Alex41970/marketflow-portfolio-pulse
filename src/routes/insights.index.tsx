import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { SitePage } from "@/components/site/SiteChrome";
import { Container, Photo, Reveal, Section } from "@/components/site/ui";
import { CtaBand, InsightCard, PlainHero } from "@/components/site/blocks";
import { IMG } from "@/lib/images";
import { INSIGHTS } from "@/lib/insights";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/insights/")({
  head: () => pageHead("Insights", "Plain guides to banking across borders: wires, term deposits, currencies, documents, numbered accounts and payment fraud.", "/insights"),
  component: Page,
});

function Page() {
  const [lead, ...rest] = INSIGHTS;
  return (
    <SitePage>
      <PlainHero crumbs={[{ label: "The Bank", to: "/about" }, { label: "Insights" }]} eyebrow="Insights" title="Plain guides to banking across borders" lead="Written by the bank for its clients. Short, practical and free of forecasts: how things work, and what to check before you act." />

      {lead && (
        <section className="bg-card py-16 md:py-24">
          <Container>
            <Reveal>
              <Link to="/insights/$slug" params={{ slug: lead.slug }} className="group grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
                <Photo img={IMG[lead.img]} alt="" priority className="aspect-[3/2] lg:col-span-7" />
                <div className="lg:col-span-5">
                  <p className="label-caps flex items-center gap-3 text-gold-ink">{lead.category}<span aria-hidden className="h-px w-5 bg-gold" /><span className="text-ink-soft">{lead.minutes} min read</span></p>
                  <h2 className="display mt-6 text-[2.5rem] text-balance transition-colors duration-300 group-hover:text-primary md:text-[3.4rem]">{lead.title}</h2>
                  <p className="mt-6 text-[17px] leading-[1.7] text-ink-soft">{lead.summary}</p>
                  <span className="mt-8 inline-flex items-center gap-2.5 text-sm font-medium">
                    <span className="border-b border-navy/30 pb-1 transition-colors duration-300 group-hover:border-gold">Read the guide</span>
                    <ArrowRight aria-hidden className="size-4 text-gold transition-transform duration-300 group-hover:translate-x-1" strokeWidth={1.5} />
                  </span>
                </div>
              </Link>
            </Reveal>
          </Container>
        </section>
      )}

      <Section>
        <div className="grid gap-x-8 gap-y-16 md:grid-cols-2 lg:grid-cols-3">
          {rest.map((a, i) => <Reveal key={a.slug} delay={(i % 3) * 100}><InsightCard a={a} /></Reveal>)}
        </div>
        <p className="mt-20 max-w-2xl border-t border-line pt-8 text-sm leading-relaxed text-ink-soft">These guides describe how banking works in general and at the bank. They are not tax, legal or investment advice, and they do not replace the terms that apply to your account.</p>
      </Section>
      <CtaBand />
    </SitePage>
  );
}

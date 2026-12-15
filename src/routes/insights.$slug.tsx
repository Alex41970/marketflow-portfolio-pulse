import { createFileRoute, Link, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { SitePage } from "@/components/site/SiteChrome";
import { Container, Cta, Eyebrow, Photo, Reveal, Section } from "@/components/site/ui";
import { CtaBand, InsightCard } from "@/components/site/blocks";
import { BRAND } from "@/lib/brand";
import { IMG } from "@/lib/images";
import { INSIGHTS, insightBySlug, type InsightBlock } from "@/lib/insights";

export const Route = createFileRoute("/insights/$slug")({
  loader: ({ params }) => {
    const article = insightBySlug(params.slug);
    if (!article) throw notFound();
    return article;
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: `Insights — ${BRAND.name}` }, { name: "robots", content: "noindex" }] };
    const title = `${loaderData.title} — ${BRAND.name}`;
    return {
      meta: [
        { title }, { name: "description", content: loaderData.summary },
        { property: "og:title", content: title }, { property: "og:description", content: loaderData.summary },
        { property: "og:type", content: "article" }, { name: "twitter:card", content: "summary" },
      ],
      links: [{ rel: "canonical", href: `/insights/${loaderData.slug}` }],
    };
  },
  component: Page,
  notFoundComponent: Missing,
  errorComponent: Failed,
});

function Shell({ title, body }: { title: string; body: string }) {
  return (
    <SitePage>
      <Container narrow className="py-28 md:py-40">
        <Eyebrow>Insights</Eyebrow>
        <h1 className="display mt-6 text-5xl md:text-6xl">{title}</h1>
        <p className="mt-6 text-[17px] leading-[1.7] text-ink-soft">{body}</p>
        <Cta to="/insights" variant="navy" className="mt-10">All insights</Cta>
      </Container>
    </SitePage>
  );
}
function Missing() { return <Shell title="This guide could not be found" body="It may have been moved or withdrawn. The current guides are listed under Insights." />; }
function Failed({ error }: ErrorComponentProps) {
  console.error(error);
  return <Shell title="This guide did not load" body="Something went wrong on our side. Please try again in a moment." />;
}

function Block({ b }: { b: InsightBlock }) {
  if ("h" in b) return <h2>{b.h}</h2>;
  if ("ul" in b) return <ul>{b.ul.map((li) => <li key={li}>{li}</li>)}</ul>;
  if ("note" in b) return <p className="border-l border-gold pl-5 text-[15px] text-ink-soft">{b.note}</p>;
  return <p>{b.p}</p>;
}

function Page() {
  const a = Route.useLoaderData();
  const others = INSIGHTS.filter((x) => x.slug !== a.slug).slice(0, 3);
  return (
    <SitePage>
      <article>
        <header className="bg-paper">
          <Container narrow className="pb-14 pt-10 md:pb-20 lg:pt-14">
            <Link to="/insights" className="group inline-flex items-center gap-2.5 text-xs text-ink-soft transition-colors hover:text-navy">
              <ArrowLeft aria-hidden className="size-3.5 transition-transform duration-300 group-hover:-translate-x-1" strokeWidth={1.5} />All insights
            </Link>
            <p className="label-caps animate-rise mt-10 flex items-center gap-3 text-gold-ink">{a.category}<span aria-hidden className="h-px w-5 bg-gold" /><span className="text-ink-soft">{a.minutes} min read</span></p>
            <h1 className="display animate-rise mt-6 text-[2.6rem] text-balance [animation-delay:80ms] md:text-6xl">{a.title}</h1>
            <p className="lead-serif animate-rise mt-8 text-[1.4rem] text-ink-soft [animation-delay:180ms] md:text-[1.6rem]">{a.summary}</p>
          </Container>
        </header>
        <Container><Photo img={IMG[a.img]} alt={a.alt} priority className="aspect-[16/9] md:aspect-[21/9]" imgClassName="animate-settle" /></Container>
        <Container narrow className="py-16 md:py-24">
          <div className="site-prose text-[18px] leading-[1.8] text-navy/90">
            {a.body.map((b, i) => <Block key={i} b={b} />)}
          </div>
          <div className="mt-16 flex flex-wrap items-center justify-between gap-6 border-t border-line pt-8">
            <p className="max-w-md text-sm leading-relaxed text-ink-soft">A guide from {BRAND.name}. It describes how things work and is not tax, legal or investment advice.</p>
            <Cta to="/contact" variant="outline" arrow={false}>Ask the bank</Cta>
          </div>
        </Container>
      </article>

      <Section tone="white">
        <Eyebrow>More guides</Eyebrow>
        <div className="mt-12 grid gap-x-8 gap-y-14 md:grid-cols-3">
          {others.map((o, i) => <Reveal key={o.slug} delay={i * 100}><InsightCard a={o} /></Reveal>)}
        </div>
      </Section>
      <CtaBand />
    </SitePage>
  );
}

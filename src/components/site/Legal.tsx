import type { ReactNode } from "react";
import { SitePage } from "@/components/site/SiteChrome";
import { Section, TextLink } from "@/components/site/ui";
import { PlainHero } from "@/components/site/blocks";

export type LegalSection = { id: string; title: string; body: ReactNode };

/** Layout for the legal documents: an index down the side, numbered sections beside it. */
export function LegalPage({ title, lead, notice, sections }: { title: string; lead: string; notice: string; sections: LegalSection[] }) {
  return (
    <SitePage>
      <PlainHero crumbs={[{ label: title }]} eyebrow="Legal" title={title} lead={lead} />
      <Section tone="white">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <nav aria-label="Contents" className="lg:col-span-4">
            <div className="lg:sticky lg:top-32">
              <p className="label-caps text-gold-ink">Contents</p>
              <ol className="mt-6 border-t border-line text-[15px]">
                {sections.map((s, i) => (
                  <li key={s.id} className="border-b border-line">
                    <a href={`#${s.id}`} className="flex gap-4 py-3.5 text-navy transition-colors hover:text-primary"><span className="num w-6 text-xs leading-6 text-gold-ink">{String(i + 1).padStart(2, "0")}</span>{s.title}</a>
                  </li>
                ))}
              </ol>
              <TextLink to="/contact" className="mt-8">Questions about this document</TextLink>
            </div>
          </nav>
          <div className="lg:col-span-8">
            <p role="note" className="border-l-2 border-gold bg-sand p-6 text-[15px] leading-[1.7] text-navy md:p-8"><span className="label-caps mb-3 block text-gold-ink">Draft for review</span>{notice}</p>
            {sections.map((s, i) => (
              <section key={s.id} id={s.id} className="scroll-mt-32 border-b border-line py-12 last:border-b-0">
                <p className="num label-caps text-gold-ink">{String(i + 1).padStart(2, "0")}</p>
                <h2 className="headline mt-4 text-[2rem] md:text-[2.4rem]">{s.title}</h2>
                <div className="site-prose mt-6 max-w-2xl text-[17px] leading-[1.75] text-ink-soft">{s.body}</div>
              </section>
            ))}
          </div>
        </div>
      </Section>
    </SitePage>
  );
}

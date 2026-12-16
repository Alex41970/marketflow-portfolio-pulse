import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { SitePage } from "@/components/site/SiteChrome";
import { Eyebrow, Photo, Reveal, Section } from "@/components/site/ui";
import { PlainHero } from "@/components/site/blocks";
import { ContactForm } from "@/components/site/Bank";
import { useBrand } from "@/lib/useBrand";
import { IMG } from "@/lib/images";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/contact")({
  head: () => pageHead("Contact", "Write to the bank about opening an account, private banking, term deposits or an existing relationship.", "/contact"),
  component: Page,
});

const BEFORE = [
  { to: "/open-an-account", label: "Becoming a client", title: "What to prepare before you register" },
  { to: "/help", label: "Existing clients", title: "Answers in the help center" },
  { to: "/fees", label: "Charges", title: "The schedule of charges" },
] as const;

function Page() {
  const b = useBrand();
  return (
    <SitePage>
      <PlainHero crumbs={[{ label: "The Bank", to: "/about" }, { label: "Contact" }]} eyebrow="Contact" title="Write to the bank" lead="Your message is read by a member of the bank's team and answered at the address you give." />

      <Section tone="white">
        <div className="grid gap-16 lg:grid-cols-12 lg:gap-20">
          <div className="lg:col-span-7"><ContactForm /></div>
          <aside className="lg:col-span-5">
            <Reveal className="group"><Photo img={IMG.lounge} alt="A quiet client lounge with rattan armchairs and louvred shutters" className="aspect-[4/3]" /></Reveal>
            <dl className="mt-10 border-t border-line text-[15px]">
              <div className="grid grid-cols-[8rem_minmax(0,1fr)] gap-6 border-b border-line py-5">
                <dt className="label-caps pt-1 text-gold-ink">The bank</dt>
                <dd><span className="font-serif text-lg">{b.name}</span><span className="mt-1 block text-ink-soft">Panama City, Republic of Panama</span></dd>
              </div>
              <div className="grid grid-cols-[8rem_minmax(0,1fr)] gap-6 border-b border-line py-5">
                <dt className="label-caps pt-1 text-gold-ink">Hours</dt>
                <dd className="leading-relaxed text-ink-soft">Panama keeps UTC−5 all year. Messages received outside the bank's working day are read on the next one.</dd>
              </div>
              <div className="grid grid-cols-[8rem_minmax(0,1fr)] gap-6 border-b border-line py-5">
                <dt className="label-caps pt-1 text-gold-ink">Clients</dt>
                <dd className="leading-relaxed text-ink-soft">Please write from the email address registered with the bank, and never include passwords or card details.</dd>
              </div>
            </dl>
          </aside>
        </div>
      </Section>

      <Section>
        <Eyebrow>Before you write</Eyebrow>
        <div className="mt-10 grid border-t border-line md:grid-cols-3">
          {BEFORE.map((it) => (
            <Link key={it.to} to={it.to} className="group flex flex-col justify-between gap-10 border-b border-line py-8 transition-colors duration-300 hover:bg-sand md:border-b-0 md:border-l md:px-9 md:py-10 md:first:border-l-0">
              <span className="label-caps text-gold-ink">{it.label}</span>
              <span className="flex items-end justify-between gap-4">
                <span className="headline text-[1.7rem] text-balance">{it.title}</span>
                <ArrowUpRight aria-hidden className="mb-1 size-5 shrink-0 text-gold-ink transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" strokeWidth={1.25} />
              </span>
            </Link>
          ))}
        </div>
      </Section>
    </SitePage>
  );
}

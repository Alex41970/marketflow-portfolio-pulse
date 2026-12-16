import { createFileRoute } from "@tanstack/react-router";
import { SitePage } from "@/components/site/SiteChrome";
import { Section, SectionHead } from "@/components/site/ui";
import { CtaBand, HairlineList, PlainHero, Related } from "@/components/site/blocks";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/online-traceability")({
  head: () => pageHead("What an online search will and will not return", "What an online search can reveal about a company, an account or a client structure, and how verification is handled.", "/online-traceability"),
  component: Page,
});

const FINDABLE = [
  "That a company exists, and its incorporation deed",
  "The registered agent and, sometimes, nominated officers",
  "The bank's licence and supervised status",
];

const NOT_FINDABLE = [
  "Who owns the shares or is the beneficiary",
  "That an account exists, and its balance",
  "Our client list and the assets held in custody",
];

function Page() {
  return (
    <SitePage>
      <PlainHero
        crumbs={[{ label: "The Bank", to: "/about" }, { label: "Banking secrecy", to: "/banking-secrecy" }, { label: "What an online search will and will not return" }]}
        eyebrow="Confidentiality"
        title="What an online search will and will not return"
        lead="What an online search can reveal about a company, an account or a client structure, and how verification is handled."
      />
      <Section id="search">
        <SectionHead
          eyebrow="Online traceability"
          title="What an online search will and will not return"
          lead="Open-source research on a client, a structure or on us will often come back thin. It is a consequence of the legal framework, not an omission: the absence of a public record is the protection."
          className="mb-14 md:mb-20"
        />
        <div className="grid gap-12 md:grid-cols-2 md:gap-16">
          <div>
            <p className="label-caps text-gold-ink">Publicly findable</p>
            <HairlineList className="mt-6" items={FINDABLE} />
          </div>
          <div>
            <p className="label-caps text-gold-ink">Not findable</p>
            <HairlineList className="mt-6" items={NOT_FINDABLE} />
          </div>
        </div>
        <p className="mt-12 max-w-3xl text-[17px] leading-[1.7] text-ink-soft">
          Verification happens through the bank and the resident agent, on request and with the client's consent.
        </p>
      </Section>
      <Related title="Confidentiality" items={[
        { to: "/banking-secrecy", label: "Banking secrecy", title: "Confidentiality and its limits" },
        { to: "/how-secrecy-is-kept", label: "How secrecy is kept", title: "Six practices, applied to every file" },
        { to: "/online-traceability", label: "What a search returns", title: "What is publicly findable" },
        { to: "/confidentiality-legal-basis", label: "Legal basis", title: "The provisions behind confidentiality" },
      ]} />
      <CtaBand />
    </SitePage>
  );
}

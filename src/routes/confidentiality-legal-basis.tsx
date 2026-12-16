import { createFileRoute } from "@tanstack/react-router";
import { SitePage } from "@/components/site/SiteChrome";
import { Section, SectionHead } from "@/components/site/ui";
import { CtaBand, SpecTable, PlainHero, Related } from "@/components/site/blocks";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/confidentiality-legal-basis")({
  head: () => pageHead("Legal basis for confidentiality", "The legal provisions cited for banking secrecy, confidentiality and personal data protection in Panama.", "/confidentiality-legal-basis"),
  component: Page,
});

const LEGAL_BASIS: [string, string][] = [
  ["Commercial Code, art. 89", "Banking secrecy; records, correspondence and commercial documents may be disclosed only under a court order issued in accordance with that article."],
  ["Law 52 of 1917", "Origin of the secrecy obligation in Panamanian banking, extended over a century of subsequent regulation."],
  ["Decree-Law 9 of 1998 (Banking Law)", "Codifies banking and administrative reserve; breach is punishable, with exceptions channelled through the Superintendency of Banks."],
  ["Law 25 of 1995, art. 35", "Private interest foundations; violation of secrecy and confidentiality provisions is sanctioned."],
  ["Law 2 of 2011", "Immobilisation of bearer shares; ownership data held by the resident agent, not on a public file."],
  ["Law 81 of 2019 and Executive Decree 285 of 2021", "Personal data protection; banking databases governed by special law remain outside the general regime, in line with sectoral secrecy."],
];

function Page() {
  return (
    <SitePage>
      <PlainHero
        crumbs={[{ label: "The Bank", to: "/about" }, { label: "Banking secrecy", to: "/banking-secrecy" }, { label: "Legal basis for confidentiality" }]}
        eyebrow="Confidentiality"
        title="Legal basis for confidentiality"
        lead="The legal provisions cited for banking secrecy, confidentiality and personal data protection in Panama."
      />
      <Section id="legal" tone="sand">
        <SectionHead
          eyebrow="Legal basis"
          title="The provisions the obligation rests on"
          lead="Banking secrecy in Panama is not a house rule. It is written into the Commercial Code, the Banking Law and a century of regulation around them."
          className="mb-14 md:mb-20"
        />
        <SpecTable rows={LEGAL_BASIS} className="max-w-4xl" />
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

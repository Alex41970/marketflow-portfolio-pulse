import { createFileRoute } from "@tanstack/react-router";
import { SitePage } from "@/components/site/SiteChrome";
import { Section, SectionHead } from "@/components/site/ui";
import { CtaBand, HairlineList, PlainHero, Related } from "@/components/site/blocks";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/how-secrecy-is-kept")({
  head: () => pageHead("How secrecy is kept", "Six practices for handling correspondence, records and access to client information.", "/how-secrecy-is-kept"),
  component: Page,
});

const PRACTICES = [
  "Correspondence addressed by client code only",
  "No public register of beneficiaries",
  "End-to-end encrypted communications",
  "Staff bound by confidentiality clauses",
  "No commercial disclosure to third parties",
  "Data access only on logged written request",
];

function Page() {
  return (
    <SitePage>
      <PlainHero
        crumbs={[{ label: "The Bank", to: "/about" }, { label: "Banking secrecy", to: "/banking-secrecy" }, { label: "How secrecy is kept" }]}
        eyebrow="Confidentiality"
        title="How secrecy is kept"
        lead="Six practices for handling correspondence, records and access to client information."
      />
      <Section id="practices" tone="white">
        <SectionHead
          eyebrow="How secrecy is kept"
          title="Six practices, applied to every file"
          lead="Confidentiality is not a promise on a page. It is a set of working habits, each one visible in how the bank handles your correspondence, your records and your staff."
          className="mb-14 md:mb-20"
        />
        <HairlineList items={PRACTICES} />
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

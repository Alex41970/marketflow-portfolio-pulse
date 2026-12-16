import { createFileRoute } from "@tanstack/react-router";
import { SitePage } from "@/components/site/SiteChrome";
import { Section, SectionHead, TextLink } from "@/components/site/ui";
import { CtaBand, PlainHero, Related } from "@/components/site/blocks";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/banking-secrecy")({
  head: () => pageHead(
    "Privacy, banking secrecy and online traceability",
    "How banking secrecy is kept in Panama, what an online search will and will not return about a client or a structure, and the legal provisions the obligation rests on.",
    "/banking-secrecy",
  ),
  component: Page,
});

function Page() {
  return (
    <SitePage>
      <PlainHero
        crumbs={[{ label: "The Bank", to: "/about" }, { label: "Banking secrecy" }]}
        eyebrow="Confidentiality"
        title="Privacy, banking secrecy and online traceability"
        lead="Offshore banks operate, by definition, at a high level of confidentiality. In Panama banking secrecy is protected by law: the institution does not disclose client identity, account balances or the nature of transactions without a reasoned request from the account holder or a competent authority."
      />

      <Section id="limits" tone="navy">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-20">
          <div className="lg:col-span-5">
            <SectionHead dark eyebrow="Its limits" title="Confidentiality is high, not absolute" />
          </div>
          <div className="lg:col-span-7">
            <p className="text-[17px] leading-[1.75] text-navy-muted">
              Due diligence obligations and the automatic exchanges of information under the CRS agreements signed by
              the Republic of Panama, together with FATCA, remain in force. The authorities reach the data through a
              defined procedure, and every client receives a full notice before signing.
            </p>
            <TextLink to="/contact" dark className="mt-10">Write to the bank</TextLink>
          </div>
        </div>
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

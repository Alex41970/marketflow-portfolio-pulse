import { createFileRoute } from "@tanstack/react-router";
import { SitePage } from "@/components/site/SiteChrome";
import { Section, SectionHead, TextLink } from "@/components/site/ui";
import { CtaBand, HairlineList, PlainHero, Related, SpecTable, SubNav } from "@/components/site/blocks";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/banking-secrecy")({
  head: () => pageHead(
    "Privacy, banking secrecy and online traceability",
    "How banking secrecy is kept in Panama, what an online search will and will not return about a client or a structure, and the legal provisions the obligation rests on.",
    "/banking-secrecy",
  ),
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
        crumbs={[{ label: "The Bank", to: "/about" }, { label: "Banking secrecy" }]}
        eyebrow="Confidentiality"
        title="Privacy, banking secrecy and online traceability"
        lead="Offshore banks operate, by definition, at a high level of confidentiality. In Panama banking secrecy is protected by law: the institution does not disclose client identity, account balances or the nature of transactions without a reasoned request from the account holder or a competent authority."
      />

      <SubNav items={[
        { id: "practices", label: "How secrecy is kept" },
        { id: "search", label: "What a search returns" },
        { id: "legal", label: "Legal basis" },
        { id: "limits", label: "Its limits" },
      ]} />

      <Section id="practices" tone="white">
        <SectionHead
          eyebrow="How secrecy is kept"
          title="Six practices, applied to every file"
          lead="Confidentiality is not a promise on a page. It is a set of working habits, each one visible in how the bank handles your correspondence, your records and your staff."
          className="mb-14 md:mb-20"
        />
        <HairlineList items={PRACTICES} />
      </Section>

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

      <Section id="legal" tone="sand">
        <SectionHead
          eyebrow="Legal basis"
          title="The provisions the obligation rests on"
          lead="Banking secrecy in Panama is not a house rule. It is written into the Commercial Code, the Banking Law and a century of regulation around them."
          className="mb-14 md:mb-20"
        />
        <SpecTable rows={LEGAL_BASIS} className="max-w-4xl" />
      </Section>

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

      <Related title="The Bank" items={[
        { to: "/security", label: "Security", title: "How your account is protected" },
        { to: "/privacy", label: "Legal", title: "Privacy Notice" },
        { to: "/about", label: "About", title: "How the bank works" },
      ]} />
      <CtaBand />
    </SitePage>
  );
}

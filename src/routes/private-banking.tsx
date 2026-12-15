import { createFileRoute } from "@tanstack/react-router";
import { Hash, TrendingUp, UserRound, Wallet } from "lucide-react";
import { ContentPage, FeatureGrid, KeyValueTable, Photo, Section, Split, Steps, pageHead } from "@/components/site/Sections";
import { IMG } from "@/lib/images";

export const Route = createFileRoute("/private-banking")({
  head: () => pageHead("Private Banking", "Current and numbered accounts, term deposits and tiered private banking service.", "/private-banking"),
  component: Page,
});

function Page() {
  return (
    <ContentPage eyebrow="Private Banking" title="A relationship, not a product shelf" sub="Accounts for individuals and businesses, held in dollars, balboas or euros, with a banker responsible for your file.">
      <Section eyebrow="Services" title="What the bank provides">
        <FeatureGrid cols={4} items={[
          { icon: Wallet, title: "Multi-currency Current Account", body: "Choose US dollars, Panamanian balboas or euros as your base currency when you register." },
          { icon: Hash, title: "Numbered Account", body: "Day-to-day correspondence refers to the account by number." },
          { icon: TrendingUp, title: "Term Deposit", body: "Fixed-rate placements. The current rates are shown in your client area." },
          { icon: UserRound, title: "Personal and business", body: "Open in your own name or in the name of a company you represent." },
        ]} />
      </Section>
      <Section muted>
        <Split title="Service tiers" body="Every client is assigned a tier by the bank. The tier reflects the scope of the relationship and is shown in your client area." bullets={["Silver", "Gold", "Platinum", "Private"]} visual={<Photo src={IMG.advisorMeeting} alt="A private banker in conversation with a client" />} />
      </Section>
      <Section eyebrow="Opening an account" title="Three steps">
        <Steps items={[
          { title: "Register", body: "Give your personal details, country and tax residence, then choose your account type and base currency." },
          { title: "Verify", body: "Upload a passport, a utility bill and proof of residence in your client area. The bank reviews each document." },
          { title: "Fund", body: "Send funds by wire using the instructions in your client area. Your account is credited once the payment is confirmed." },
        ]} />
      </Section>
      <Section muted eyebrow="At a glance" title="Account features">
        <KeyValueTable head={["Feature", "Detail"]} rows={[
          ["Base currencies", "USD, PAB, EUR"],
          ["Account identifier", "Issued at registration"],
          ["Outgoing wires", "Released by the bank; larger wires are held for approval"],
          ["Statements", "Monthly, printable, with CSV export"],
          ["Virtual cards", "Up to three per client"],
        ]} />
      </Section>
    </ContentPage>
  );
}

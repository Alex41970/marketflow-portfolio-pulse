import { createFileRoute } from "@tanstack/react-router";
import { Eye, FileCheck2, KeyRound, Lock, ScrollText, ShieldCheck } from "lucide-react";
import { ContentPage, Faq, FeatureGrid, Photo, Section, Split, pageHead } from "@/components/site/Sections";
import { IMG } from "@/lib/images";

export const Route = createFileRoute("/security")({
  head: () => pageHead("Security", "How the bank protects your account, your documents and your instructions.", "/security"),
  component: Page,
});

function Page() {
  return (
    <ContentPage eyebrow="Security" title="Protection of your account and your information" sub="How access is controlled, how instructions are checked, and what the bank will never ask of you.">
      <Section eyebrow="Access" title="Your account">
        <FeatureGrid items={[
          { icon: KeyRound, title: "Passwords", body: "Passwords are stored in hashed form. No member of the bank's staff can read yours." },
          { icon: Lock, title: "Confirmed email", body: "A new account is opened only once its email address has been confirmed." },
          { icon: Eye, title: "Temporary passwords", body: "If the bank issues a temporary password, you are required to replace it when you next sign in." },
        ]} />
      </Section>
      <Section muted eyebrow="Controls" title="Your funds and documents">
        <FeatureGrid items={[
          { icon: ShieldCheck, title: "Released by the bank", body: "An outgoing wire debits your account only when the bank releases it. Wires above 10,000 are held for approval." },
          { icon: FileCheck2, title: "Private documents", body: "Verification documents are stored privately. They are visible to you and to the bank's review team only." },
          { icon: ScrollText, title: "Audit trail", body: "Every action taken by the bank on your account is recorded with its author and reason." },
        ]} />
      </Section>
      <Section>
        <Split title="What the bank will never ask" body="Be cautious of any message that claims to come from the bank and presses you to act quickly." bullets={["Your password or a card security code, by email or telephone", "A payment to an account not shown in your client area", "Remote access to your computer or telephone"]} visual={<Photo src={IMG.securityLock} alt="A secured vault door" />} />
      </Section>
      <Section muted eyebrow="Questions" title="Security in brief">
        <Faq items={[
          ["Can the bank see my password?", "No. The bank can send you a reset link or issue a temporary password, but cannot read the one you have set."],
          ["Who can see my documents?", "You and the bank's review team. Files are held in private storage and opened through short-lived links."],
          ["How do I report a concern?", "Use the contact form and choose Existing client as the subject. Do not include passwords or card details."],
        ]} />
      </Section>
    </ContentPage>
  );
}

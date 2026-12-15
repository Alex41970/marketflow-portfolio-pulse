import { createFileRoute } from "@tanstack/react-router";
import { ArrowLeftRight, CreditCard, Snowflake } from "lucide-react";
import { ContentPage, Faq, FeatureGrid, Section, Steps, pageHead } from "@/components/site/Sections";

export const Route = createFileRoute("/virtual-cards")({
  head: () => pageHead("Virtual Cards", "Virtual cards funded from your current account. Credit cards are in preparation.", "/virtual-cards"),
  component: Page,
});

function Page() {
  return (
    <ContentPage eyebrow="Virtual Cards" title="Cards you fund from your account" sub="Issue a virtual card in your client area, place on it only what you intend to spend, and freeze it whenever you wish.">
      <Section eyebrow="How it works" title="Issue, fund, control">
        <FeatureGrid items={[
          { icon: CreditCard, title: "Issued at once", body: "Create a card from the Cards section of your client area. You may hold up to three and name each one." },
          { icon: ArrowLeftRight, title: "Funded on demand", body: "Move money between your current account and a card in either direction. Transfers between the two are immediate." },
          { icon: Snowflake, title: "Frozen in a moment", body: "Freeze a card to stop it being funded, and unfreeze it when you are ready to use it again." },
        ]} />
      </Section>
      <Section muted eyebrow="Getting started" title="Three steps">
        <Steps items={[
          { title: "Open your account", body: "Register and fund your current account." },
          { title: "Create a card", body: "Choose New virtual card and give it a name." },
          { title: "Add money", body: "Move the amount you need from your account to the card." },
        ]} />
      </Section>
      <Section eyebrow="Questions" title="Virtual cards in brief">
        <Faq items={[
          ["In which currency is a card held?", "In the base currency of your account. No conversion takes place between your account and your card."],
          ["How many cards may I hold?", "Up to three virtual cards per client."],
          ["Can I take money back off a card?", "Yes. Move any unused balance back to your current account at any time, provided the card is not frozen."],
          ["When will credit cards be available?", "Credit cards are in preparation. They will appear in the Cards section of your client area once they are offered."],
        ]} />
      </Section>
    </ContentPage>
  );
}

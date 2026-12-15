import { createFileRoute } from "@tanstack/react-router";
import { SitePage } from "@/components/site/SiteChrome";
import { Cta, Eyebrow, Section, SectionHead, TextLink } from "@/components/site/ui";
import { Columns, CtaBand, Faq, HairlineList, InsightCard, Related, SplitHero, Steps, SubNav } from "@/components/site/blocks";
import { IMG } from "@/lib/images";
import { insightBySlug } from "@/lib/insights";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/security")({
  head: () => pageHead("Security", "How the bank protects your account, your funds and your documents, what it will never ask of you, and what to do if something seems wrong.", "/security"),
  component: Page,
});

function Page() {
  const guide = insightBySlug("signs-of-payment-fraud");
  return (
    <SitePage>
      <SplitHero img={IMG.vault} alt="A wall of brass safe-deposit boxes in low light" crumbs={[{ label: "The Bank", to: "/about" }, { label: "Security" }]} eyebrow="Security" title="Protection you can see the workings of" lead="How access to your account is controlled, how your instructions are checked before money moves, and what the bank will never ask of you.">
        <Cta to="/contact" variant="navy" size="lg" arrow={false}>Report a concern</Cta>
      </SplitHero>
      <SubNav items={[{ id: "access", label: "Access" }, { id: "funds", label: "Your funds" }, { id: "documents", label: "Your documents" }, { id: "never", label: "What we never ask" }, { id: "wrong", label: "If something is wrong" }, { id: "questions", label: "Questions" }]} />

      <Section id="access" tone="white">
        <SectionHead eyebrow="Access" title="Your account opens for you alone" lead="Three controls stand between your account and anyone who is not you." className="mb-14 md:mb-20" />
        <Columns numbered items={[
          { title: "A password only you know", body: "Passwords are stored in hashed form. No member of the bank's staff can read yours, and none will ever need to." },
          { title: "Reset links sent only to you", body: "A forgotten password is reset through a link sent to your registered email address, and nowhere else." },
          { title: "Temporary passwords that expire in use", body: "If the bank issues you a temporary password, you are required to replace it with your own the next time you sign in." },
        ]} />
      </Section>

      <Section id="funds">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-20">
          <div className="lg:col-span-5">
            <SectionHead eyebrow="Your funds" title="Money moves when the bank releases it" />
            <p className="mt-6 text-[17px] leading-[1.7] text-ink-soft">An instruction is a request. Between your request and the movement of funds stands a check by the bank, and for larger sums a second one.</p>
            <TextLink to="/online-banking" className="mt-9">How transfers work</TextLink>
          </div>
          <div className="lg:col-span-7">
            <HairlineList items={[
              <><strong className="font-medium">Released by the bank.</strong> An outgoing wire debits your account only when the bank releases it.</>,
              <><strong className="font-medium">Held above 10,000.</strong> Larger wires wait for approval and show as Awaiting approval until then.</>,
              <><strong className="font-medium">Set aside at once.</strong> A pending transfer is deducted from your available balance, so it cannot be spent twice.</>,
              <><strong className="font-medium">Credited on confirmation.</strong> Incoming funds are added once the bank has confirmed the payment.</>,
              <><strong className="font-medium">Recorded with its author.</strong> Every action the bank takes on your account is logged with who took it and why.</>,
            ]} />
          </div>
        </div>
      </Section>

      <Section id="documents" tone="sand">
        <SectionHead eyebrow="Your documents" title="Seen by you and by the review team" className="mb-14 md:mb-20" />
        <Columns numbered items={[
          { title: "Private storage", body: "Verification documents are kept in private storage. They are not reachable by a public link." },
          { title: "Short-lived access", body: "When a reviewer opens a file, it is through a link that expires shortly afterwards." },
          { title: "A clear outcome", body: "Each document is Approved or Rejected. A rejection always states its reason, and a replacement returns to review." },
        ]} />
      </Section>

      <Section id="never" tone="navy">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-20">
          <div className="lg:col-span-5">
            <SectionHead dark eyebrow="What we never ask" title="If a message asks for any of these, it is not from us" />
            <p className="mt-6 text-[17px] leading-[1.7] text-navy-muted">Be cautious of anything that claims to come from the bank and presses you to act quickly. Urgency is the fraudster's oldest tool.</p>
          </div>
          <div className="lg:col-span-7">
            <HairlineList dark items={[
              "Your password, by email, by telephone or in a message",
              "A card number or card security code",
              "A payment to an account that is not shown in your client area",
              "Remote access to your computer or your telephone",
              "That you install an application in order to keep your account open",
            ]} />
          </div>
        </div>
      </Section>

      <Section id="wrong" tone="white">
        <div className="mb-16 flex flex-col justify-between gap-8 md:mb-20 md:flex-row md:items-end">
          <SectionHead eyebrow="If something is wrong" title="Three things to do, in this order" />
          <Cta to="/contact" variant="navy" className="self-start md:self-auto">Write to the bank</Cta>
        </div>
        <Steps items={[
          { title: "Stop", body: "Do not reply to the message, follow its links or call the numbers it gives. Nothing genuine is lost by waiting an hour." },
          { title: "Change your password", body: "From Settings in your client area, or with Forgot password on the sign-in page if you cannot sign in." },
          { title: "Tell the bank", body: "Use the contact form and choose Existing client. Describe what happened. Do not include passwords or card details." },
        ]} />
      </Section>

      {guide && (
        <Section>
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4"><Eyebrow>Further reading</Eyebrow><p className="lead-serif mt-6 text-[1.6rem] text-navy">Fraud rarely looks like fraud. It looks like an ordinary request with one thing out of place.</p></div>
            <div className="lg:col-span-8"><InsightCard a={guide} large /></div>
          </div>
        </Section>
      )}

      <Section id="questions" tone="white">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4"><SectionHead eyebrow="Questions" title="Security in brief" /><TextLink to="/help" className="mt-8">Help centre</TextLink></div>
          <div className="lg:col-span-8">
            <Faq items={[
              ["Can the bank see my password?", "No. The bank can send you a reset link or issue a temporary password, but it cannot read the one you have set."],
              ["Who can see my documents?", "You and the bank's review team. Files are held in private storage and opened through short-lived links."],
              ["Why was my transfer not sent at once?", "Every outgoing wire is released by the bank after its checks. Wires above 10,000 are held for approval first."],
              ["I received an email asking me to confirm my details.", "Do not follow its links. Reach your client area by typing the address yourself, and tell the bank through the contact form."],
              ["How do I report a concern?", "Use the contact form and choose Existing client as the subject. Do not include passwords or card details."],
            ]} />
          </div>
        </div>
      </Section>

      <Related title="The Bank" items={[
        { to: "/online-banking", label: "Client area", title: "Online banking" },
        { to: "/about", label: "About", title: "How the bank works" },
        { to: "/help", label: "Support", title: "Help centre" },
      ]} />
      <CtaBand />
    </SitePage>
  );
}

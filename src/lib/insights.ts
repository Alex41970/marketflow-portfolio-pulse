import type { ImgKey } from "@/lib/images";

export type InsightBlock = { h: string } | { p: string } | { ul: string[] } | { note: string };
export type Insight = {
  slug: string;
  category: "Guide" | "Jurisdiction" | "Security";
  title: string;
  summary: string;
  minutes: number;
  img: ImgKey;
  alt: string;
  body: InsightBlock[];
};

/** A small, fixed set of evergreen guides. If this grows into a regular publication, move it to the database. */
export const INSIGHTS: Insight[] = [
  {
    slug: "reading-a-wire-instruction",
    category: "Guide",
    title: "Reading a wire instruction, line by line",
    summary: "Most delayed transfers are delayed by one wrong line. What each field is for, and which ones deserve the most care.",
    minutes: 4,
    img: "globe",
    alt: "An antique globe turned to the Americas on a library table",
    body: [
      { p: "An international wire is a message passed between banks. Each line tells one of them what to do. When a transfer goes astray, the cause is almost always a detail in one of these lines rather than anything dramatic." },
      { h: "The lines" },
      { ul: [
        "Beneficiary name: the account holder exactly as their bank records it. A trading name in place of a legal name is a common cause of returned payments.",
        "Account number or IBAN: the account to be credited. An IBAN carries check digits, so a mistyped one is usually caught before it leaves.",
        "Bank name and SWIFT or BIC code: eight or eleven characters identifying the receiving bank. The code, not the name, is what routes the payment.",
        "Intermediary bank: some banks receive a given currency through a correspondent. If the beneficiary gives you one, include it.",
        "Reference: free text that travels with the payment. The beneficiary uses it to recognise what the money is for.",
      ] },
      { h: "The reference deserves more care than it gets" },
      { p: "An invoice number, a contract number or the purpose of the payment, in a few plain words. A blank or cryptic reference is the commonest reason a payment sits unallocated at the other end." },
      { h: "Sending a wire from your client area" },
      { p: "Open Transfers and choose Outgoing transfer. Select a saved beneficiary or enter the details, then give the amount, the reference and the execution date. Saving the beneficiary means the details are typed once and checked once." },
      { p: "An outgoing wire debits your account when the bank releases it. Wires above 10,000 are held for approval and show as Awaiting approval until then. Your available balance takes the pending transfer into account in the meantime." },
      { h: "Receiving a wire" },
      { p: "The instructions to give your sender are shown under Transfers, Add funds. Ask the sender to quote the reference shown there. Your account is credited once the payment is confirmed." },
    ],
  },
  {
    slug: "how-a-term-deposit-works",
    category: "Guide",
    title: "How a term deposit works: rate, tenor and maturity",
    summary: "A fixed rate, a fixed term, and interest paid at the end. The arithmetic is short, and worth understanding before you subscribe.",
    minutes: 4,
    img: "hourglass",
    alt: "A brass hourglass on a windowsill above the sea at dusk",
    body: [
      { p: "A term deposit is the simplest agreement a bank offers. You place a sum for a set period; the bank pays a rate that is fixed on the day you subscribe and does not move until the deposit matures." },
      { h: "Three terms to know" },
      { ul: [
        "Principal: the amount you place.",
        "Tenor: the length of the deposit, in months.",
        "Rate: the annual rate of interest, fixed when the deposit is opened.",
      ] },
      { h: "The arithmetic" },
      { p: "Interest is simple interest for the full term: the principal, multiplied by the annual rate, multiplied by the tenor as a fraction of a year. It is paid once, at maturity, together with your principal." },
      { p: "An example with round numbers. A deposit of 50,000 at an annual rate of 3.75% for twelve months earns 1,875.00. The same sum at 3.10% for six months earns 775.00, because six months is half a year. These rates are for illustration; the rates on offer are shown in your client area and fixed on the day you subscribe." },
      { h: "At maturity" },
      { p: "On the maturity date the principal and the interest are credited to your current account. Nothing is rolled over without your instruction. If you wish to place the funds again, you open a new deposit at the rate then on offer." },
      { h: "Closing early" },
      { p: "You may close a deposit before it matures. The principal returns to your current account in full and the interest is forfeited, as set out in the schedule of charges. It follows that a term deposit suits money you are confident you will not need before the date. For the rest, the current account is the right place." },
      { h: "Before you subscribe" },
      { ul: [
        "The deposit is funded from your available balance: the booked balance less any outgoing transfers waiting to be released.",
        "The rate shown when you confirm is the rate you receive, whatever happens to rates afterwards.",
        "Your client area shows each deposit, its maturity date and the interest it will pay.",
      ] },
    ],
  },
  {
    slug: "the-dollar-and-the-balboa",
    category: "Jurisdiction",
    title: "The dollar and the balboa: how Panama's two currencies work",
    summary: "Panama has used the US dollar as legal tender since 1904, alongside a balboa fixed at par. What that means for an account held here.",
    minutes: 3,
    img: "scale",
    alt: "A level brass balance scale on a marble counter",
    body: [
      { p: "Visitors to Panama notice it at the first shop counter: prices are written in balboas and paid in US dollars. The two are the same amount. A coffee marked B/. 3.00 costs three dollars, and the change may come back as a mixture of American and Panamanian coins." },
      { h: "Two names, one value" },
      { p: "The arrangement dates from 1904, shortly after independence, when Panama adopted the US dollar as legal tender and defined its own unit, the balboa, at par with it. The parity has not changed since. Panama mints balboa coins in the same sizes as US coins, but the paper money in circulation is the US dollar." },
      { p: "Because the country does not print its own paper currency, there is no exchange rate to manage against the dollar. For anyone holding dollars this removes a familiar source of worry: no domestic currency sits between your funds and the rest of the world." },
      { h: "What it means for your account" },
      { ul: [
        "You choose one base currency when you register: US dollars, Panamanian balboas or euros.",
        "Your balances, statements and term deposits are kept in that currency. Amounts are not converted between currencies inside your account.",
        "A balboa account and a dollar account hold the same value, unit for unit. Clients who expect to send and receive international wires generally choose dollars, since that is how the payment travels.",
        "A euro account suits clients whose income and commitments are in euros and who prefer not to carry the exchange risk.",
      ] },
      { h: "Choosing a base currency" },
      { p: "The question to ask is a simple one: in which currency are the payments you expect to make and receive? Hold your account in that currency and you avoid converting twice. If your affairs are split, raise it with the bank before you register, since the base currency is set at opening." },
      { note: "This article describes how the currencies work. It is not tax or investment advice." },
    ],
  },
  {
    slug: "preparing-your-documents",
    category: "Guide",
    title: "Preparing your documents for account opening",
    summary: "Three documents, a few practical rules, and the commonest reasons a file is sent back.",
    minutes: 3,
    img: "documents",
    alt: "A travel document, a stack of papers and a pair of glasses on a stone table",
    body: [
      { p: "Every bank must know who its clients are and where they live. The checks are the same in substance everywhere; what differs is how tedious they are made. Here is what to prepare so that yours pass the first time." },
      { h: "The three documents" },
      { ul: [
        "A passport: the photograph page, in colour, valid on the day you upload it.",
        "A utility bill: electricity, water, gas, telephone or internet, in your name and showing your address.",
        "Proof of residence: a document showing where you live, such as a bank statement, a tenancy agreement or a letter from a public authority.",
      ] },
      { h: "How to upload them" },
      { p: "Once registered, open Documents in your client area. Each document is uploaded separately as a JPG, PNG, WebP or PDF of up to 10 MB. A clear photograph taken with a telephone is acceptable; a scan is better." },
      { h: "Why files are sent back" },
      { ul: [
        "The image is cropped. All four corners of the page must be visible.",
        "Glare or blur hides part of the text.",
        "The document has expired, or the bill is an old one.",
        "The name or address does not match the details given at registration.",
        "A screenshot has been sent in place of the document itself.",
      ] },
      { h: "What happens next" },
      { p: "Each document is marked Pending until the bank's review team has looked at it, then Approved or Rejected. A rejection always carries a reason. Upload a replacement and it returns to review; there is no need to start again." },
      { p: "Your files are held in private storage. They are visible to you and to the review team, and to no one else." },
      { note: "The bank may ask for further documents where the law or the nature of an account requires it, for example for a company." },
    ],
  },
  {
    slug: "numbered-accounts",
    category: "Guide",
    title: "Numbered accounts: what they are, and what they are not",
    summary: "A numbered account is a matter of reserve in correspondence. It is not anonymity, and it does not change what the bank must know.",
    minutes: 3,
    img: "vault",
    alt: "A wall of brass safe-deposit boxes in low light",
    body: [
      { p: "Few banking terms carry as much folklore. The reality is more modest, and more useful." },
      { h: "What a numbered account is" },
      { p: "A numbered account is referred to by its number rather than by the holder's name in day-to-day correspondence and on routine paperwork. Fewer people see a name attached to the account in the ordinary course of business." },
      { h: "What it is not" },
      { ul: [
        "It is not anonymous. The bank knows who holds every account.",
        "It is not exempt from verification. The same identity and residence documents are required.",
        "It does not change the bank's legal obligations, including any duty to report where the law requires it.",
        "It does not change how the account works: the same transfers, statements and term deposits apply.",
      ] },
      { h: "Who chooses one" },
      { p: "Clients for whom reserve is a practical matter: those whose correspondence passes through an office, whose affairs are handled by staff, or who simply prefer that their name appear on as little paper as possible." },
      { h: "Choosing at registration" },
      { p: "The choice between a current account and a numbered account is made in the second step of registration, alongside your base currency. If you are unsure which suits you, write to the bank before you register." },
    ],
  },
  {
    slug: "signs-of-payment-fraud",
    category: "Security",
    title: "Five signs a payment request is not genuine",
    summary: "Fraud rarely looks like fraud. It looks like an ordinary request with one thing slightly out of place.",
    minutes: 3,
    img: "phoneKeys",
    alt: "A telephone, a notebook and a ring of keys on a marble counter",
    body: [
      { p: "The frauds that succeed are not ingenious. They rely on a busy person, a plausible message and a little pressure. Each of the following is a reason to stop and check." },
      { h: "1. It is urgent" },
      { p: "The payment must go today, the message says. Urgency is there to stop you checking. A genuine counterparty can wait an hour while you confirm." },
      { h: "2. The bank details have changed" },
      { p: "A supplier, a lawyer or a relative writes to say their account has changed. Confirm by calling a number you already hold, never one given in the message itself." },
      { h: "3. You are asked for a password or a card code" },
      { p: "No one needs your password to help you. The bank will never ask for it, nor for a card security code, by email or by telephone." },
      { h: "4. You are asked to install something or share your screen" },
      { p: "Remote access to your computer or telephone hands over everything on it. The bank will not ask for it." },
      { h: "5. The address is almost right" },
      { p: "A single changed letter in an email address or a website name is easy to miss. Reach your client area by typing the address yourself or from your own bookmark, not from a link in a message." },
      { h: "If something seems wrong" },
      { p: "Do not reply to the message. Write to the bank through the contact form, choosing Existing client as the subject, and do not include passwords or card details. If you believe your password is known to someone else, change it at once under Settings, or use Forgot password on the sign-in page." },
    ],
  },
];

export const insightBySlug = (slug: string) => INSIGHTS.find((a) => a.slug === slug);

import type { ImgKey } from "@/lib/images";

/** Every public page a menu, footer or button can point to. */
export type SitePath =
  | "/" | "/private-banking" | "/account-types" | "/term-deposits" | "/online-banking" | "/fees"
  | "/individuals" | "/business" | "/international-clients" | "/open-an-account"
  | "/why-panama" | "/about" | "/security" | "/banking-secrecy" | "/insights" | "/contact" | "/help"
  | "/how-secrecy-is-kept" | "/online-traceability" | "/confidentiality-legal-basis"
  | "/terms" | "/privacy" | "/auth";

/** Public pages listed for search engines, in menu order. */
export const SITE_PATHS: SitePath[] = [
  "/", "/private-banking", "/account-types", "/term-deposits", "/online-banking", "/fees", "/open-an-account",
  "/individuals", "/business", "/international-clients", "/why-panama",
  "/about", "/security", "/banking-secrecy", "/how-secrecy-is-kept", "/online-traceability", "/confidentiality-legal-basis", "/insights", "/contact", "/help", "/terms", "/privacy",
];

export type NavLink = { to: SitePath; label: string; desc: string };
export type NavGroup = {
  label: string;
  to: SitePath;
  intro: string;
  links: NavLink[];
  feature?: { img: ImgKey; label: string; title: string; to: SitePath };
};

export const NAV: NavGroup[] = [
  {
    label: "Private Banking",
    to: "/private-banking",
    intro: "Accounts, deposits and a named banker, held together in one relationship.",
    links: [
      { to: "/private-banking", label: "Overview", desc: "The relationship, the service tiers and what is included" },
      { to: "/account-types", label: "Accounts", desc: "Current and numbered accounts in dollars, balboas or euros" },
      { to: "/term-deposits", label: "Term deposits", desc: "A rate fixed on the day you subscribe, with a calculator" },
      { to: "/online-banking", label: "Online banking", desc: "Transfers, statements, cards and documents in your client area" },
      { to: "/fees", label: "Fees", desc: "One schedule of charges for every client" },
      { to: "/open-an-account", label: "Opening an account", desc: "Three steps, the documents to prepare and what happens next" },
    ],
    feature: { img: "signing", label: "Become a client", title: "What to prepare before you register", to: "/open-an-account" },
  },
  {
    label: "Who we serve",
    to: "/individuals",
    intro: "Clients whose lives and businesses cross more than one border.",
    links: [
      { to: "/individuals", label: "Individuals and families", desc: "A calm home for savings held in a reserve currency" },
      { to: "/business", label: "Entrepreneurs and companies", desc: "An operating account for trade across the Americas" },
      { to: "/international-clients", label: "International clients", desc: "Banking in Panama while living elsewhere" },
      { to: "/why-panama", label: "Why Panama", desc: "A dollar economy at the crossing of two oceans" },
    ],
    feature: { img: "cascoViejo", label: "The jurisdiction", title: "Why clients choose Panama", to: "/why-panama" },
  },
  { label: "Why Panama", to: "/why-panama", intro: "", links: [] },
  {
    label: "The Bank",
    to: "/about",
    intro: "A deliberately short offering, run by people who answer for each file.",
    links: [
      { to: "/about", label: "About the bank", desc: "Our approach, our principles and where we are" },
      { to: "/security", label: "Security", desc: "How your account, funds and documents are protected" },
      { to: "/insights", label: "Insights", desc: "Plain guides to banking across borders" },
      { to: "/contact", label: "Contact", desc: "Write to the bank's team" },
    ],
    feature: { img: "globe", label: "Insights", title: "Reading a wire instruction, line by line", to: "/insights" },
  },
];

/** A footer link, optionally to one section of a longer page. */
export type FooterLink = { to: SitePath; label: string; hash?: string };

export const FOOTER_COLUMNS: { title: string; links: FooterLink[] }[] = [
  { title: "Private Banking", links: [
    { to: "/private-banking", label: "Overview" }, { to: "/account-types", label: "Accounts" }, { to: "/term-deposits", label: "Term deposits" },
    { to: "/online-banking", label: "Online banking" }, { to: "/fees", label: "Fees" },
  ] },
  { title: "Who we serve", links: [
    { to: "/individuals", label: "Individuals and families" }, { to: "/business", label: "Entrepreneurs and companies" },
    { to: "/international-clients", label: "International clients" }, { to: "/why-panama", label: "Why Panama" },
  ] },
  { title: "The Bank", links: [
    { to: "/about", label: "About the bank" }, { to: "/security", label: "Security" }, { to: "/insights", label: "Insights" }, { to: "/contact", label: "Contact" },
  ] },
  { title: "Confidentiality", links: [
    { to: "/banking-secrecy", label: "Banking secrecy" },
    { to: "/how-secrecy-is-kept", label: "How secrecy is kept" },
    { to: "/online-traceability", label: "What a search returns" },
    { to: "/confidentiality-legal-basis", label: "Legal basis" },
  ] },
  { title: "Client services", links: [
    { to: "/open-an-account", label: "Opening an account" }, { to: "/auth", label: "Client login" }, { to: "/help", label: "Help center" },
  ] },
];

export const LEGAL_LINKS: { to: SitePath; label: string }[] = [
  { to: "/terms", label: "Terms and Conditions" },
  { to: "/privacy", label: "Privacy Notice" },
  { to: "/security", label: "Security" },
  { to: "/fees", label: "Schedule of charges" },
];

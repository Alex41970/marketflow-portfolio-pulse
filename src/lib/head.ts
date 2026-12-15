import { BRAND } from "@/lib/brand";

/** Per-page title and share text. The brand in the title follows the admin's Branding settings after load. */
export function pageMeta(title: string, description: string) {
  const t = `${title} — ${BRAND.name}`;
  return {
    meta: [
      { title: t },
      { name: "description", content: description },
      { property: "og:title", content: t },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  };
}

/** Title, share text and canonical link for a public page. */
export function pageHead(title: string, description: string, path: string) {
  return { ...pageMeta(title, description), links: [{ rel: "canonical", href: path }] };
}

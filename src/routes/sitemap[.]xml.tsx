import { createFileRoute } from "@tanstack/react-router";
import { SITE_PATHS } from "@/components/site/nav";
import { INSIGHTS } from "@/lib/insights";

// Lists the public pages for search engines, on whichever domain the site is served from.
export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const origin = new URL(request.url).origin;
        const paths = [...SITE_PATHS, ...INSIGHTS.map((a) => `/insights/${a.slug}`)];
        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `  <url><loc>${origin}${p === "/" ? "" : p}</loc></url>`).join("\n")}
</urlset>`;
        return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
      },
    },
  },
});

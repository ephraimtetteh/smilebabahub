// app/sitemap.xml/route.ts → /sitemap.xml for search engines (same list as /sitemap).
// A route handler, not app/sitemap.ts: that metadata file would clash with
// the human-readable /sitemap page.
import { SITE_SECTIONS, SITE_URL } from "@/src/lib/siteLinks";

export const dynamic = "force-static";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function GET() {
  const skip = new Set(["/auth/login", "/auth/register", "/account", "/orders"]);
  const seen = new Set<string>();
  const urls: string[] = [];
  for (const s of SITE_SECTIONS) {
    for (const [, href] of s.links) {
      if (skip.has(href) || href.includes("?") || seen.has(href)) continue;
      seen.add(href);
      const home = href === "/";
      urls.push(
        `<url><loc>${esc(SITE_URL + href)}</loc><changefreq>${home ? "daily" : "weekly"}</changefreq><priority>${home ? "1.0" : "0.6"}</priority></url>`,
      );
    }
  }
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join("")}</urlset>`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}

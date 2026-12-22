// app/robots.ts → /robots.txt
import type { MetadataRoute } from "next";
import { SITE_URL } from "@/src/lib/siteLinks";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/account", "/auth/handoff", "/api/", "/vendor", "/marketer/dashboard"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}

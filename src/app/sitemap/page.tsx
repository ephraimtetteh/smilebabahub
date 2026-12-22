// app/sitemap/page.tsx — human sitemap (footer link; was a 404).
// Search engines use /sitemap.xml (app/sitemap.ts) built from the same list.
import type { Metadata } from "next";
import Link from "next/link";
import { PolicyPage } from "@/src/components/legal/PolicyPage";
import { SITE_SECTIONS } from "@/src/lib/siteLinks";

export const metadata: Metadata = {
  title: "Sitemap — SmileBabaHub",
  description: "Every page on SmileBabaHub in one place.",
  alternates: { canonical: "/sitemap" },
};

export default function SitemapPage() {
  return (
    <PolicyPage eyebrow="SITEMAP" title="Everything on" accent="SmileBabaHub.">
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {SITE_SECTIONS.map((s) => (
          <section key={s.title}>
            <h2 className="text-sm font-black tracking-wide text-gray-900">{s.title}</h2>
            <ul className="mt-3 space-y-2">
              {s.links.map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="text-sm text-gray-600 hover:text-gray-900 hover:underline">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </PolicyPage>
  );
}

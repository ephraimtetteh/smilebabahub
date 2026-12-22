// src/components/legal/PolicyPage.tsx — shared layout for policy/help pages
// (returns, cookies, sitemap…). Server component: plain HTML, fast, indexable.
import Link from "next/link";
import type { ReactNode } from "react";

export function PolicyPage({
  eyebrow,
  title,
  accent,
  intro,
  updated,
  children,
}: {
  eyebrow: string;
  title: string;
  accent?: string;
  intro?: ReactNode;
  updated?: string;
  children: ReactNode;
}) {
  return (
    <div className="bg-white pt-16">
      <section className="border-b border-gray-100 bg-gradient-to-br from-yellow-50 to-white">
        <div className="mx-auto max-w-4xl px-6 py-14">
          <p className="text-xs font-black tracking-widest text-yellow-700">{eyebrow}</p>
          <h1 className="mt-3 text-3xl font-black text-gray-900 md:text-5xl">
            {title} {accent && <span className="text-yellow-500">{accent}</span>}
          </h1>
          {intro && <div className="mt-5 max-w-2xl text-gray-600">{intro}</div>}
          {updated && <p className="mt-4 text-xs text-gray-400">Last updated {updated}</p>}
        </div>
      </section>
      <div className="mx-auto max-w-4xl space-y-10 px-6 py-12 text-[15px] leading-7 text-gray-700">{children}</div>
      <section className="border-t border-gray-100 bg-gray-50">
        <div className="mx-auto flex max-w-4xl flex-col items-start gap-3 px-6 py-10 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-gray-600">Still need help? Our team replies fast on WhatsApp.</p>
          <div className="flex gap-3">
            <Link href="/help" className="rounded-2xl bg-gray-900 px-5 py-2.5 text-sm font-black text-white">
              Help Center
            </Link>
            <a
              href="https://wa.me/233269783374"
              className="rounded-2xl bg-green-500 px-5 py-2.5 text-sm font-black text-white"
            >
              WhatsApp us
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

export function Section({ title, children, id }: { title: string; children: ReactNode; id?: string }) {
  return (
    <section id={id} className="scroll-mt-28">
      <h2 className="text-xl font-black text-gray-900 md:text-2xl">{title}</h2>
      <div className="mt-3 space-y-3">{children}</div>
    </section>
  );
}

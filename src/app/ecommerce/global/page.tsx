"use client";
// src/app/ecommerce/global/page.tsx
//
// SmileBaba Global — the full AliExpress catalogue on its own page.
// (Only /ecommerce/global/[id] existed before, so this address was a 404.)
// ?q= opens it on a search, from the shop rails' "See all".

import { Suspense, useEffect, useState } from "react";
import { fetchGlobalStatus } from "@/src/lib/aliexpress";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ChevronRight } from "lucide-react";
import GlobalShopSection from "@/src/components/global/GlobalShopSection";
import { useViewCountry } from "@/src/hooks/useViewCountry";

function GlobalPage() {
  const q = useSearchParams().get("q") ?? "";
  const { country } = useViewCountry();
  // The section hides itself when the shop is off; say so here instead of
  // showing an empty page
  const [enabled, setEnabled] = useState<boolean | null>(null);
  useEffect(() => {
    fetchGlobalStatus().then(setEnabled).catch(() => setEnabled(false));
  }, []);

  return (
    <main className="mx-auto max-w-7xl px-4 pb-20 pt-28 md:px-8 lg:px-16">
      <nav className="mb-4 flex items-center gap-1 text-xs text-gray-400">
        <Link href="/" className="hover:text-gray-600">Home</Link>
        <ChevronRight size={12} />
        <Link href="/ecommerce" className="hover:text-gray-600">E-Commerce</Link>
        <ChevronRight size={12} />
        <span className="text-gray-600">SmileBaba Global</span>
      </nav>

      {/* How it works — for people seeing this for the first time */}
      <div className="mb-2 grid gap-3 sm:grid-cols-3">
        {[
          ["1. Find it here", "Search millions of products, with prices in your currency."],
          ["2. Pay on AliExpress", "Checkout happens on AliExpress, with their buyer protection."],
          ["3. Delivered to you", "Shipped by AliExpress to your address in Ghana or Nigeria."],
        ].map(([t, d]) => (
          <div key={t} className="rounded-2xl border border-gray-100 bg-white p-4">
            <p className="text-sm font-bold text-gray-900">{t}</p>
            <p className="mt-1 text-xs leading-relaxed text-gray-500">{d}</p>
          </div>
        ))}
      </div>

      {enabled === false ? (
        <div className="mt-8 rounded-3xl bg-gray-900 p-8 text-center">
          <p className="text-lg font-extrabold text-white">
            SmileBaba <span className="text-[#FFC105]">Global</span> is taking a short break
          </p>
          <p className="mt-2 text-sm text-white/60">Please check back soon.</p>
          <Link href="/ecommerce" className="mt-5 inline-block rounded-full bg-[#FFC105] px-6 py-2.5 text-sm font-bold text-gray-900">
            Shop SmileBaba sellers
          </Link>
        </div>
      ) : (
        <GlobalShopSection key={q} country={country} initialQuery={q} />
      )}
    </main>
  );
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <GlobalPage />
    </Suspense>
  );
}

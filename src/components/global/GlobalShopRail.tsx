"use client";
// src/components/global/GlobalShopRail.tsx
//
// A compact "SmileBaba Global" strip — a row of AliExpress products with a
// "Shop SmileBaba Global" button to the full page (/ecommerce/global). Used
// where people browse shop listings (the /ads shop view, the home page) so
// they discover it. Renders nothing if the shop is switched off or empty.

import Link from "next/link";
import { useEffect, useState } from "react";
import { Globe, ChevronRight } from "lucide-react";
import GlobalProductCard from "./GlobalProductCard";
import { fetchGlobalStatus, fetchGlobalProducts, type GlobalProduct } from "@/src/lib/aliexpress";

export default function GlobalShopRail({
  country,
  search,
  intro = false,
  className = "",
}: {
  country?: string;
  search?: string;
  /** First-time version: NEW tag and a line on how it works */
  intro?: boolean;
  className?: string;
}) {
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [items, setItems] = useState<GlobalProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchGlobalStatus().then(setEnabled).catch(() => setEnabled(false));
  }, []);

  useEffect(() => {
    if (!enabled) return;
    let live = true;
    setLoading(true);
    fetchGlobalProducts({ q: search?.trim() || "", page: 1, sort: "popular", country })
      .then((r) => live && setItems(r.items.slice(0, 10)))
      .catch(() => live && setItems([]))
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
  }, [enabled, country, search]);

  if (!enabled) return null;
  if (!loading && items.length === 0) return null;

  const href = `/ecommerce/global${search?.trim() ? `?q=${encodeURIComponent(search.trim())}` : ""}`;
  const money = country === "Nigeria" ? "naira" : "cedis";

  return (
    <section className={`overflow-hidden rounded-3xl bg-gray-900 p-4 sm:p-5 ${className}`}>
      <div className="flex items-center justify-between gap-3">
        <Link href={href} className="flex min-w-0 items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FFC105]">
            <Globe size={18} className="text-gray-900" />
          </span>
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-white">
              SmileBaba <span className="text-[#FFC105]">Global</span>
              {intro && (
                <span className="rounded-md bg-green-500 px-1.5 py-0.5 text-[9px] font-black text-white">NEW</span>
              )}
            </p>
            <p className="truncate text-xs text-white/60">
              {intro
                ? `Millions of AliExpress products in ${money}, delivered to your door`
                : "Millions of products, shipped to you via AliExpress"}
            </p>
          </div>
        </Link>
        <Link
          href={href}
          className="hidden shrink-0 items-center gap-1 rounded-full bg-[#FFC105] px-4 py-2 text-xs font-bold text-gray-900 hover:bg-yellow-300 sm:flex"
        >
          Shop SmileBaba Global <ChevronRight size={14} />
        </Link>
      </div>

      <div className="-mx-1 mt-4 flex gap-3 overflow-x-auto px-1 pb-1">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-60 w-40 shrink-0 animate-pulse rounded-2xl bg-white/10" />
            ))
          : items.map((it) => (
              <div key={it.id} className="w-40 shrink-0">
                <GlobalProductCard item={it} />
              </div>
            ))}
      </div>

      <Link
        href={href}
        className="mt-4 flex items-center justify-center gap-1 rounded-xl bg-[#FFC105] py-2.5 text-sm font-bold text-gray-900 sm:hidden"
      >
        Shop SmileBaba Global <ChevronRight size={15} />
      </Link>
    </section>
  );
}

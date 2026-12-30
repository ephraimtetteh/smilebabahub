"use client";
// src/components/global/GlobalShopSection.tsx
//
// "SmileBaba Global" — the AliExpress catalogue as the main block on
// /ecommerce. Search, segment chips, sort, load more. With no search and
// "All" picked, the shop is laid out as one row per segment (Phones,
// Women, Beauty…) that each load as they scroll into view. Renders nothing at all
// until the backend reports the shop is switched on (keys set, kill switch
// off), so a missing key can't leave a broken section on the page.

import { useCallback, useEffect, useRef, useState } from "react";
import { Globe, Search, Loader2, X, ChevronRight } from "lucide-react";
import GlobalProductCard from "./GlobalProductCard";
import {
  fetchGlobalStatus,
  fetchGlobalProducts,
  fetchGlobalSegments,
  GLOBAL_SEGMENTS_FALLBACK,
  type GlobalProduct,
  type GlobalSegment,
  type GlobalSort,
} from "@/src/lib/aliexpress";

const SORTS: { id: GlobalSort; label: string }[] = [
  { id: "popular", label: "Best selling" },
  { id: "price_asc", label: "Price: low to high" },
  { id: "price_desc", label: "Price: high to low" },
];

export default function GlobalShopSection({
  country,
  initialQuery = "",
}: {
  country?: string;
  initialQuery?: string;
}) {
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [input, setInput] = useState(initialQuery);
  const [query, setQuery] = useState(initialQuery);
  const [dept, setDept] = useState("all");
  const [segments, setSegments] = useState<GlobalSegment[]>(
    GLOBAL_SEGMENTS_FALLBACK,
  );
  const [sort, setSort] = useState<GlobalSort>("popular");
  const [items, setItems] = useState<GlobalProduct[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const req = useRef(0);

  useEffect(() => {
    fetchGlobalStatus().then(setEnabled);
    fetchGlobalSegments().then(setSegments);
  }, []);

  // The typed search is sent with the segment, so searching inside "Women"
  // stays inside Women. "All" + no search = the segmented layout below.
  const q = query.trim();
  const segmented = dept === "all" && !q;

  const load = useCallback(
    async (next = 1) => {
      const id = ++req.current;
      next === 1 ? setLoading(true) : setLoadingMore(true);
      setError(null);
      try {
        const res = await fetchGlobalProducts({
          q,
          page: next,
          sort,
          country,
          segment: dept,
        });
        if (id !== req.current) return;
        if (!res.enabled) setEnabled(false);
        setItems((prev) => {
          if (next === 1) return res.items;
          const seen = new Set(prev.map((p) => p.id));
          return [...prev, ...res.items.filter((p) => !seen.has(p.id))];
        });
        setPage(next);
        setHasMore(res.hasMore);
      } catch (err: any) {
        if (id === req.current)
          setError(
            err?.response?.data?.message ??
              "Couldn't load products. Try again.",
          );
      } finally {
        if (id === req.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [q, sort, country, dept],
  );

  useEffect(() => {
    if (enabled && !segmented) load(1);
  }, [enabled, load, segmented]);

  if (!enabled) return null;

  return (
    <section
      id="sb-global"
      className="mt-8 overflow-hidden rounded-3xl bg-gray-900 p-4 sm:p-6"
    >
      {/* Heading */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFC105]">
            <Globe size={20} className="text-gray-900" />
          </span>
          <div>
            <h2 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
              SmileBaba <span className="text-[#FFC105]">Global</span>
            </h2>
            <p className="text-xs text-white/60 sm:text-sm">
              Millions of products, shipped to you via AliExpress
            </p>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setQuery(input);
          }}
          className="flex w-full items-center gap-2 rounded-full bg-white px-4 py-2.5 sm:w-96"
          role="search"
        >
          <Search size={16} className="text-gray-400" />
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={80}
            placeholder={
              dept === "all"
                ? "Search millions of products…"
                : `Search in ${segments.find((g) => g.id === dept)?.label ?? "this section"}…`
            }
            aria-label="Search SmileBaba Global"
            className="flex-1 bg-transparent text-sm text-gray-900 outline-none"
          />
          {input && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setInput("");
                setQuery("");
              }}
            >
              <X size={15} className="text-gray-400" />
            </button>
          )}
        </form>
      </div>

      {/* Segment chips */}
      <div className="-mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-1">
        {segments.map((d) => {
          const on = dept === d.id;
          return (
            <button
              key={d.id}
              onClick={() => setDept(d.id)}
              aria-pressed={on}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                on
                  ? "bg-[#FFC105] text-gray-900"
                  : "bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              {d.emoji && <span aria-hidden>{d.emoji}</span>}
              {d.label}
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-3">
          {SORTS.map((s) => (
            <button
              key={s.id}
              onClick={() => setSort(s.id)}
              className={`text-xs ${sort === s.id ? "font-bold text-[#FFC105] underline" : "text-white/60 hover:text-white"}`}
            >
              {s.label}
            </button>
          ))}
        </div>
        <p className="text-[11px] text-white/50">
          Approximate prices · pay on SmileBaba, we order it from AliExpress
        </p>
      </div>

      {/* Segmented layout — one row per section */}
      {segmented ? (
        <div className="mt-5 space-y-6">
          {segments
            .filter((g) => g.id !== "all")
            .map((g, i) => (
              <SegmentRow
                key={`${g.id}-${sort}-${country ?? ""}`}
                segment={g}
                sort={sort}
                country={country}
                eager={i < 2}
                onSeeAll={() => {
                  setDept(g.id);
                  window.scrollTo({
                    top:
                      (document.getElementById("sb-global")?.offsetTop ?? 0) -
                      80,
                    behavior: "smooth",
                  });
                }}
              />
            ))}
        </div>
      ) : (
        <div className="mt-4">
          {loading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {Array.from({ length: 10 }).map((_, i) => (
                <div
                  key={i}
                  className="h-64 animate-pulse rounded-2xl bg-white/10"
                />
              ))}
            </div>
          ) : error ? (
            <p className="py-12 text-center text-sm text-red-300">{error}</p>
          ) : items.length === 0 ? (
            <p className="py-12 text-center text-sm text-white/60">
              Nothing found that ships to you. Try another search.
            </p>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {items.map((it) => (
                  <GlobalProductCard key={it.id} item={it} />
                ))}
              </div>
              {hasMore && (
                <div className="mt-5 text-center">
                  <button
                    onClick={() => load(page + 1)}
                    disabled={loadingMore}
                    className="inline-flex items-center gap-2 rounded-full bg-[#FFC105] px-6 py-2.5 text-sm font-bold text-gray-900 hover:bg-yellow-300 disabled:opacity-60"
                  >
                    {loadingMore && (
                      <Loader2 size={14} className="animate-spin" />
                    )}
                    Load more
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </section>
  );
}

// ─── One segment as a row; loads when it comes near the screen ────────
function SegmentRow({
  segment,
  sort,
  country,
  eager,
  onSeeAll,
}: {
  segment: GlobalSegment;
  sort: GlobalSort;
  country?: string;
  eager?: boolean;
  onSeeAll: () => void;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(!!eager);
  const [items, setItems] = useState<GlobalProduct[] | null>(null);

  useEffect(() => {
    if (visible || !ref.current) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: "400px 0px" },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    let live = true;
    fetchGlobalProducts({ segment: segment.id, sort, country, page: 1 })
      .then((r) => live && setItems(r.items.slice(0, 12)))
      .catch(() => live && setItems([]));
    return () => {
      live = false;
    };
  }, [visible, segment.id, sort, country]);

  // Nothing ships for this section → leave it out rather than show a gap
  if (items && items.length === 0) return null;

  return (
    <div ref={ref}>
      <div className="mb-2.5 flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-sm font-extrabold text-white sm:text-base">
          {segment.emoji && <span aria-hidden>{segment.emoji}</span>}
          {segment.label}
        </h3>
        <button
          onClick={onSeeAll}
          className="inline-flex items-center gap-0.5 text-xs font-bold text-[#FFC105] hover:text-yellow-300"
        >
          See all <ChevronRight size={13} />
        </button>
      </div>
      <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-1">
        {items === null
          ? Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-60 w-40 shrink-0 animate-pulse rounded-2xl bg-white/10 sm:w-44"
              />
            ))
          : items.map((it) => (
              <div key={it.id} className="w-40 shrink-0 sm:w-44">
                <GlobalProductCard item={it} />
              </div>
            ))}
      </div>
    </div>
  );
}

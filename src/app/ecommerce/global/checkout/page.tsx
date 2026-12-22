"use client";
// app/ecommerce/global/checkout/page.tsx — SmileBaba Global checkout.
// Customers pay SmileBaba (cedis/naira, mobile money or card); we order the
// item from AliExpress for them. Every number comes from the server.
import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, Minus, Plus, ShieldCheck } from "lucide-react";
import axiosInstance from "@/src/lib/api/axios";
import { useAppSelector } from "@/src/app/redux";
import { fetchGlobalProduct, type GlobalProduct } from "@/src/lib/aliexpress";

type Quote = { currency: string; symbol: string; unit: number; total: number; shipping: number; note: string };
type Variant = { skuAttr: string; label: string; inStock: boolean };
const money = (sym: string, n: number) => `${sym}${Math.round(n).toLocaleString()}`;
const input = "h-11 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-yellow-400";

function Checkout() {
  const id = useSearchParams().get("id") ?? "";
  const router = useRouter();
  const { user, hasCheckedAuth } = useAppSelector((s) => s.auth);
  const [item, setItem] = useState<GlobalProduct | null>(null);
  const [qty, setQty] = useState(1);
  const [variants, setVariants] = useState<Variant[]>([]);
  const [variantRequired, setVariantRequired] = useState(false);
  const [sku, setSku] = useState<string | null>(null);
  const [options, setOptions] = useState("");
  const [quote, setQuote] = useState<Quote | null>(null);
  const [quoting, setQuoting] = useState(true);
  const [error, setError] = useState("");
  const [paying, setPaying] = useState(false);
  const [addr, setAddr] = useState({ name: "", phone: "", line1: "", line2: "", city: "", region: "" });

  useEffect(() => {
    if (user) setAddr((a) => ({ ...a, name: a.name || (user as any).username || "", phone: a.phone || (user as any).phone || "" }));
  }, [user]);
  useEffect(() => {
    if (hasCheckedAuth && !user) router.replace(`/auth/login?returnUrl=${encodeURIComponent(`/ecommerce/global/checkout?id=${id}`)}`);
  }, [hasCheckedAuth, user, router, id]);
  useEffect(() => {
    if (/^\d{6,20}$/.test(id)) fetchGlobalProduct(id, (user as any)?.country).then((p) => setItem(p ?? null)).catch(() => {});
  }, [id, user]);

  const loadQuote = useCallback(async () => {
    if (!user || !/^\d{6,20}$/.test(id)) return;
    setQuoting(true);
    setError("");
    try {
      const { data } = await axiosInstance.post("/global/quote", { productId: id, qty, skuAttr: sku ?? undefined });
      setQuote(data.quote);
      setVariants(data.variants ?? []);
      setVariantRequired(!!data.variantRequired);
    } catch (e: any) {
      setError(e?.response?.data?.message ?? "Couldn't price this item.");
    } finally {
      setQuoting(false);
    }
  }, [id, qty, sku, user]);
  useEffect(() => {
    loadQuote();
  }, [loadQuote]);

  const pay = async () => {
    if (variantRequired && !sku) return setError("Choose an option first.");
    if (!addr.name || !addr.phone || !addr.line1 || !addr.city || !addr.region) return setError("Please complete your delivery address.");
    setPaying(true);
    setError("");
    try {
      const { data } = await axiosInstance.post("/global/orders", {
        productId: id,
        qty,
        skuAttr: sku ?? undefined,
        options: options || undefined,
        address: addr,
      });
      const link = data.checkoutUrl ?? data.paymentLink;
      if (!link) throw new Error("Payment couldn't start.");
      window.location.href = link; // Flutterwave → back to /ecommerce/global/orders/:id
    } catch (e: any) {
      setError(e?.response?.data?.message ?? e?.message ?? "Couldn't start payment.");
      setPaying(false);
    }
  };

  const set = (k: keyof typeof addr) => (e: React.ChangeEvent<HTMLInputElement>) => setAddr((a) => ({ ...a, [k]: e.target.value }));

  return (
    <main className="mx-auto max-w-5xl px-4 pb-24 pt-28">
      <Link href={`/ecommerce/global/${id}`} className="text-xs text-gray-500 hover:text-gray-800">
        ← Back to product
      </Link>
      <h1 className="mt-2 text-2xl font-black text-gray-900">Checkout</h1>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section className="rounded-3xl border border-gray-100 bg-white p-5">
            {item && (
              <div className="flex gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.image} alt="" className="h-20 w-20 rounded-xl object-cover" />
                <p className="line-clamp-3 text-sm font-semibold text-gray-900">{item.title}</p>
              </div>
            )}
            <div className="mt-5 flex items-center justify-between">
              <span className="text-sm font-bold text-gray-900">Quantity</span>
              <div className="flex items-center gap-4">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} className="disabled:opacity-30" aria-label="Fewer">
                  <Minus size={18} />
                </button>
                <span className="w-6 text-center font-black">{qty}</span>
                <button onClick={() => setQty((q) => Math.min(20, q + 1))} aria-label="More">
                  <Plus size={18} />
                </button>
              </div>
            </div>
            {variants.length > 1 ? (
              <div className="mt-5">
                <p className="text-sm font-bold text-gray-900">Option</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {variants.map((v) => (
                    <button
                      key={v.skuAttr}
                      disabled={!v.inStock}
                      onClick={() => setSku(v.skuAttr)}
                      className={`rounded-xl border-2 px-3 py-2 text-xs disabled:opacity-40 ${sku === v.skuAttr ? "border-yellow-400 bg-yellow-50" : "border-gray-200"}`}
                    >
                      {v.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <label className="mt-5 block">
                <span className="text-xs font-bold text-gray-700">Size, colour or style (if the product has options)</span>
                <input className={`${input} mt-1`} value={options} onChange={(e) => setOptions(e.target.value)} placeholder="e.g. Black, size M" />
              </label>
            )}
          </section>

          <section className="rounded-3xl border border-gray-100 bg-white p-5">
            <h2 className="text-base font-black text-gray-900">Deliver to</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <input className={input} placeholder="Full name" value={addr.name} onChange={set("name")} autoComplete="name" />
              <input className={input} placeholder="Phone number" value={addr.phone} onChange={set("phone")} autoComplete="tel" inputMode="tel" />
              <input className={`${input} sm:col-span-2`} placeholder="Street address / landmark" value={addr.line1} onChange={set("line1")} autoComplete="street-address" />
              <input className={`${input} sm:col-span-2`} placeholder="Apartment, area (optional)" value={addr.line2} onChange={set("line2")} />
              <input className={input} placeholder="Town / city" value={addr.city} onChange={set("city")} />
              <input className={input} placeholder="Region / state" value={addr.region} onChange={set("region")} />
            </div>
          </section>
        </div>

        <aside className="h-fit space-y-4 rounded-3xl border border-gray-100 bg-white p-5 lg:sticky lg:top-28">
          {quoting ? (
            <Loader2 className="mx-auto animate-spin text-gray-400" />
          ) : quote ? (
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between"><span className="text-gray-600">{qty} × item</span><b>{money(quote.symbol, quote.unit * qty)}</b></div>
              <div className="flex justify-between"><span className="text-gray-600">Shipping</span><b>{quote.shipping ? money(quote.symbol, quote.shipping) : "Included"}</b></div>
              <div className="flex justify-between border-t border-gray-100 pt-2 text-base"><span className="font-black">Total</span><span className="font-black">{money(quote.symbol, quote.total)}</span></div>
              <p className="pt-1 text-xs text-gray-500">{quote.note}</p>
            </div>
          ) : null}
          {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <button
            onClick={pay}
            disabled={paying || quoting || !quote}
            className="flex h-12 w-full items-center justify-center rounded-2xl bg-[#FFC105] text-base font-black text-gray-900 disabled:opacity-60"
          >
            {paying ? <Loader2 className="animate-spin" size={18} /> : quote ? `Pay ${money(quote.symbol, quote.total)}` : "Pay"}
          </button>
          <p className="flex gap-2 text-xs leading-relaxed text-gray-500">
            <ShieldCheck size={16} className="shrink-0 text-green-600" />
            You pay SmileBaba. We buy it from AliExpress for you and send tracking. If it never arrives or isn&apos;t as
            described, report it from your order and we&apos;ll sort it out.
          </p>
        </aside>
      </div>
    </main>
  );
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <Checkout />
    </Suspense>
  );
}

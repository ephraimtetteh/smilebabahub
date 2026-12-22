"use client";

// src/app/promote/pay/[id]/page.tsx
//
// Pay for an approved promotion — linked from the approval email/push.
// Promotions are priced in US dollars for everyone; you pay either in your
// own currency at today's rate (mobile money or card) or in dollars by card.

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Loader2, CreditCard, AlertCircle, ChevronLeft, Smartphone } from "lucide-react";
import axiosInstance from "@/src/lib/api/axios";

export default function PayPage() {
  const { id } = useParams<{ id: string }>();
  const [promo, setPromo] = useState<any>(null);
  const [estimate, setEstimate] = useState<{ currency: string; amount: number } | null>(null);
  const [busy, setBusy] = useState<"local" | "USD" | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    axiosInstance
      .get(`/promote/${id}`)
      .then(async ({ data }) => {
        const p = data.promotion ?? data;
        setPromo(p);
        const { data: pr } = await axiosInstance.get(`/promote/pricing?country=${encodeURIComponent(p.country ?? "")}`);
        const t = (pr.tiers ?? []).find((x: any) => x.id === p.tier);
        if (t?.localEstimate) setEstimate(t.localEstimate);
      })
      .catch((e) => setError(e?.response?.data?.message ?? "Couldn't load this campaign."));
  }, [id]);

  const pay = async (payIn: "local" | "USD") => {
    setBusy(payIn);
    setError(null);
    try {
      const { data } = await axiosInstance.post(`/promote/${id}/pay`, { payIn });
      window.location.href = data.paymentLink ?? data.checkoutUrl;
    } catch (e: any) {
      setError(e?.response?.data?.message ?? "Could not start payment");
      setBusy(null);
    }
  };

  const usd = promo?.priceUsd ?? (promo?.currency === "USD" ? promo?.amount : null);
  const localName = promo?.country === "Nigeria" ? "naira" : "cedis";
  const localSym = promo?.country === "Nigeria" ? "₦" : "₵";
  const payable = promo?.status === "payment_pending";

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 p-6">
      <div className="w-full max-w-sm rounded-3xl border border-gray-100 bg-white p-8 text-center shadow-sm">
        {!promo && !error && <Loader2 size={22} className="mx-auto animate-spin text-yellow-500" />}

        {promo && (
          <>
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-yellow-100">
              <CreditCard size={24} className="text-yellow-600" />
            </div>
            <h1 className="text-base font-black text-gray-900">{promo.title}</h1>
            <p className="mt-1 text-xs text-gray-500">
              {promo.tier} · {promo.days} days
            </p>
            <p className="mt-4 text-3xl font-black text-gray-900">{usd != null ? `$${Number(usd).toLocaleString()}` : "—"}</p>

            {!payable ? (
              <p className="mt-4 text-sm text-gray-600">
                {promo.status === "paid" || promo.status === "live"
                  ? "This campaign is already paid. Thank you!"
                  : "This campaign isn't ready for payment yet — we'll notify you when it's approved."}
              </p>
            ) : (
              <div className="mt-6 space-y-2">
                <button
                  onClick={() => pay("local")}
                  disabled={!!busy}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-yellow-400 py-3 text-sm font-black text-black hover:bg-yellow-300 disabled:opacity-60"
                >
                  {busy === "local" ? <Loader2 size={16} className="animate-spin" /> : <Smartphone size={16} />}
                  Pay in {localName}
                  {estimate ? ` (≈ ${localSym}${estimate.amount.toLocaleString()})` : ""}
                </button>
                <p className="text-[11px] text-gray-400">Mobile money or card, at today&apos;s rate</p>
                <button
                  onClick={() => pay("USD")}
                  disabled={!!busy}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 py-3 text-sm font-bold text-gray-900 hover:bg-gray-50 disabled:opacity-60"
                >
                  {busy === "USD" ? <Loader2 size={16} className="animate-spin" /> : <CreditCard size={16} />}
                  Pay in US dollars by card
                </button>
              </div>
            )}
          </>
        )}

        {error && (
          <div className="mt-5">
            <AlertCircle size={20} className="mx-auto text-red-600" />
            <p className="mt-2 text-xs text-red-700">{error}</p>
          </div>
        )}

        <Link href={`/promote/status/${id}`} className="mt-6 block text-xs text-gray-400 hover:text-gray-900">
          <ChevronLeft size={11} className="inline" /> Campaign status
        </Link>
      </div>
    </main>
  );
}

"use client";
// app/ecommerce/global/orders/[id]/page.tsx — a SmileBaba Global order:
// payment confirmation (Flutterwave returns here), status, tracking.
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Check, Loader2, Truck } from "lucide-react";
import axiosInstance from "@/src/lib/api/axios";
import { GLOBAL_STATUS_LABEL, GLOBAL_STEPS, globalRank } from "@/src/lib/globalOrders";

export default function GlobalOrderPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const { data } = await axiosInstance.get(`/global/orders/${id}`);
      let o = data.order;
      if (o?.status === "pending_payment") {
        const tx = new URLSearchParams(window.location.search).get("transaction_id") ?? undefined;
        const v = await axiosInstance.post("/global/orders/verify", { orderId: id, transactionId: tx }).catch(() => null);
        if (v?.data?.order) o = v.data.order;
      }
      setOrder(o);
    } catch {
      setOrder(null);
    } finally {
      setLoading(false);
    }
  }, [id]);
  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <Loader2 className="mx-auto mt-40 animate-spin text-gray-400" />;
  if (!order)
    return (
      <main className="mx-auto mt-32 max-w-md px-4 text-center">
        <p className="text-gray-600">We couldn&apos;t find this order.</p>
        <Link href="/ecommerce/global/orders" className="mt-3 inline-block text-sm font-bold text-blue-600">
          My Global orders
        </Link>
      </main>
    );

  const rank = globalRank(order.status);
  const sym = order.currency === "NGN" ? "₦" : "₵";
  const it = order.items?.[0];
  const a = order.shippingAddress ?? {};

  return (
    <main className="mx-auto max-w-2xl px-4 pb-24 pt-28">
      <Link href="/ecommerce/global/orders" className="text-xs text-gray-500 hover:text-gray-800">
        ← My Global orders
      </Link>
      <h1 className="mt-2 text-xl font-black text-gray-900">Order {order.number}</h1>

      <div className="mt-5 flex gap-4 rounded-3xl border border-gray-100 bg-white p-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {it?.image && <img src={it.image} alt="" className="h-20 w-20 rounded-xl object-cover" />}
        <div className="min-w-0">
          <p className="line-clamp-2 text-sm font-semibold text-gray-900">{it?.title}</p>
          <p className="mt-1 text-xs text-gray-500">Qty {it?.qty}{it?.options ? ` · ${it.options}` : ""}</p>
          <p className="mt-1 font-black text-gray-900">{sym}{Number(order.total).toLocaleString()}</p>
        </div>
      </div>

      <section className="mt-4 rounded-3xl bg-gray-50 p-5">
        <p className="text-base font-black text-gray-900">{GLOBAL_STATUS_LABEL[order.status] ?? order.status}</p>
        {order.status === "pending_payment" && (
          <p className="mt-1 text-sm text-gray-600">
            We haven&apos;t received your payment yet. If you just paid, <button onClick={load} className="font-bold text-blue-600 underline">check again</button> in a minute.
          </p>
        )}
        {!["cancelled", "refunded"].includes(order.status) && (
          <ol className="mt-4 space-y-3">
            {GLOBAL_STEPS.map((s, i) => (
              <li key={s.key} className="flex items-center gap-3 text-sm">
                <span className={`flex h-6 w-6 items-center justify-center rounded-full ${rank >= i ? "bg-green-600 text-white" : "bg-gray-200"}`}>
                  {rank >= i && <Check size={14} />}
                </span>
                <span className={rank >= i ? "font-bold text-gray-900" : "text-gray-400"}>{s.label}</span>
              </li>
            ))}
          </ol>
        )}
      </section>

      {order.tracking && (
        <a
          href={order.tracking.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 flex items-center gap-3 rounded-3xl border border-gray-100 bg-white p-4 hover:bg-gray-50"
        >
          <Truck size={20} />
          <div>
            <p className="text-sm font-bold text-gray-900">{order.tracking.carrier}</p>
            <p className="text-xs text-blue-600">Track {order.tracking.number}</p>
          </div>
        </a>
      )}

      <section className="mt-4 rounded-3xl border border-gray-100 bg-white p-4 text-sm text-gray-600">
        <p className="font-bold text-gray-900">Delivery address</p>
        <p className="mt-1 whitespace-pre-line">{[a.name, a.phone, a.line1, a.line2, a.city, a.region].filter(Boolean).join("\n")}</p>
      </section>

      <a
        href={`https://wa.me/233269783374?text=${encodeURIComponent(`Hi, I need help with SmileBaba Global order ${order.number}`)}`}
        className="mt-6 block text-center text-sm font-semibold text-blue-600"
      >
        Problem with this order? Chat with us
      </a>
    </main>
  );
}

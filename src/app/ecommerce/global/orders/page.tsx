"use client";
// app/ecommerce/global/orders/page.tsx — My SmileBaba Global orders
import { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import axiosInstance from "@/src/lib/api/axios";
import { useAppSelector } from "@/src/app/redux";
import { GLOBAL_STATUS_LABEL } from "@/src/lib/globalOrders";

export default function GlobalOrdersPage() {
  const { user, hasCheckedAuth } = useAppSelector((s) => s.auth);
  const [orders, setOrders] = useState<any[] | null>(null);
  useEffect(() => {
    if (user) axiosInstance.get("/global/orders/my").then((r) => setOrders(r.data.orders ?? [])).catch(() => setOrders([]));
  }, [user]);

  return (
    <main className="mx-auto max-w-2xl px-4 pb-24 pt-28">
      <h1 className="text-2xl font-black text-gray-900">SmileBaba Global orders</h1>
      {hasCheckedAuth && !user ? (
        <Link href="/auth/login?returnUrl=%2Fecommerce%2Fglobal%2Forders" className="mt-6 inline-block rounded-2xl bg-yellow-400 px-6 py-3 text-sm font-black">
          Sign in to see your orders
        </Link>
      ) : orders === null ? (
        <Loader2 className="mx-auto mt-10 animate-spin text-gray-400" />
      ) : orders.length === 0 ? (
        <p className="mt-6 text-sm text-gray-600">
          No Global orders yet. <Link href="/ecommerce/global" className="font-bold text-blue-600">Shop SmileBaba Global</Link>
        </p>
      ) : (
        <ul className="mt-6 space-y-3">
          {orders.map((o) => (
            <li key={o._id}>
              <Link href={`/ecommerce/global/orders/${o._id}`} className="flex gap-3 rounded-2xl border border-gray-100 bg-white p-3 hover:bg-gray-50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {o.items?.[0]?.image && <img src={o.items[0].image} alt="" className="h-14 w-14 rounded-xl object-cover" />}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-gray-900">{o.items?.[0]?.title}</p>
                  <p className="text-xs text-gray-500">{o.number} · {GLOBAL_STATUS_LABEL[o.status] ?? o.status}</p>
                  <p className="text-sm font-black text-gray-900">{o.currency === "NGN" ? "₦" : "₵"}{Number(o.total).toLocaleString()}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

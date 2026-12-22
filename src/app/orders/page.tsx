"use client";
// app/orders/page.tsx — "Track Order" from the footer (was a 404).
// One place to find every kind of order you've made on SmileBaba.
import Link from "next/link";
import { useEffect, useState } from "react";
import { Package, BedDouble, Globe, ChevronRight, Truck } from "lucide-react";
import { useAppSelector } from "@/src/app/redux";
import axiosInstance from "@/src/lib/api/axios";

type G = { _id: string; number: string; status: string; total: number; currency: string; items: { title: string; image?: string }[]; tracking?: { number: string; url?: string } | null };
const LABEL: Record<string, string> = {
  pending_payment: "Waiting for payment",
  paid: "Paid — being ordered",
  awaiting_fulfillment: "Paid — being ordered",
  placed: "Ordered from AliExpress",
  shipped: "On its way",
  delivered: "Delivered",
  refunded: "Refunded",
};

export default function TrackOrdersPage() {
  const { user, hasCheckedAuth } = useAppSelector((s) => s.auth);
  const [global, setGlobal] = useState<G[] | null>(null);

  useEffect(() => {
    if (!user) return;
    axiosInstance.get("/global/orders/my").then((r) => setGlobal(r.data.orders ?? [])).catch(() => setGlobal([]));
  }, [user]);

  const cards = [
    { href: "/account/orders", icon: Package, title: "Shop & food orders", hint: "Status, delivery and refunds" },
    { href: "/account/bookings", icon: BedDouble, title: "SmileStays bookings", hint: "Dates, payment and check-in" },
    { href: "/ecommerce/global/orders", icon: Globe, title: "SmileBaba Global orders", hint: "AliExpress orders and tracking" },
  ];

  return (
    <main className="mx-auto max-w-3xl px-4 pb-24 pt-28">
      <h1 className="text-2xl font-black text-gray-900 md:text-3xl">Track your orders</h1>
      <p className="mt-1 text-sm text-gray-500">Everything you&apos;ve bought or booked on SmileBaba.</p>

      {hasCheckedAuth && !user ? (
        <div className="mt-8 rounded-3xl border border-gray-100 bg-white p-6 text-center">
          <p className="text-sm text-gray-600">Sign in to see your orders and tracking.</p>
          <Link
            href="/auth/login?returnUrl=%2Forders"
            className="mt-4 inline-block rounded-2xl bg-yellow-400 px-6 py-3 text-sm font-black text-gray-900"
          >
            Sign in
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {cards.map(({ href, icon: Icon, title, hint }) => (
              <Link key={href} href={href} className="group rounded-2xl border border-gray-100 bg-white p-4 hover:border-yellow-300">
                <Icon size={20} className="text-gray-900" />
                <p className="mt-3 text-sm font-black text-gray-900">{title}</p>
                <p className="mt-0.5 text-xs text-gray-500">{hint}</p>
                <ChevronRight size={16} className="mt-2 text-gray-300 group-hover:text-gray-600" />
              </Link>
            ))}
          </div>

          {global && global.length > 0 && (
            <section className="mt-10">
              <h2 className="text-base font-black text-gray-900">Latest Global orders</h2>
              <ul className="mt-3 space-y-2">
                {global.slice(0, 5).map((o) => (
                  <li key={o._id}>
                    <Link
                      href={`/ecommerce/global/orders/${o._id}`}
                      className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-3 hover:bg-gray-50"
                    >
                      {o.items?.[0]?.image && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={o.items[0].image} alt="" className="h-12 w-12 rounded-xl object-cover" />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-gray-900">{o.items?.[0]?.title}</p>
                        <p className="text-xs text-gray-500">
                          {o.number} · {LABEL[o.status] ?? o.status}
                        </p>
                      </div>
                      {o.tracking && <Truck size={16} className="text-green-600" />}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </main>
  );
}

"use client";
// app/admin/global-orders/page.tsx — orders paid on SmileBaba that need
// buying on AliExpress, plus the Global pricing settings (markup etc.).
//
// For each paid order: "Buy on AliExpress" opens the product through our
// affiliate link (SmileBaba also earns the commission). Order it to the
// customer's address shown, then paste the AliExpress order number, then
// the tracking number when it ships. The customer is notified at each step.
import { useCallback, useEffect, useState } from "react";
import { Loader2, ExternalLink, RefreshCw, Settings2 } from "lucide-react";
import { toast } from "react-toastify";
import axiosInstance from "@/src/lib/api/axios";
import { GLOBAL_STATUS_LABEL } from "@/src/lib/globalOrders";

const TABS = [
  ["awaiting_fulfillment", "To place"],
  ["placed", "Placed"],
  ["shipped", "Shipped"],
  ["delivered", "Delivered"],
  ["refunded", "Refunded"],
  ["all", "All"],
] as const;

type Settings = {
  markupPct: number;
  shippingUsd: number;
  autoPlace: boolean;
  minStoreRating: number;
  minStoreOrders: number;
  maxOrderUsd: number;
  blockedShops: string[];
};

export default function GlobalOrdersAdmin() {
  const [tab, setTab] = useState<string>("awaiting_fulfillment");
  const [data, setData] = useState<{ orders: any[]; counts: Record<string, number>; autoAvailable: boolean } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [showSettings, setShowSettings] = useState(false);

  const load = useCallback(async () => {
    setData(null);
    const { data } = await axiosInstance.get(`/admin/global/orders`, { params: { status: tab } });
    setData(data);
  }, [tab]);
  useEffect(() => {
    load().catch(() => setData({ orders: [], counts: {}, autoAvailable: false }));
  }, [load]);
  useEffect(() => {
    axiosInstance.get("/admin/global/settings").then((r) => setSettings(r.data.settings)).catch(() => {});
  }, []);

  const act = async (id: string, body: any) => {
    setBusy(id);
    try {
      await axiosInstance.patch(`/admin/global/orders/${id}`, body);
      toast.success("Updated — the customer has been notified.");
      await load();
    } catch (e: any) {
      toast.error(e?.response?.data?.message ?? "Couldn't update.");
    } finally {
      setBusy(null);
    }
  };

  const saveSettings = async () => {
    if (!settings) return;
    try {
      const { data } = await axiosInstance.patch("/admin/global/settings", settings);
      setSettings(data.settings);
      toast.success("Settings saved. New checkouts use them straight away.");
    } catch {
      toast.error("Couldn't save settings.");
    }
  };

  return (
    <div className="p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-gray-900">SmileBaba Global orders</h1>
          <p className="text-sm text-gray-500">
            Paid on SmileBaba, bought on AliExpress.{" "}
            {data?.autoAvailable
              ? "Auto-placement is connected: verified stores are ordered automatically."
              : "Auto-placement isn't connected (Dropshipping API keys), so every order is placed here by hand."}
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowSettings((v) => !v)} className="flex items-center gap-1 rounded-xl border px-3 py-2 text-sm">
            <Settings2 size={15} /> Pricing & rules
          </button>
          <button onClick={() => load()} className="flex items-center gap-1 rounded-xl border px-3 py-2 text-sm">
            <RefreshCw size={15} /> Refresh
          </button>
        </div>
      </div>

      {showSettings && settings && (
        <div className="mt-4 grid gap-4 rounded-2xl border border-gray-100 bg-white p-4 sm:grid-cols-3">
          {(
            [
              ["markupPct", "Markup on AliExpress price (%)"],
              ["shippingUsd", "Flat shipping per order (USD)"],
              ["maxOrderUsd", "Always check by hand above (USD)"],
              ["minStoreRating", "Verified store: min positive rating (%)"],
              ["minStoreOrders", "Verified store: min items sold"],
            ] as const
          ).map(([k, label]) => (
            <label key={k} className="text-xs font-semibold text-gray-600">
              {label}
              <input
                type="number"
                value={settings[k]}
                onChange={(e) => setSettings({ ...settings, [k]: Number(e.target.value) })}
                className="mt-1 h-10 w-full rounded-lg border px-2 text-sm"
              />
            </label>
          ))}
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={settings.autoPlace} onChange={(e) => setSettings({ ...settings, autoPlace: e.target.checked })} />
            Auto-place orders from verified stores
          </label>
          <label className="text-xs font-semibold text-gray-600 sm:col-span-3">
            Never auto-place from these stores (one per line)
            <textarea
              value={settings.blockedShops.join("\n")}
              onChange={(e) => setSettings({ ...settings, blockedShops: e.target.value.split("\n") })}
              className="mt-1 h-20 w-full rounded-lg border p-2 text-sm"
            />
          </label>
          <button onClick={saveSettings} className="h-10 rounded-xl bg-gray-900 text-sm font-bold text-white sm:col-span-3">
            Save settings
          </button>
        </div>
      )}

      <div className="mt-5 flex flex-wrap gap-2">
        {TABS.map(([k, label]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold ${tab === k ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-700"}`}
          >
            {label}
            {data?.counts?.[k] ? ` (${data.counts[k]})` : ""}
          </button>
        ))}
      </div>

      {!data ? (
        <Loader2 className="mx-auto mt-10 animate-spin text-gray-400" />
      ) : data.orders.length === 0 ? (
        <p className="mt-8 text-sm text-gray-500">Nothing here.</p>
      ) : (
        <div className="mt-5 space-y-4">
          {data.orders.map((o) => (
            <OrderCard key={o._id} o={o} busy={busy === o._id} act={act} />
          ))}
        </div>
      )}
    </div>
  );
}

function OrderCard({ o, busy, act }: { o: any; busy: boolean; act: (id: string, body: any) => void }) {
  const [aliId, setAliId] = useState("");
  const [track, setTrack] = useState("");
  const [carrier, setCarrier] = useState("");
  const it = o.items?.[0] ?? {};
  const a = o.shippingAddress ?? {};
  const sym = o.currency === "NGN" ? "₦" : "₵";
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4">
      <div className="flex flex-wrap items-start gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {it.image && <img src={it.image} alt="" className="h-20 w-20 rounded-xl object-cover" />}
        <div className="min-w-[220px] flex-1">
          <p className="text-sm font-bold text-gray-900">{it.title}</p>
          <p className="mt-0.5 text-xs text-gray-500">
            {o.number} · {GLOBAL_STATUS_LABEL[o.status] ?? o.status} · Qty {it.qty}
            {it.options ? ` · ${it.options}` : ""}
          </p>
          <p className="mt-1 text-xs text-gray-500">
            Paid {sym}{Number(o.total).toLocaleString()} (≈ ${o.totalUsd}) · AliExpress price ${it.unitUsd} × {it.qty} · store {it.shop ?? "?"} ({it.rating ?? "?"}%, {it.orders ?? 0} sold)
          </p>
          {o.fulfillment?.verifyNotes?.length > 0 && (
            <p className="mt-1 text-xs text-amber-700">Not auto-placed: {o.fulfillment.verifyNotes.join("; ")}</p>
          )}
          {o.fulfillment?.aliOrderIds?.length > 0 && (
            <p className="mt-1 text-xs text-gray-700">AliExpress order: {o.fulfillment.aliOrderIds.join(", ")}</p>
          )}
          {o.fulfillment?.trackingNumber && <p className="mt-1 text-xs text-gray-700">Tracking: {o.fulfillment.trackingNumber}</p>}
        </div>
        <div className="min-w-[220px] rounded-xl bg-gray-50 p-3 text-xs text-gray-700">
          <p className="font-bold text-gray-900">Ship to</p>
          <p className="whitespace-pre-line">{[a.name, a.phone, a.line1, a.line2, `${a.city ?? ""}, ${a.region ?? ""}`, a.country].filter(Boolean).join("\n")}</p>
          <p className="mt-1 text-gray-500">Buyer: {o.buyer?.username ?? ""} {o.buyer?.email ?? ""}</p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {["paid", "awaiting_fulfillment"].includes(o.status) && (
          <>
            {o.buyLink && (
              <a href={o.buyLink} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 rounded-xl bg-[#FFC105] px-3 py-2 text-xs font-bold">
                Buy on AliExpress <ExternalLink size={13} />
              </a>
            )}
            <input value={aliId} onChange={(e) => setAliId(e.target.value)} placeholder="AliExpress order no." className="h-9 rounded-lg border px-2 text-xs" />
            <button disabled={busy} onClick={() => act(o._id, { action: "mark_placed", aliOrderId: aliId })} className="h-9 rounded-lg bg-gray-900 px-3 text-xs font-bold text-white disabled:opacity-50">
              Mark placed
            </button>
            <button disabled={busy} onClick={() => act(o._id, { action: "retry_auto" })} className="h-9 rounded-lg border px-3 text-xs">
              Retry auto
            </button>
          </>
        )}
        {["placed", "shipped"].includes(o.status) && (
          <>
            <input value={carrier} onChange={(e) => setCarrier(e.target.value)} placeholder="Carrier (optional)" className="h-9 rounded-lg border px-2 text-xs" />
            <input value={track} onChange={(e) => setTrack(e.target.value)} placeholder="Tracking number" className="h-9 rounded-lg border px-2 text-xs" />
            <button disabled={busy} onClick={() => act(o._id, { action: "add_tracking", trackingNumber: track, carrier })} className="h-9 rounded-lg bg-gray-900 px-3 text-xs font-bold text-white disabled:opacity-50">
              Save tracking
            </button>
          </>
        )}
        {o.status === "shipped" && (
          <button disabled={busy} onClick={() => act(o._id, { action: "mark_delivered" })} className="h-9 rounded-lg border px-3 text-xs">
            Mark delivered
          </button>
        )}
        {["paid", "awaiting_fulfillment", "placed"].includes(o.status) && (
          <button
            disabled={busy}
            onClick={() => {
              const reason = window.prompt("Reason for the refund (the customer sees this):");
              if (reason !== null) act(o._id, { action: "refund", reason });
            }}
            className="h-9 rounded-lg border border-red-200 px-3 text-xs text-red-600"
          >
            Refund
          </button>
        )}
      </div>
    </div>
  );
}

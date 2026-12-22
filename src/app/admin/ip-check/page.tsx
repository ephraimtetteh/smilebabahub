"use client";
// src/app/admin/ip-check/page.tsx
// After a deploy: confirms the backend sees each visitor's REAL IP, both for
// direct API calls and for calls through the website's /api proxy. If either
// "chosen" isn't your public IP, rate limits and fraud logs are wrong.

import { useState } from "react";
import axiosInstance from "@/src/lib/api/axios";
import { safeStorage } from "@/src/utils/safeStorage";

type Diag = Record<string, unknown> | { error: string };

export default function IpCheckPage() {
  const [direct, setDirect] = useState<Diag | null>(null);
  const [viaSite, setViaSite] = useState<Diag | null>(null);
  const [mine, setMine] = useState<string>("");
  const [busy, setBusy] = useState(false);

  const run = async () => {
    setBusy(true);
    try {
      const [d, v, m] = await Promise.allSettled([
        axiosInstance.get("/admin/ip-check").then((r) => r.data),
        fetch("/api/admin/ip-check", {
          headers: { Authorization: `Bearer ${safeStorage.get("accessToken") ?? ""}` },
          cache: "no-store",
        }).then((r) => r.json()),
        fetch("https://api.ipify.org?format=json").then((r) => r.json()),
      ]);
      setDirect(d.status === "fulfilled" ? d.value : { error: String((d as any).reason?.message ?? "failed") });
      setViaSite(v.status === "fulfilled" ? v.value : { error: String((v as any).reason?.message ?? "failed") });
      setMine(m.status === "fulfilled" ? String(m.value?.ip ?? "") : "");
    } finally {
      setBusy(false);
    }
  };

  const ok = (d: Diag | null) => !!d && !!mine && (d as any).chosen === mine;

  return (
    <div className="max-w-3xl space-y-4 p-6">
      <h1 className="text-xl font-black">Visitor IP check</h1>
      <p className="text-sm text-gray-600">
        Both results should show your own public IP as <b>chosen</b>. If the direct one is wrong, change{" "}
        <code>TRUST_PROXY_HOPS</code> on Render by 1. If the website one is wrong or shows{" "}
        <code>viaWebsiteProxy: false</code>, set the same <code>WEB_PROXY_SECRET</code> on Render and Vercel and redeploy both.
      </p>
      <button onClick={run} disabled={busy} className="rounded-xl bg-yellow-400 px-4 py-2 text-sm font-black disabled:opacity-60">
        {busy ? "Checking…" : "Run check"}
      </button>
      {mine && <p className="text-sm">Your public IP: <b>{mine}</b></p>}
      {[["Direct to API", direct], ["Through the website (/api)", viaSite]].map(([label, d]) =>
        d ? (
          <div key={label as string} className="rounded-2xl border border-gray-200 p-4">
            <p className="mb-2 text-sm font-bold">
              {label as string} — {ok(d as Diag) ? "✅ correct" : "⚠️ check this"}
            </p>
            <pre className="overflow-auto text-xs">{JSON.stringify(d, null, 2)}</pre>
          </div>
        ) : null,
      )}
    </div>
  );
}

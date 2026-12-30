"use client";
// src/app/money/page.tsx — "My transfers": every transfer, newest first.
// (The Send Money success screen linked here, but the page didn't exist.)

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRight, Send } from "lucide-react";
import axiosInstance from "@/src/lib/api/axios";

type T = {
  _id: string;
  reference: string;
  status: "completed" | "pending" | "failed";
  display?: { receiveAmount?: string; sendAmount?: string };
  recipient?: { name?: string };
  createdAt?: string;
};

const BADGE: Record<string, string> = {
  completed: "bg-green-100 text-green-700",
  pending: "bg-amber-100 text-amber-700",
  failed: "bg-red-100 text-red-700",
};
const LABEL: Record<string, string> = { completed: "Sent", pending: "Processing", failed: "Failed" };

export default function MyTransfersPage() {
  const [list, setList] = useState<T[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    axiosInstance
      .get("/transfers?limit=50")
      .then(({ data }) => setList(data?.transfers ?? []))
      .catch((e) => {
        setError(e?.response?.status === 401 ? "signin" : "Couldn't load your transfers. Please try again.");
        setList([]);
      });
  }, []);

  return (
    <main className="min-h-screen bg-gray-50 px-4 pb-24 pt-24">
      <div className="mx-auto max-w-xl">
        <div className="mb-5 flex items-center justify-between">
          <h1 className="text-xl font-black text-gray-900">My transfers</h1>
          <Link
            href="/money/send"
            className="inline-flex items-center gap-1.5 rounded-xl bg-yellow-400 px-4 py-2 text-sm font-black text-black hover:bg-yellow-300"
          >
            <Send size={14} /> Send money
          </Link>
        </div>

        {list === null ? (
          <p className="py-16 text-center text-sm text-gray-400">Loading…</p>
        ) : error === "signin" ? (
          <div className="rounded-2xl border border-gray-100 bg-white p-8 text-center">
            <p className="text-sm text-gray-600">Sign in to see your transfers.</p>
            <Link href="/auth/login?returnUrl=/money" className="mt-4 inline-block rounded-xl bg-yellow-400 px-5 py-2.5 text-sm font-black">
              Sign in
            </Link>
          </div>
        ) : error ? (
          <p className="py-16 text-center text-sm text-red-600">{error}</p>
        ) : list.length === 0 ? (
          <div className="rounded-2xl border border-gray-100 bg-white p-8 text-center text-sm text-gray-500">
            No transfers yet.
          </div>
        ) : (
          <ul className="divide-y divide-gray-100 overflow-hidden rounded-2xl border border-gray-100 bg-white">
            {list.map((t) => (
              <li key={t._id}>
                <Link href={`/money/${t._id}`} className="flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-gray-900">
                      {t.display?.receiveAmount ?? "—"} to {t.recipient?.name ?? "recipient"}
                    </p>
                    <p className="text-xs text-gray-400">
                      {t.createdAt ? new Date(t.createdAt).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : ""} ·{" "}
                      <span className="font-mono">{t.reference}</span>
                    </p>
                  </div>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${BADGE[t.status] ?? BADGE.pending}`}>
                    {LABEL[t.status] ?? t.status}
                  </span>
                  <ChevronRight size={15} className="text-gray-300" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}

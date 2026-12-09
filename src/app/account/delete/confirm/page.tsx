"use client";

// src/app/account/delete/confirm/page.tsx
//
// Where the "Confirm account deletion" email links to.
//
// Why it 404'd: the folder was spelled "confrim", so /account/delete/confirm
// didn't exist. It also confirmed the moment the page opened — email
// scanners open links, so a scanner could confirm a deletion. Now the owner
// presses the button.

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Loader2, Trash2, CheckCircle2 } from "lucide-react";
import axiosInstance from "@/src/lib/api/axios";

function Confirm() {
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const id = params.get("id") ?? "";
  const [state, setState] = useState<"ask" | "working" | "done" | "invalid">(
    token && id ? "ask" : "invalid",
  );
  const [scheduledFor, setScheduledFor] = useState<string | null>(null);
  const [graceDays, setGraceDays] = useState<number | null>(null);
  const [message, setMessage] = useState("");

  const confirm = async () => {
    setState("working");
    try {
      const { data } = await axiosInstance.post("/support/deletion-request/confirm", { token, id });
      setScheduledFor(data?.scheduledFor ?? null);
      setGraceDays(data?.graceDays ?? null);
      setState("done");
    } catch (e: any) {
      setMessage(e?.response?.data?.message ?? "");
      setState("invalid");
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 px-4 pb-24 pt-28">
      <div className="mx-auto max-w-md rounded-3xl border border-gray-100 bg-white p-7 text-center shadow-sm">
        {(state === "ask" || state === "working") && (
          <>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50">
              <Trash2 className="text-red-600" size={24} />
            </div>
            <h1 className="mt-4 text-xl font-black text-gray-900">Delete your SmileBaba account?</h1>
            <p className="mt-2 text-sm leading-relaxed text-gray-600">
              Your account, listings, messages and saved items will be permanently deleted after a short
              waiting period. Signing in during that time cancels it.
            </p>
            <button
              onClick={confirm}
              disabled={state === "working"}
              className="mt-6 flex h-12 w-full items-center justify-center rounded-2xl bg-red-600 text-[15px] font-bold text-white disabled:opacity-60"
            >
              {state === "working" ? <Loader2 size={18} className="animate-spin" /> : "Yes, delete my account"}
            </button>
            <Link href="/" className="mt-3 block text-sm font-semibold text-gray-500">
              No, keep my account
            </Link>
          </>
        )}

        {state === "invalid" && (
          <>
            <h1 className="text-xl font-black text-gray-900">This link has expired</h1>
            <p className="mt-2 text-sm leading-relaxed text-gray-600">
              {message || "Confirmation links last 48 hours and can only be used once."} You can start a
              new request if you still want to delete your account.
            </p>
            <Link
              href="/account/delete"
              className="mt-6 inline-block rounded-2xl bg-[#0B2A63] px-6 py-3 text-sm font-bold text-white"
            >
              Start a new request
            </Link>
          </>
        )}

        {state === "done" && (
          <>
            <CheckCircle2 className="mx-auto text-green-600" size={40} />
            <h1 className="mt-3 text-xl font-black text-gray-900">Deletion confirmed</h1>
            <p className="mt-2 text-sm leading-relaxed text-gray-600">
              Your account will be deleted
              {scheduledFor
                ? ` on ${new Date(scheduledFor).toLocaleDateString(undefined, { dateStyle: "long" })}`
                : graceDays
                  ? ` in ${graceDays} days`
                  : " soon"}
              . Changed your mind? Sign in before then and the request cancels automatically.
            </p>
            <Link href="/" className="mt-6 inline-block text-sm font-semibold text-gray-600">
              Back to SmileBaba
            </Link>
          </>
        )}
      </div>
    </main>
  );
}

export default function ConfirmDeletionPage() {
  return (
    <Suspense fallback={null}>
      <Confirm />
    </Suspense>
  );
}

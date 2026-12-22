"use client";
// Shows a neutral notice instead of plan/boost purchase screens when the page
// is open inside the mobile app (App Store 3.1.1 / Play Payments policy).
// Everywhere else: children.
import { useEffect, useState } from "react";
import Link from "next/link";
import { isInIosApp, rememberIosAppFromUrl } from "@/src/lib/iosApp";

export default function IosPurchaseGate({ children }: { children: React.ReactNode }) {
  const [inApp, setInApp] = useState(false);
  useEffect(() => {
    rememberIosAppFromUrl();
    setInApp(isInIosApp());
  }, []);
  if (!inApp) return <>{children}</>;
  return (
    <main className="flex min-h-[60vh] items-center justify-center p-6">
      <div className="max-w-sm rounded-3xl border border-gray-100 bg-white p-8 text-center shadow-sm">
        <h1 className="text-base font-black text-gray-900">Not available in the app</h1>
        <p className="mt-2 text-sm text-gray-600">
          Plans can&apos;t be bought in the SmileBaba app. Anything already on your account works here as usual.
        </p>
        <Link href="/" className="mt-5 inline-block rounded-xl bg-yellow-400 px-5 py-2.5 text-sm font-black text-black">
          Back to SmileBaba
        </Link>
      </div>
    </main>
  );
}

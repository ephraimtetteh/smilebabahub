"use client";
// app/auth/handoff/page.tsx — arriving from the app, already signed in.
//
// The app sends /auth/handoff?next=/money/send#c=CODE. The code is after
// "#", which browsers never send to any server, and it works once for 60 s.
// We remove it from the address bar straight away, swap it for a session,
// then continue to `next` (same-site paths only).
import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { useAppDispatch } from "@/src/app/redux";
import { redeemHandoff } from "@/src/lib/features/auth/authActions";

const safePath = (p: string | null) => (p && /^\/(?!\/)/.test(p) && !p.startsWith("/auth/handoff") ? p : "/");

function Handoff() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const params = useSearchParams();
  const next = safePath(params.get("next"));
  const [failed, setFailed] = useState(false);
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    const code = new URLSearchParams(window.location.hash.slice(1)).get("c") ?? "";
    // Take the code out of the address bar / history immediately
    window.history.replaceState(null, "", `/auth/handoff?next=${encodeURIComponent(next)}`);
    if (!code) {
      setFailed(true);
      return;
    }
    dispatch(redeemHandoff({ code }))
      .unwrap()
      .then((r) => router.replace(safePath(r.next || next)))
      .catch(() => setFailed(true));
  }, [dispatch, next, router]);

  return (
    <main className="mx-auto mt-32 max-w-sm px-4 text-center">
      {failed ? (
        <>
          <h1 className="text-lg font-black text-gray-900">Please sign in</h1>
          <p className="mt-2 text-sm text-gray-600">
            We couldn&apos;t carry your app sign-in over (the link only works once, for a minute). Sign in with the same
            email and password you use in the app.
          </p>
          <Link
            href={`/auth/login?returnUrl=${encodeURIComponent(next)}`}
            className="mt-5 inline-block rounded-2xl bg-yellow-400 px-6 py-3 text-sm font-black text-gray-900"
          >
            Sign in
          </Link>
        </>
      ) : (
        <>
          <Loader2 className="mx-auto animate-spin text-gray-400" />
          <p className="mt-3 text-sm text-gray-600">Signing you in…</p>
        </>
      )}
    </main>
  );
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <Handoff />
    </Suspense>
  );
}

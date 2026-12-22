// app/press/page.tsx
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Press — SmileBabaHub",
  description:
    "Press inquiries, brand assets, and recent news from SmileBabaHub.",
};

export default function PressPage() {
  return (
    <div className="bg-white">
      <section className="bg-gradient-to-br from-yellow-50 to-white border-b border-gray-100">
        <div className="mx-auto max-w-5xl px-6 py-20">
          <p className="text-xs font-black tracking-widest text-yellow-700">
            PRESS
          </p>
          <h1 className="mt-3 text-4xl md:text-6xl font-black text-gray-900 leading-tight">
            Newsroom &amp; <br />
            <span className="text-yellow-500">brand assets.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-base md:text-lg text-gray-600">
            For press inquiries, interviews, or brand assets — we&apos;re happy
            to help.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-16">
        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-gray-50 rounded-2xl p-6">
            <h2 className="text-xl font-black text-gray-900">
              Press inquiries
            </h2>
            <p className="mt-3 text-sm text-gray-600">
              For interview requests, story pitches, or comment from leadership.
            </p>
            <a
              href="mailto:press@smilebabahub.com"
              className="inline-block mt-5 px-5 py-2.5 rounded-2xl bg-gray-900 text-white font-black hover:bg-gray-800"
            >
              press@smilebabahub.com
            </a>
          </div>
          <div className="bg-gray-50 rounded-2xl p-6">
            <h2 className="text-xl font-black text-gray-900">Partnerships</h2>
            <p className="mt-3 text-sm text-gray-600">
              Brand collaborations, advertising, integrations, and business
              development.
            </p>
            <a
              href="mailto:partners@smilebabahub.com"
              className="inline-block mt-5 px-5 py-2.5 rounded-2xl bg-yellow-400 text-gray-900 font-black hover:bg-yellow-300"
            >
              partners@smilebabahub.com
            </a>
          </div>
        </div>
      </section>

      {/* Boilerplate journalists can copy — the most-asked-for thing */}
      <section className="bg-gray-50 border-y border-gray-100">
        <div className="mx-auto max-w-5xl px-6 py-16">
          <h2 className="text-2xl font-black text-gray-900">About SmileBabaHub</h2>
          <p className="mt-4 max-w-3xl text-gray-700 leading-7">
            SmileBabaHub is a Ghanaian-founded marketplace and media platform for Ghana and Nigeria. In one app and
            website, people shop from local sellers and from SmileBaba Global (AliExpress), order food, book short
            stays with SmileStays, send money abroad, and watch SmileBaba TV and radio. Payments made through
            SmileBaba are held until delivery or check-in, so buyers and sellers can trade with confidence.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              ["Markets", "Ghana · Nigeria"],
              ["Services", "Shop · Global · Food · Stays · Send Money · TV & radio"],
              ["Available on", "Web · iPhone · Android"],
            ].map(([k, v]) => (
              <div key={k} className="rounded-2xl bg-white p-5 border border-gray-100">
                <p className="text-xs font-black tracking-widest text-gray-400">{k.toUpperCase()}</p>
                <p className="mt-1 font-bold text-gray-900">{v}</p>
              </div>
            ))}
          </div>

          <h2 className="mt-12 text-2xl font-black text-gray-900">Logo</h2>
          <p className="mt-2 text-sm text-gray-600">
            For editorial use. Please don&apos;t stretch, recolour or add effects. Need another format? Email us.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <div className="flex h-28 w-28 items-center justify-center rounded-2xl bg-gray-900 p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo1.jpg" alt="SmileBabaHub logo" className="max-h-full max-w-full rounded-xl" />
            </div>
            <a
              href="/logo1.jpg"
              download="smilebabahub-logo.jpg"
              className="rounded-2xl bg-gray-900 px-5 py-2.5 text-sm font-black text-white hover:bg-gray-800"
            >
              Download logo
            </a>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-16">
        <h2 className="text-2xl font-black text-gray-900">Latest news</h2>
        <p className="mt-2 text-sm text-gray-600">
          Announcements and stories from SmileBaba are in our{" "}
          <Link href="/news" className="text-blue-600 underline">
            newsroom
          </Link>
          .
        </p>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-16">
        <h2 className="text-2xl font-black text-gray-900">Quick facts</h2>
        <dl className="mt-6 grid md:grid-cols-2 gap-x-12 gap-y-4">
          {[
            ["Founded", "2024 · Accra, Ghana"],
            ["Headquarters", "Accra, Ghana · Lagos, Nigeria"],
            ["Markets served", "Ghana, Nigeria"],
            [
              "Categories",
              "Marketplace, Food, Apartments, Vendors, Services, Events, Health",
            ],
            ["Payments", "Flutterwave (Cards, Mobile Money, Bank Transfer)"],
            ["Pronunciation", "smile-BAH-bah hub"],
          ].map(([k, v]) => (
            <div key={k} className="border-b border-gray-100 pb-3">
              <dt className="text-xs font-black tracking-wider text-gray-500">
                {k.toUpperCase()}
              </dt>
              <dd className="mt-1 text-sm text-gray-900">{v}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}

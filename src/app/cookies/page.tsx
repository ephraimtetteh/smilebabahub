// app/cookies/page.tsx — Cookie Policy (was a 404 from the footer)
import type { Metadata } from "next";
import { PolicyPage, Section } from "@/src/components/legal/PolicyPage";

export const metadata: Metadata = {
  title: "Cookie Policy — SmileBabaHub",
  description: "Which cookies and similar storage SmileBabaHub uses, and why.",
  alternates: { canonical: "/cookies" },
};

const ROWS: [string, string, string][] = [
  ["Signed-in session", "Keeps you signed in securely (refresh cookie, httpOnly). Ends after 7 days unused or 30 days.", "Essential"],
  ["Security", "Spots unusual sign-ins and stops abuse (rate limiting, fraud checks).", "Essential"],
  ["Preferences", "Remembers your country, currency and cart on this device.", "Essential"],
  ["Payments", "Set by Flutterwave on its own checkout page while you pay.", "Essential (third party)"],
  ["Analytics", "Counts page views on SmileBaba so we know what to improve. We don't sell this data.", "Analytics"],
  ["Referral links", "Remembers which marketer sent you, for 30 days, so they're credited.", "Functional"],
];

export default function CookiesPage() {
  return (
    <PolicyPage
      eyebrow="COOKIE POLICY"
      title="Cookies on"
      accent="SmileBabaHub."
      updated="22 December 2026"
      intro={<p>We keep cookies to what the site needs to work and stay secure. We don&apos;t use advertising cookies.</p>}
    >
      <Section title="What we use">
        <div className="overflow-x-auto">
          <table className="w-full overflow-hidden rounded-2xl border border-gray-100 text-sm">
            <thead className="bg-gray-50 text-left">
              <tr>
                <th className="px-4 py-3 font-black">Purpose</th>
                <th className="px-4 py-3 font-black">What it does</th>
                <th className="px-4 py-3 font-black">Type</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map(([a, b, c]) => (
                <tr key={a} className="border-t border-gray-100 align-top">
                  <td className="px-4 py-3 font-semibold text-gray-900">{a}</td>
                  <td className="px-4 py-3">{b}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{c}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
      <Section title="Your choices">
        <p>
          You can block or delete cookies in your browser settings. Essential cookies are needed to sign in, pay and
          keep your account safe — without them those parts of the site won&apos;t work.
        </p>
      </Section>
      <Section title="The app">
        <p>
          The SmileBaba app doesn&apos;t use browser cookies. It keeps your sign-in on your phone, only for SmileBaba,
          and removes it when you sign out.
        </p>
      </Section>
      <Section title="Questions">
        <p>
          Email <a className="text-blue-600 underline" href="mailto:support@smilebabahub.com">support@smilebabahub.com</a>. See also our{" "}
          <a className="text-blue-600 underline" href="/legal/privacy">Privacy Policy</a>.
        </p>
      </Section>
    </PolicyPage>
  );
}

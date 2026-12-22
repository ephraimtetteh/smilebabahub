// app/returns/page.tsx — Returns & Refunds (was a 404 from the footer)
import type { Metadata } from "next";
import Link from "next/link";
import { PolicyPage, Section } from "@/src/components/legal/PolicyPage";

export const metadata: Metadata = {
  title: "Returns & Refunds — SmileBabaHub",
  description: "How refunds, returns and cancellations work for shop orders, SmileStays bookings and SmileBaba Global on SmileBabaHub.",
  alternates: { canonical: "/returns" },
};

export default function ReturnsPage() {
  return (
    <PolicyPage
      eyebrow="RETURNS & REFUNDS"
      title="Your money is"
      accent="protected."
      updated="22 December 2026"
      intro={
        <p>
          When you pay through SmileBaba, we hold the money until the order is delivered or your stay begins. If
          something goes wrong, you ask for a refund from your order page — no need to chase the seller.
        </p>
      }
    >
      <Section title="Shop & Food orders (paid on SmileBaba)">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <b>Before the seller dispatches:</b> cancel from <Link className="text-blue-600 underline" href="/account/orders">My orders</Link> and you get a full refund.
          </li>
          <li>
            <b>Not delivered, wrong or not as described:</b> open the order and tap <i>Request refund</i> within the
            return window (7 days for most shop items). Add photos — it speeds things up.
          </li>
          <li>
            <b>Seller cancels:</b> you are refunded automatically to the card or mobile-money wallet you paid with.
          </li>
          <li>
            <b>Food</b> can't be returned once prepared. If an order is wrong or never arrives, report it the same day.
          </li>
          <li>
            If the seller doesn&apos;t respond or disagrees, our support team reviews it and can refund you from the
            money we hold.
          </li>
        </ul>
      </Section>

      <Section title="SmileStays bookings">
        <ul className="list-disc space-y-2 pl-5">
          <li>Your payment is held until check-in.</li>
          <li>
            <b>Before the host confirms</b>, cancel from <Link className="text-blue-600 underline" href="/account/bookings">My bookings</Link> for a full refund.
          </li>
          <li>If the host declines or cancels, you get a full refund.</li>
          <li>After the host confirms, message the host to arrange a cancellation; if you can&apos;t agree, contact us.</li>
          <li>
            If the place isn&apos;t as described or you can&apos;t get in, report it straight away from your booking page
            and we&apos;ll step in.
          </li>
        </ul>
      </Section>

      <Section title="SmileBaba Global (AliExpress)">
        <ul className="list-disc space-y-2 pl-5">
          <li>You pay SmileBaba and we buy the item from AliExpress for you.</li>
          <li>If we can&apos;t place your order, you get a full refund.</li>
          <li>
            If it never arrives or isn&apos;t as described, tell us from your Global order page. We open a dispute
            with AliExpress for you and refund you once it&apos;s resolved in your favour.
          </li>
          <li>Import duty charged by customs on delivery isn&apos;t refundable by SmileBaba.</li>
        </ul>
      </Section>

      <Section title="Marketplace listings (pay the seller directly)">
        <p>
          Vehicles, property, services and other classifieds are arranged directly between you and the seller, so
          SmileBaba can&apos;t refund those payments. Meet in public, inspect before paying, and{" "}
          <b>report the listing</b> if anything seems wrong — we act on reports quickly.
        </p>
      </Section>

      <Section title="Subscriptions, boosts and promotions">
        <ul className="list-disc space-y-2 pl-5">
          <li>Plans and boosts start immediately, so they aren&apos;t refundable once active.</li>
          <li>
            A promotion is only paid for after we approve it. If we can&apos;t run a paid campaign, you get a full
            refund.
          </li>
          <li>Charged twice or charged by mistake? Contact us within 30 days and we&apos;ll put it right.</li>
        </ul>
      </Section>

      <Section title="How long refunds take">
        <p>
          Mobile money: usually within 24 hours. Cards: 5–10 working days, depending on your bank. You&apos;ll get an
          email and a notification when it&apos;s sent.
        </p>
      </Section>
    </PolicyPage>
  );
}

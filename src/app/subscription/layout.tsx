import IosPurchaseGate from "@/src/components/IosPurchaseGate";

export default function SubscriptionLayout({ children }: { children: React.ReactNode }) {
  return (
    <section>
      <IosPurchaseGate>{children}</IosPurchaseGate>
    </section>
  );
}

// src/lib/globalOrders.ts — labels for SmileBaba Global order statuses
export const GLOBAL_STEPS = [
  { key: "paid", label: "Paid" },
  { key: "placed", label: "Ordered from AliExpress" },
  { key: "shipped", label: "Shipped" },
  { key: "delivered", label: "Delivered" },
];
const RANK: Record<string, number> = { pending_payment: -1, paid: 0, awaiting_fulfillment: 0, placed: 1, shipped: 2, delivered: 3 };
export const globalRank = (s: string) => RANK[s] ?? -1;
export const GLOBAL_STATUS_LABEL: Record<string, string> = {
  pending_payment: "Waiting for payment",
  paid: "Paid — being ordered",
  awaiting_fulfillment: "Paid — being ordered",
  placed: "Ordered from AliExpress",
  shipped: "On its way",
  delivered: "Delivered",
  cancelled: "Cancelled",
  refunded: "Refunded",
};

// src/lib/iosApp.ts
// The mobile app opens website pages with ?src=ios or ?src=android. Apple
// (App Store 3.1.1) and Google (Play Payments policy) don't allow buying
// digital items — subscription plans, listing boosts — from inside the app
// except through their own billing, so while a page is open in the app's
// browser those purchases are switched off. Real-world goods and
// services (Global orders, bookings, TV/radio promotions) are unaffected.

const KEY = "sb_ios_app";

export const IOS_PURCHASE_MESSAGE =
  "Plans and boosts can't be bought in the SmileBaba app. Anything already on your account still works here.";

/** API calls that buy a digital item */
const DIGITAL_PURCHASE = [
  /^\/?payments\/(gh|ng)\/initialize/, // subscription plans
  /^\/?payments\/boost\//, // ad boosts
  /^\/?ads\/[^/]+\/boost/,
  /^\/?listings\/[^/]+\/boost/,
];

export function rememberIosAppFromUrl() {
  if (typeof window === "undefined") return;
  try {
    const src = new URLSearchParams(window.location.search).get("src");
    if (src === "ios" || src === "android") {
      sessionStorage.setItem(KEY, "1");
    }
  } catch {
    /* storage blocked — nothing to remember */
  }
}

export function isInIosApp(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return sessionStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

export function isDigitalPurchase(url: string | undefined): boolean {
  if (!url) return false;
  const path = url.replace(/^https?:\/\/[^/]+/, "").replace(/^\/smilebaba/, "");
  return DIGITAL_PURCHASE.some((re) => re.test(path));
}

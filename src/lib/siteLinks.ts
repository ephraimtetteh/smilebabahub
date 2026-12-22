// src/lib/siteLinks.ts — every public page, grouped. Feeds the /sitemap
// page AND /sitemap.xml, so they can't drift apart. Only pages that exist.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.smilebabahub.com").replace(/\/+$/, "");

export const SITE_SECTIONS: { title: string; links: [string, string][] }[] = [
  {
    title: "Shop",
    links: [
      ["Home", "/"],
      ["E-Commerce shop", "/ecommerce"],
      ["SmileBaba Global (AliExpress)", "/ecommerce/global"],
      ["Marketplace", "/ads"],
      ["Food", "/food"],
      ["SmileStays — apartments & hotels", "/ads?category=apartments"],
      ["Send Money", "/money/send"],
      ["SmileBaba TV", "/tv"],
    ],
  },
  {
    title: "Sell & grow",
    links: [
      ["Start selling", "/sell"],
      ["How to sell", "/how-to-sell"],
      ["Plans & pricing", "/subscribe"],
      ["Promote your business", "/promote"],
      ["Affiliate programme", "/marketer"],
    ],
  },
  {
    title: "Your account",
    links: [
      ["Sign in", "/auth/login"],
      ["Create account", "/auth/register"],
      ["Track your orders", "/orders"],
      ["My account", "/account"],
    ],
  },
  {
    title: "Help",
    links: [
      ["Help Center", "/help"],
      ["How to buy", "/how-to-buy"],
      ["Shipping & delivery", "/shipping"],
      ["Returns & refunds", "/returns"],
      ["Contact us", "/contact"],
    ],
  },
  {
    title: "Company & legal",
    links: [
      ["About us", "/about"],
      ["Careers", "/careers"],
      ["Press & media", "/press"],
      ["Terms & conditions", "/terms"],
      ["Privacy policy", "/legal/privacy"],
      ["Cookie policy", "/cookies"],
    ],
  },
];

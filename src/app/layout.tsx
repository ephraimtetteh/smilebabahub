import "./globals.css";
import ReferralCapture from "@/src/lib/referral/ReferralCapture";
import SupportWhatsAppButton from "@/src/components/support/SupportWhatsAppButton";
import type { Metadata, Viewport } from "next";
import { Outfit } from "next/font/google";
import { ToastContainer } from "react-toastify";
import LayoutWrapper from "@/src/components/LayoutShell";
import { RadioProvider } from "@/src/components/RadioContext";
import { siteMetadata, siteViewport } from "@/src/lib/seo/metadata";
import SeoHead from "@/src/components/SeoHead";
import WelcomeDirective from "../components/WelcomeDirective";
import IosAppMarker from "@/src/components/IosAppMarker";
// import FloatingInstallButton from "../components/FloatingInstallButton";

// ── Font ───────────────────────────────────────────────────────────────────
const outfit = Outfit({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-outfit",
});

// ── Viewport ──────────────────────────────────────────────────────────────
export const viewport: Viewport = {
  themeColor: "#ffc105",
  width: "device-width",
  initialScale: 1,
};

// ── Metadata ──────────────────────────────────────────────────────────────
export const metadata: Metadata = {
  title: {
    default: "SmileBaba Hub — Buy, Sell Everything you need",
    template: "%s | SmileBaba Hub",
  },
  description:
    "SmileBaba Hub is the trusted online marketplace to buy and sell products, food, and apartments across Ghana and Nigeria. Discover great deals, connect with verified vendors, and shop smarter every day.",
  keywords: [
    "online marketplace Ghana",
    "buy and sell Nigeria",
    "phones for sale Ghana",
    "cars for sale Lagos",
    "electronics Accra",
    "fashion Nigeria",
    "SmileBaba marketplace",
    "post free ad Ghana",
    "second hand phones Ghana",
    "buy car Nigeria",
    "food delivery Ghana",
    "apartments Ghana",
    "short stay Accra",
  ],
  authors: [{ name: "SmileBaba Hub", url: "https://smilebabahub.com" }],
  creator: "SmileBaba Hub",
  metadataBase: new URL("https://smilebabahub.com"),

  openGraph: {
    title: "SmileBaba Hub — Buy & Sell in Ghana and Nigeria",
    description:
      "Find deals on phones, cars, electronics, food, fashion, and apartments from verified vendors across Ghana and Nigeria.",
    url: "https://smilebabahub.com",
    siteName: "SmileBaba Hub",
    locale: "en_GH",
    type: "website",
    images: [
      {
        url: "/logo1.jpg",
        width: 1200,
        height: 630,
        alt: "SmileBaba Hub — Ghana & Nigeria Online Marketplace",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "SmileBaba Hub — Buy & Sell in Ghana and Nigeria",
    description:
      "Phones, cars, food, fashion and apartments from verified vendors across Ghana and Nigeria.",
    images: ["/logo1.jpg"],
    site: "@smilebabahub",
  },

  alternates: { canonical: "https://smilebabahub.com" },

  icons: {
    icon: "/logo1.jpg",
    shortcut: "/logo1.jpg",
    apple: "/logo1.jpg",
  },

  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
};

// ── Root layout ────────────────────────────────────────────────────────────
// StoreProvider, BackendWakeUp, GuestLocationDetector, useAppUpdates
// are all handled inside LayoutWrapper (LayoutShell.tsx) — no need to duplicate here.
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={outfit.variable}>
      <body
        className={`relative min-h-screen ${outfit.className} antialiased`}
        suppressHydrationWarning
      >
        <SeoHead />
        {/* <FloatingInstallButton /> */}
        <RadioProvider>
          <LayoutWrapper>
            {children}
            <WelcomeDirective />
            {/* WhatsApp support button (bottom-right) + referral-link capture */}
            <SupportWhatsAppButton />
            <ReferralCapture />
            <IosAppMarker />
          </LayoutWrapper>
        </RadioProvider>

        <ToastContainer
          position="top-right"
          autoClose={4000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          pauseOnFocusLoss={false}
          pauseOnHover
          theme="light"
        />
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { JsonLd } from "@/components/JsonLd";
import { StorefrontShell } from "@/components/StorefrontShell";
import { StoreProvider } from "@/context/StoreContext";
import {
  buildOrganizationSchema,
  buildWebsiteSchema,
  getSiteUrl,
} from "@/lib/seo";
import { themeSettings } from "@/lib/theme-config";
import "./globals.css";

const nexaHeavy = localFont({
  src: "../../public/fonts/Fontfabric-NexaHeavy.otf",
  weight: "400",
  style: "normal",
  variable: "--font-nexa-heavy",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${themeSettings.brandName} | Vinyl Speaker & Projection Lamp Store`,
    template: `%s | ${themeSettings.brandName}`,
  },
  description:
    "Shop magnetic NFC vinyl speakers and warm LED projection lamps at FENZOO. Fast dispatch, secure checkout, and worldwide delivery.",
  keywords: [
    "FENZOO",
    "NFC vinyl speaker",
    "fridge magnet vinyl speaker",
    "personalized music magnet",
    "projection lamp",
    "ambient desk lighting",
    "gift audio gadgets",
  ],
  authors: [{ name: themeSettings.brandName }],
  creator: themeSettings.brandName,
  publisher: themeSettings.brandName,
  alternates: {
    canonical: siteUrl,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: themeSettings.brandName,
    title: `${themeSettings.brandName} | Vinyl Speaker & Projection Lamp Store`,
    description:
      "Shop magnetic NFC vinyl speakers and warm LED projection lamps at FENZOO.",
    images: [
      {
        url: "/images/hero-vinyl-speaker-v2.jpg",
        alt: "FENZOO Magnetic NFC Vinyl Speaker",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${themeSettings.brandName} | Vinyl Speaker & Projection Lamp Store`,
    description:
      "Shop magnetic NFC vinyl speakers and warm LED projection lamps at FENZOO.",
    images: ["/images/hero-vinyl-speaker-v2.jpg"],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      data-animations={String(themeSettings.enableAnimations)}
      className={`${nexaHeavy.variable} ${plusJakarta.variable} ${inter.variable}`}
    >
      <body>
        <JsonLd data={buildOrganizationSchema()} />
        <JsonLd data={buildWebsiteSchema()} />
        <StoreProvider>
          <StorefrontShell>{children}</StorefrontShell>
        </StoreProvider>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { Bebas_Neue, IBM_Plex_Mono, Manrope } from "next/font/google";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { StorefrontShell } from "@/components/StorefrontShell";
import { StoreProvider } from "@/context/StoreContext";
import { themeSettings } from "@/lib/theme-config";
import "./globals.css";

const nexaHeavy = localFont({
  src: "../../public/fonts/Fontfabric-NexaHeavy.otf",
  weight: "400",
  style: "normal",
  variable: "--font-nexa-heavy",
  display: "swap",
});

const bebasNeue = Bebas_Neue({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-bebas-neue",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-plex-mono",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${themeSettings.brandName} — Series 01 Tactile Audio & Lighting`,
    template: `%s – ${themeSettings.brandName}`,
  },
  description:
    "Magnetic NFC Vinyl Speaker & Warm LED Projection Lamp. Tactile sound and atmospheric light engineered for your space.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      data-animations={String(themeSettings.enableAnimations)}
      className={`${nexaHeavy.variable} ${bebasNeue.variable} ${ibmPlexMono.variable} ${manrope.variable}`}
    >
      <body>
        <StoreProvider>
          <StorefrontShell>{children}</StorefrontShell>
        </StoreProvider>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { Instrument_Serif, Manrope } from "next/font/google";
import type { ReactNode } from "react";
import { StorefrontShell } from "@/components/StorefrontShell";
import { StoreProvider } from "@/context/StoreContext";
import { themeSettings } from "@/lib/theme-config";
import "./globals.css";

const instrumentSerif = Instrument_Serif({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-instrument-serif",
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
    default: `${themeSettings.brandName} — Holiday Atelier`,
    template: `%s – ${themeSettings.brandName}`,
  },
  description:
    "Curated winter objects, signature gifts, and seasonal keepsakes wrapped in burgundy silk.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      data-animations={String(themeSettings.enableAnimations)}
      className={`${instrumentSerif.variable} ${manrope.variable}`}
    >
      <body>
        <StoreProvider>
          <StorefrontShell>{children}</StorefrontShell>
        </StoreProvider>
      </body>
    </html>
  );
}

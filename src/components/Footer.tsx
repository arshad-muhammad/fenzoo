"use client";

import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import {
  footerCareLinks,
  footerShopLinks,
  messages,
  themeSettings,
} from "@/lib/theme-config";

const paymentBadges = ["VISA", "MC", "AMEX", "APPLE PAY", "SEPA"];

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="fenzo-container relative z-[1]">
        <div
          className="grid grid-cols-[1.6fr_1fr_1fr] max-md:grid-cols-1 gap-[clamp(2rem,4vw,3.5rem)] pb-10 border-b border-white/14"
          data-reveal="up"
        >
          <div className="grid gap-3.5 content-start justify-items-start">
            <div className="flex items-center gap-3.5">
              <BrandLogo variant="crest" size="sm" showWordmark={false} />
              <span className="site-footer__wordmark">
                {themeSettings.brandName.toLowerCase()}
              </span>
            </div>
            <p className="text-white/75 text-[0.88rem] max-w-[34ch]">
              {messages.footer.brandSummary}
            </p>
          </div>

          <div>
            <h3 className="block font-[family-name:var(--font-mono)] text-[0.68rem] font-medium tracking-[0.14em] uppercase text-white/60 mb-4">
              {messages.footer.menuOneTitle}
            </h3>
            <ul className="list-none m-0 p-0 grid gap-2">
              {footerShopLinks.map((link) => (
                <li key={link.url}>
                  <Link
                    href={link.url}
                    className="inline-block text-white/85 text-[0.86rem] transition-all duration-200 hover:text-white hover:translate-x-[3px]"
                  >
                    {link.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="block font-[family-name:var(--font-mono)] text-[0.68rem] font-medium tracking-[0.14em] uppercase text-white/60 mb-4">
              {messages.footer.menuTwoTitle}
            </h3>
            <ul className="list-none m-0 p-0 grid gap-2">
              {footerCareLinks.map((link) => (
                <li key={link.url}>
                  <Link
                    href={link.url}
                    className="inline-block text-white/85 text-[0.86rem] transition-all duration-200 hover:text-white hover:translate-x-[3px]"
                  >
                    {link.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-6 font-[family-name:var(--font-mono)] text-[0.68rem] tracking-[0.08em] uppercase text-white/65">
          <p>
            &copy; 2026 {themeSettings.brandName}. {messages.footer.copyright}
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center justify-center h-6 px-2.5 rounded-[4px] bg-white/14 border border-white/24 text-[0.6rem] font-semibold tracking-wider text-white">
              EUROPE (EUR €)
            </span>
            {paymentBadges.map((badge) => (
              <span
                key={badge}
                className="inline-flex items-center justify-center h-6 px-2 rounded-[4px] bg-white/10 border border-white/18 text-[0.6rem] font-semibold tracking-wider text-white/85"
              >
                {badge}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

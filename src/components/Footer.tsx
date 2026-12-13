"use client";

import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import {
  businessInfo,
  footerCareLinks,
  footerLegalLinks,
  footerShopLinks,
  messages,
  themeSettings,
} from "@/lib/theme-config";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="fenzo-container relative z-[1]">
        <div
          className="grid grid-cols-[1.45fr_1fr_1fr_1fr] max-lg:grid-cols-2 max-sm:grid-cols-1 gap-[clamp(2rem,4vw,3.5rem)] pb-12 border-b border-white/12"
          data-reveal="up"
        >
          <div className="grid gap-3.5 content-start justify-items-start">
            <div className="flex items-center gap-3">
              <BrandLogo variant="crest" size="sm" showWordmark={false} />
              <span className="site-footer__wordmark">
                {themeSettings.brandName.toLowerCase()}
              </span>
            </div>
            <p className="text-white/75 text-[0.9rem] leading-relaxed max-w-[30ch]">
              {messages.footer.brandSummary}
            </p>
            <div className="grid gap-1 pt-1 text-[0.82rem] text-white/68">
              <a
                href={`mailto:${businessInfo.supportEmail}`}
                className="hover:text-white transition-colors"
              >
                {businessInfo.supportEmail}
              </a>
              <span className="text-white/55">{businessInfo.supportHours}</span>
            </div>
          </div>

          <div>
            <h3 className="text-[0.82rem] font-medium text-white/55 mb-4">
              {messages.footer.menuOneTitle}
            </h3>
            <ul className="list-none m-0 p-0 grid gap-2.5">
              {footerShopLinks.map((link) => (
                <li key={link.url}>
                  <Link
                    href={link.url}
                    className="inline-block text-white/85 text-[0.9rem] transition-colors duration-200 hover:text-white"
                  >
                    {link.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[0.82rem] font-medium text-white/55 mb-4">
              {messages.footer.menuTwoTitle}
            </h3>
            <ul className="list-none m-0 p-0 grid gap-2.5">
              {footerCareLinks.map((link) => (
                <li key={link.url}>
                  <Link
                    href={link.url}
                    className="inline-block text-white/85 text-[0.9rem] transition-colors duration-200 hover:text-white"
                  >
                    {link.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[0.82rem] font-medium text-white/55 mb-4">
              {messages.footer.menuThreeTitle}
            </h3>
            <ul className="list-none m-0 p-0 grid gap-2.5">
              {footerLegalLinks.map((link) => (
                <li key={link.url}>
                  <Link
                    href={link.url}
                    className="inline-block text-white/85 text-[0.9rem] transition-colors duration-200 hover:text-white"
                  >
                    {link.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-7 text-[0.82rem] text-white/58">
          <p>
            &copy; 2026 {businessInfo.legalName}. {messages.footer.copyright}
          </p>
          <span className="text-white/60">
            Encrypted Checkout via Shopify &amp; Authorized Payment Partners
          </span>
        </div>
      </div>
    </footer>
  );
}

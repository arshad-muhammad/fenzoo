"use client";

import Link from "next/link";
import { useState } from "react";
import { useStore } from "@/context/StoreContext";
import {
  availableCountries,
  footerCareLinks,
  footerShopLinks,
  messages,
  themeSettings,
} from "@/lib/theme-config";

const paymentBadges = ["VISA", "MC", "AMEX", "APPLE PAY", "SHOP PAY"];

export function Footer() {
  const { country, setCountryByCode } = useStore();
  const [draftCountry, setDraftCountry] = useState<string | null>(null);
  const selectedCountry = draftCountry ?? country.isoCode;

  const handleLocaleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCountryByCode(selectedCountry);
    setDraftCountry(null);
  };

  return (
    <footer className="site-footer">
      <div className="fenzo-container relative z-[1]">
        <div
          className="grid grid-cols-[1.45fr_1fr_1fr_1.2fr] max-lg:grid-cols-2 max-sm:grid-cols-1 gap-[clamp(2rem,4vw,3.5rem)] pb-12 border-b border-white/16"
          data-reveal="up"
        >
          <div className="grid gap-[0.85rem] content-start">
            <span className="site-footer__wordmark">{themeSettings.brandName}</span>
            <p className="text-[rgba(252,251,249,0.76)] text-[0.92rem] max-w-[34ch]">
              {messages.footer.brandSummary}
            </p>
          </div>

          <div>
            <h3 className="block font-[family-name:var(--font-body)] text-[0.72rem] font-semibold tracking-[0.14em] uppercase text-[rgba(252,251,249,0.65)] mb-4">
              {messages.footer.menuOneTitle}
            </h3>
            <ul className="list-none m-0 p-0 grid gap-[0.55rem]">
              {footerShopLinks.map((link) => (
                <li key={link.url}>
                  <Link
                    href={link.url}
                    className="inline-block text-[rgba(252,251,249,0.86)] text-[0.92rem] transition-all duration-200 hover:text-white hover:translate-x-[3px]"
                  >
                    {link.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="block font-[family-name:var(--font-body)] text-[0.72rem] font-semibold tracking-[0.14em] uppercase text-[rgba(252,251,249,0.65)] mb-4">
              {messages.footer.menuTwoTitle}
            </h3>
            <ul className="list-none m-0 p-0 grid gap-[0.55rem]">
              {footerCareLinks.map((link) => (
                <li key={link.url}>
                  <Link
                    href={link.url}
                    className="inline-block text-[rgba(252,251,249,0.86)] text-[0.92rem] transition-all duration-200 hover:text-white hover:translate-x-[3px]"
                  >
                    {link.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <form onSubmit={handleLocaleSubmit} className="grid gap-1">
              <label
                htmlFor="footer-country"
                className="block font-[family-name:var(--font-body)] text-[0.72rem] font-semibold tracking-[0.14em] uppercase text-[rgba(252,251,249,0.65)] mb-4"
              >
                {messages.footer.countryLabel}
              </label>
              <div className="flex gap-2 flex-wrap">
                <select
                  id="footer-country"
                  value={selectedCountry}
                  onChange={(e) => setDraftCountry(e.target.value)}
                  className="flex-1 min-w-[170px] px-[0.85rem] py-[0.65rem] rounded-[12px] border border-white/26 bg-white/12 text-white text-[0.86rem]"
                >
                  {availableCountries.map((c) => (
                    <option key={c.isoCode} value={c.isoCode} className="text-[#19090c]">
                      {c.name} ({c.currencyCode} {c.symbol})
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="btn btn--light !px-[1.1rem] !py-[0.65rem]"
                >
                  {messages.footer.updateLocalization}
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-6 text-[0.84rem] text-[rgba(252,251,249,0.7)]">
          <p>
            &copy; 2026 {themeSettings.brandName}.{" "}
            {messages.footer.copyright}
          </p>
          <div className="flex flex-wrap gap-[0.45rem]">
            {paymentBadges.map((badge) => (
              <span
                key={badge}
                className="inline-flex items-center justify-center h-6 px-2 rounded bg-white/12 border border-white/20 text-[0.65rem] font-semibold tracking-wider text-white/90"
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

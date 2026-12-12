"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { useStore } from "@/context/StoreContext";
import { mainNavigation, messages, themeSettings } from "@/lib/theme-config";

export function Header() {
  const pathname = usePathname();
  const { cart, openDrawer } = useStore();
  const [isScrolled, setIsScrolled] = useState(false);
  const mobileDrawerRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const openMobileMenu = () => {
    mobileDrawerRef.current?.showModal();
  };

  const closeMobileMenu = () => {
    if (mobileDrawerRef.current?.open) {
      mobileDrawerRef.current.close();
    }
  };

  return (
    <>
      <header className={`arctic-nav-wrap ${isScrolled ? "is-scrolled" : ""}`}>
        <div className="arctic-nav max-lg:!grid-cols-[1fr_auto]">
          {/* Left: Stylized Brand Mark */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={openMobileMenu}
              className="hidden max-lg:grid w-9 h-9 rounded-full border border-white/30 bg-white/10 text-white place-items-center cursor-pointer"
              aria-label={messages.accessibility.menu}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <path d="M4 7h16M4 12h16M4 17h12" />
              </svg>
            </button>

            <Link
              href="/"
              className="inline-flex items-center gap-2 group"
              aria-label={themeSettings.brandName.toLowerCase()}
            >
              <BrandLogo variant="lockup" size="md" />
            </Link>
          </div>

          {/* Center: Bracketed Micro Navigation */}
          <nav
            className="flex justify-center max-lg:hidden"
            aria-label={messages.header.menu}
          >
            <ul className="flex items-center gap-4 list-none m-0 p-0">
              {mainNavigation.map((link) => {
                const isActive =
                  pathname === link.url ||
                  (link.url !== "/" && pathname.startsWith(link.url));
                return (
                  <li key={link.url}>
                    <Link
                      href={link.url}
                      className={`arctic-nav__link ${isActive ? "is-active" : ""}`}
                    >
                      {link.title}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Right: Crisp White Rounded-Square Icon Buttons */}
          <div className="flex items-center justify-end gap-2">
            <Link
              href="/search"
              className="w-[32px] h-[32px] rounded-full bg-white text-[var(--color-ink-dark)] grid place-items-center shadow-[0_6px_16px_rgba(12,20,28,0.22)] transition-transform duration-200 hover:-translate-y-[1px] hover:bg-[#e6eff7]"
              aria-label={messages.header.search}
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" />
              </svg>
            </Link>

            <button
              type="button"
              onClick={openDrawer}
              className="relative w-[32px] h-[32px] rounded-full bg-white text-[var(--color-ink-dark)] grid place-items-center shadow-[0_6px_16px_rgba(12,20,28,0.22)] transition-transform duration-200 hover:-translate-y-[1px] hover:bg-[#e6eff7] cursor-pointer"
              aria-label={messages.header.cart}
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                aria-hidden="true"
              >
                <path d="M6 8h12l1 12H5L6 8z" />
                <path d="M9 8V6a3 3 0 016 0v2" />
              </svg>
              {cart.itemCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 inline-grid place-items-center min-w-[17px] h-[17px] px-1 rounded-full bg-[var(--color-primary)] text-white border border-white text-[0.62rem] font-bold">
                  {cart.itemCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <dialog
        ref={mobileDrawerRef}
        onClick={(e) => {
          if (e.target === mobileDrawerRef.current) closeMobileMenu();
        }}
        className="mobile-drawer"
        aria-label={messages.header.menu}
      >
        <div className="p-6 grid gap-8">
          <div className="flex items-center justify-between">
            <BrandLogo variant="lockup" size="md" />
            <button
              type="button"
              onClick={closeMobileMenu}
              className="w-9 h-9 rounded-full border border-white/25 bg-white/10 text-white grid place-items-center cursor-pointer"
              aria-label={messages.accessibility.close}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
          <nav className="grid gap-3">
            {mainNavigation.map((link) => (
              <Link
                key={link.url}
                href={link.url}
                onClick={closeMobileMenu}
                className="font-[family-name:var(--font-display)] text-[1.6rem] tracking-[-0.02em] py-2 border-b border-white/15 text-white hover:text-[var(--color-accent)]"
              >
                {link.title}
              </Link>
            ))}
          </nav>
        </div>
      </dialog>
    </>
  );
}

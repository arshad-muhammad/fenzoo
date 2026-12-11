"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useStore } from "@/context/StoreContext";
import { mainNavigation, messages, themeSettings } from "@/lib/theme-config";

export function Header() {
  const pathname = usePathname();
  const { cart, openDrawer } = useStore();
  const [isScrolled, setIsScrolled] = useState(false);
  const [pillStyle, setPillStyle] = useState<{
    width: number;
    left: number;
    visible: boolean;
  }>({ width: 0, left: 0, visible: false });

  const navListRef = useRef<HTMLUListElement>(null);
  const mobileDrawerRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const movePillTo = (target: HTMLElement | null) => {
    if (!target || !navListRef.current) return;
    const listRect = navListRef.current.getBoundingClientRect();
    const rect = target.getBoundingClientRect();
    setPillStyle({
      width: rect.width,
      left: rect.left - listRect.left,
      visible: true,
    });
  };

  const resetPill = () => {
    if (!navListRef.current) return;
    const active = navListRef.current.querySelector<HTMLElement>(
      ".floating-nav__link.is-active"
    );
    if (active) {
      movePillTo(active);
    } else {
      setPillStyle((prev) => ({ ...prev, visible: false }));
    }
  };

  useEffect(() => {
    resetPill();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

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
      <header className={`floating-nav-wrap ${isScrolled ? "is-scrolled" : ""}`}>
        <div className="floating-nav max-lg:!grid-cols-[1fr_auto] max-lg:!pl-[0.65rem]">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={openMobileMenu}
              className="hidden max-lg:grid w-[38px] h-[38px] rounded-full border border-[rgba(109,13,29,0.12)] bg-white/65 place-items-center cursor-pointer"
              aria-label={messages.accessibility.menu}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                aria-hidden="true"
              >
                <path d="M4 7h16M4 12h16M4 17h12" />
              </svg>
            </button>

            <Link href="/" className="inline-flex items-center">
              <span className="floating-nav__wordmark">{themeSettings.brandName}</span>
            </Link>
          </div>

          <nav
            className="flex justify-center max-lg:hidden"
            aria-label={messages.header.menu}
          >
            <ul
              ref={navListRef}
              onMouseLeave={resetPill}
              className="relative flex items-center gap-1 list-none m-0 p-[0.2rem]"
            >
              <li
                className={`floating-nav__pill ${pillStyle.visible ? "is-visible" : ""}`}
                style={{
                  width: `${pillStyle.width}px`,
                  transform: `translateX(${pillStyle.left}px)`,
                }}
                aria-hidden="true"
              />
              {mainNavigation.map((link) => {
                const isActive =
                  pathname === link.url ||
                  (link.url !== "/" && pathname.startsWith(link.url));
                return (
                  <li key={link.url}>
                    <Link
                      href={link.url}
                      onMouseEnter={(e) => movePillTo(e.currentTarget)}
                      onFocus={(e) => movePillTo(e.currentTarget)}
                      className={`floating-nav__link relative z-[1] inline-flex items-center px-[0.95rem] py-[0.48rem] rounded-full text-[0.86rem] font-medium transition-colors duration-200 hover:text-[var(--color-primary)] ${
                        isActive
                          ? "is-active text-[var(--color-primary)]"
                          : "text-[var(--color-ink)]"
                      }`}
                    >
                      {link.title}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center justify-end gap-[0.4rem]">
            <Link
              href="/search"
              className="w-[38px] h-[38px] rounded-full grid place-items-center text-[var(--color-ink)] transition-colors hover:bg-[rgba(109,13,29,0.08)] hover:text-[var(--color-primary)]"
              aria-label={messages.header.search}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" />
              </svg>
            </Link>

            <Link
              href="/pages/contact"
              className="max-lg:hidden w-[38px] h-[38px] rounded-full grid place-items-center text-[var(--color-ink)] transition-colors hover:bg-[rgba(109,13,29,0.08)] hover:text-[var(--color-primary)]"
              aria-label={messages.header.account}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                aria-hidden="true"
              >
                <circle cx="12" cy="8" r="4" />
                <path d="M5 20a7 7 0 0114 0" />
              </svg>
            </Link>

            <button
              type="button"
              onClick={openDrawer}
              className="inline-flex items-center gap-[0.45rem] px-[1.05rem] py-[0.56rem] rounded-full bg-[var(--color-primary)] text-white text-[0.84rem] font-medium shadow-[0_8px_20px_rgba(109,13,29,0.24)] transition-all duration-300 hover:bg-[var(--color-primary-deep)] hover:-translate-y-[1px] cursor-pointer"
              aria-label={messages.header.cart}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                aria-hidden="true"
              >
                <path d="M6 8h12l1 12H5L6 8z" />
                <path d="M9 8V6a3 3 0 016 0v2" />
              </svg>
              <span className="max-lg:hidden">{messages.header.cart}</span>
              {cart.itemCount > 0 && (
                <span className="inline-grid place-items-center min-w-[19px] h-[19px] px-[0.28rem] rounded-full bg-white text-[var(--color-primary)] text-[0.7rem] font-bold">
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
            <span className="floating-nav__wordmark">{themeSettings.brandName}</span>
            <button
              type="button"
              onClick={closeMobileMenu}
              className="w-9 h-9 rounded-full border border-[var(--color-border)] bg-transparent grid place-items-center cursor-pointer"
              aria-label={messages.accessibility.close}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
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
                className="font-[family-name:var(--font-heading)] text-[1.65rem] py-2 border-b border-[var(--color-border)]"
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

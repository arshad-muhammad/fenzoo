"use client";

import Link from "next/link";
import { useState } from "react";
import { Hero3DStage, type HeroModelMode } from "@/components/sections/Hero3DStage";
import { useStore } from "@/context/StoreContext";
import { messages } from "@/lib/theme-config";
import type { Product } from "@/lib/types";

interface ChristmasHeroProps {
  leadProduct: Product | null;
  secondaryProduct: Product | null;
}

export function ChristmasHero({ leadProduct, secondaryProduct }: ChristmasHeroProps) {
  const { addToCart, formatMoney } = useStore();
  const [mode, setMode] = useState<HeroModelMode>("vinyl");
  const [adding, setAdding] = useState(false);

  const activeProduct =
    mode === "lamp" && secondaryProduct ? secondaryProduct : leadProduct;
  const activeVariant =
    activeProduct?.variants.find((v) => v.available) ??
    activeProduct?.variants[0] ??
    null;
  const onSale = Boolean(
    activeProduct?.compareAtPrice &&
      activeProduct.compareAtPrice > activeProduct.price
  );

  const handleQuickAdd = async () => {
    if (!activeProduct || !activeVariant || !activeProduct.available) return;
    setAdding(true);
    try {
      await addToCart({
        variantId: activeVariant.id,
        quantity: 1,
        product: {
          id: activeProduct.id,
          handle: activeProduct.handle,
          title: activeProduct.title,
          variantTitle:
            activeVariant.title === "Default Title" ? "" : activeVariant.title,
          price: activeVariant.price,
          image: activeProduct.featuredMedia?.url ?? null,
        },
      });
    } finally {
      setAdding(false);
    }
  };

  return (
    <section className="store-hero" data-editorial-hero>
      <div className="fenzo-container grid grid-cols-[1.02fr_0.98fr] max-lg:grid-cols-1 items-center gap-[clamp(2rem,4.5vw,4rem)]">
        {/* Left Conversion Copy */}
        <div className="grid gap-[1.25rem] justify-items-start">
          <div
            className="hero-rise inline-flex items-center gap-[0.65rem] px-[0.95rem] py-[0.44rem] rounded-full bg-white/85 border border-[var(--color-border)] backdrop-blur-[12px] text-[0.78rem] font-semibold text-[var(--color-ink)]"
            style={{ "--rise-delay": "40ms" } as React.CSSProperties}
          >
            <span className="text-[var(--color-primary)] tracking-[0.08em]" aria-hidden="true">
              &#9733;&#9733;&#9733;&#9733;&#9733;
            </span>
            <span>{messages.hero.proofText}</span>
          </div>

          <h1 className="grid gap-[0.02em]">
            <span className="block overflow-hidden pb-[0.06em]">
              <span
                className="store-hero__word"
                style={{ "--w-delay": "90ms" } as React.CSSProperties}
              >
                {messages.hero.headingLead}
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.06em]">
              <span
                className="store-hero__word text-[var(--color-primary)]"
                style={{ "--w-delay": "180ms" } as React.CSSProperties}
              >
                {messages.hero.headingAccent}
              </span>
            </span>
          </h1>

          <p
            className="hero-rise text-[var(--color-ink-muted)] text-[clamp(1rem,1.25vw,1.1rem)] max-w-[44ch]"
            style={{ "--rise-delay": "240ms" } as React.CSSProperties}
          >
            {messages.hero.subheading}
          </p>

          {/* Active Spotlight Buy Dock */}
          {activeProduct && (
            <div
              className="hero-rise w-full max-w-[520px] flex flex-wrap items-center justify-between gap-4 p-4 rounded-[20px] bg-white/88 backdrop-blur-xl border border-[var(--color-border)] shadow-[0_14px_34px_rgba(109,13,29,0.08)]"
              style={{ "--rise-delay": "280ms" } as React.CSSProperties}
            >
              <div className="grid gap-0.5">
                <span className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[var(--color-primary)]">
                  {mode === "vinyl"
                    ? "Drop 01 · Rotating Vinyl Player"
                    : "Drop 02 · Warm LED Projector"}
                </span>
                <Link
                  href={`/products/${activeProduct.handle}`}
                  className="font-semibold text-[0.98rem] text-[var(--color-ink)] hover:text-[var(--color-primary)]"
                >
                  {activeProduct.title}
                </Link>
                <div className="flex items-baseline gap-2 text-[0.96rem] font-bold text-[var(--color-primary)]">
                  <span>{formatMoney(activeProduct.price)}</span>
                  {onSale && activeProduct.compareAtPrice && (
                    <>
                      <s className="text-[var(--color-ink-muted)] font-normal text-[0.82rem]">
                        {formatMoney(activeProduct.compareAtPrice)}
                      </s>
                      <span className="px-2 py-0.5 rounded-full text-[0.66rem] font-semibold bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                        {mode === "vinyl" ? "-50% OFF" : "-38% OFF"}
                      </span>
                    </>
                  )}
                </div>
              </div>

              {activeProduct.available && activeVariant && (
                <button
                  type="button"
                  disabled={adding}
                  onClick={() => void handleQuickAdd()}
                  className="btn btn--primary !px-5 !py-[0.72rem] whitespace-nowrap"
                >
                  {adding ? messages.product.adding : `${messages.product.quickAdd} +`}
                </button>
              )}
            </div>
          )}

          <div
            className="hero-rise flex flex-wrap items-center gap-[0.85rem] pt-[0.15rem]"
            style={{ "--rise-delay": "320ms" } as React.CSSProperties}
          >
            <Link
              href={
                leadProduct
                  ? `/products/${leadProduct.handle}`
                  : "/collections/all"
              }
              className="btn btn--primary"
            >
              <span>{messages.hero.primaryLabel}</span>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                aria-hidden="true"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Link>
            <Link
              href={
                secondaryProduct
                  ? `/products/${secondaryProduct.handle}`
                  : "/collections/table-and-candlelight"
              }
              className="btn btn--secondary"
            >
              {messages.hero.secondaryLabel}
            </Link>
          </div>

          <div
            className="hero-rise flex flex-wrap gap-x-6 gap-y-[0.9rem] pt-1 text-[0.82rem] font-medium text-[var(--color-ink-muted)]"
            style={{ "--rise-delay": "380ms" } as React.CSSProperties}
          >
            {[messages.hero.perkOne, messages.hero.perkTwo, messages.hero.perkThree].map(
              (perk) => (
                <div key={perk} className="inline-flex items-center gap-[0.4rem]">
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="text-[var(--color-primary)]"
                    aria-hidden="true"
                  >
                    <path d="M5 12l5 5L20 7" />
                  </svg>
                  <span>{perk}</span>
                </div>
              )
            )}
          </div>
        </div>

        {/* Right Interactive 3D Stage */}
        <div>
          <Hero3DStage mode={mode} onModeChange={setMode} />
        </div>
      </div>
    </section>
  );
}

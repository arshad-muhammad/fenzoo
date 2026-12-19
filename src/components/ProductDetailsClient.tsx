"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { useStore } from "@/context/StoreContext";
import { cloudinaryUrl } from "@/lib/cloudinary";
import { sanitizeShopifyHtml } from "@/lib/format-description";
import { messages } from "@/lib/theme-config";
import type { Product } from "@/lib/types";

interface ProductDetailsClientProps {
  product: Product;
}

export function ProductDetailsClient({ product }: ProductDetailsClientProps) {
  const { addToCart, buyNow, formatMoney, isSyncing } = useStore();

  const initialVariant =
    product.variants.find((v) => v.available) ?? product.variants[0];
  const [selectedOptions, setSelectedOptions] = useState<string[]>(
    initialVariant?.options ?? []
  );
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [buyingNow, setBuyingNow] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const currentVariant = useMemo(() => {
    const exact = product.variants.find((v) =>
      v.options.every((opt, i) => opt === selectedOptions[i])
    );
    return exact ?? initialVariant;
  }, [product.variants, selectedOptions, initialVariant]);

  const isAvailable = Boolean(currentVariant?.available);
  const priceCurrency =
    currentVariant?.currencyCode ?? product.currencyCode;

  const onSale = Boolean(
    currentVariant?.compareAtPrice &&
      currentVariant.compareAtPrice > currentVariant.price
  );

  const galleryMedia = useMemo(() => {
    const base = [...product.media];
    if (
      currentVariant?.image &&
      !base.some((m) => m.url === currentVariant.image?.url)
    ) {
      base.unshift(currentVariant.image);
    }
    return base;
  }, [currentVariant, product.media]);

  const safeImageIdx =
    galleryMedia.length > 0 ? activeImageIdx % galleryMedia.length : 0;
  const activeMedia = galleryMedia[safeImageIdx] ?? null;

  const sanitizedHtml = useMemo(
    () => sanitizeShopifyHtml(product.descriptionHtml),
    [product.descriptionHtml]
  );

  const handleOptionChange = (optionIdx: number, value: string) => {
    setActionError(null);
    const next = [...selectedOptions];
    next[optionIdx] = value;
    setSelectedOptions(next);

    const matched = product.variants.find((v) =>
      v.options.every((opt, i) => opt === next[i])
    );
    if (matched?.image) {
      const idx = galleryMedia.findIndex((m) => m.url === matched.image?.url);
      if (idx >= 0) setActiveImageIdx(idx);
    }
  };

  const isOptionValueAvailable = (optionIdx: number, value: string) => {
    return product.variants.some(
      (v) =>
        v.available &&
        v.options[optionIdx] === value &&
        selectedOptions.every(
          (sel, idx) => idx === optionIdx || !sel || v.options[idx] === sel
        )
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentVariant || !currentVariant.available) return;
    setAdding(true);
    setActionError(null);
    try {
      const res = await addToCart({
        variantId: currentVariant.id,
        quantity,
        product: {
          id: product.id,
          handle: product.handle,
          title: product.title,
          variantTitle:
            currentVariant.title === "Default Title" ? "" : currentVariant.title,
          price: currentVariant.price,
          currencyCode: priceCurrency,
          image: product.featuredMedia?.url
            ? cloudinaryUrl(product.featuredMedia.url, { width: 320 })
            : null,
        },
      });
      if (!res.ok && res.error) {
        setActionError(res.error);
      }
    } finally {
      setAdding(false);
    }
  };

  const handleBuyNow = async () => {
    if (!currentVariant || !currentVariant.available) return;
    setBuyingNow(true);
    setActionError(null);
    try {
      const res = await buyNow({
        variantId: currentVariant.id,
        quantity,
      });
      if (!res.ok && res.error) {
        setActionError(res.error);
      }
    } finally {
      setBuyingNow(false);
    }
  };

  return (
    <section className="section-pad">
      <div className="fenzo-container grid grid-cols-[1.04fr_0.96fr] max-md:grid-cols-1 items-start gap-[clamp(2rem,5vw,4.5rem)]">
        {/* Interactive Gallery */}
        <div
          className="sticky max-md:static top-24 grid gap-4"
          data-reveal="up"
        >
          <div className="relative aspect-square rounded-[24px] overflow-hidden border border-[var(--color-border)] bg-[#2e0a29] shadow-[0_24px_56px_rgba(22,4,20,0.34)]">
            {activeMedia ? (
              <Image
                src={cloudinaryUrl(activeMedia.url, { width: 1200 })}
                alt={activeMedia.altText || product.title}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 48vw"
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full bg-[var(--color-surface-alt)]" />
            )}

            {galleryMedia.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setActiveImageIdx(
                      (i) => (i - 1 + galleryMedia.length) % galleryMedia.length
                    )
                  }
                  aria-label="Previous image"
                  className="glass-icon-btn w-10 h-10 absolute left-3.5 top-1/2 -translate-y-1/2"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M15 18l-6-6 6-6" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveImageIdx((i) => (i + 1) % galleryMedia.length)
                  }
                  aria-label="Next image"
                  className="glass-icon-btn w-10 h-10 absolute right-3.5 top-1/2 -translate-y-1/2"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M9 18l6-6-6-6" />
                  </svg>
                </button>
              </>
            )}
          </div>

          {galleryMedia.length > 1 && (
            <div className="grid grid-cols-6 max-sm:grid-cols-4 gap-2.5">
              {galleryMedia.map((media, idx) => {
                const selected = idx === safeImageIdx;
                return (
                  <button
                    key={`${media.url}-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    aria-label={`View product image ${idx + 1}`}
                    aria-pressed={selected}
                    className={`relative aspect-square rounded-[14px] overflow-hidden border transition-all cursor-pointer p-0 bg-[#2e0a29] ${
                      selected
                        ? "border-white ring-2 ring-white/45"
                        : "border-white/20 opacity-70 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={cloudinaryUrl(media.url, { width: 240 })}
                      alt={media.altText || product.title}
                      fill
                      sizes="100px"
                      className="object-cover"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Buy Box & Formatted Description */}
        <div className="grid gap-6" data-reveal="right">
          {product.vendor && <span className="eyebrow">{product.vendor}</span>}

          <h1 className="!text-[clamp(1.85rem,3vw,2.65rem)] !leading-[1.12]">
            {product.title}
          </h1>

          <div className="flex items-baseline gap-3 text-[1.35rem]">
            <span
              className={
                onSale ? "text-[var(--color-accent)] font-semibold" : "font-semibold"
              }
            >
              {formatMoney(
                currentVariant?.price ?? product.price,
                priceCurrency
              )}
            </span>
            {onSale && currentVariant?.compareAtPrice && (
              <s className="text-[var(--color-ink-muted)] text-[1rem]">
                {formatMoney(currentVariant.compareAtPrice, priceCurrency)}
              </s>
            )}
            {!isAvailable && (
              <span className="ml-2 px-3 py-0.5 rounded-full text-[0.76rem] font-medium bg-white/10 border border-white/20 text-white/80">
                {messages.product.soldOut}
              </span>
            )}
          </div>

          <form onSubmit={handleSubmit} className="grid gap-5">
            {!product.hasOnlyDefaultVariant && (
              <div className="grid gap-4">
                {product.options.map((option, optIdx) => (
                  <fieldset
                    key={option.name}
                    className="border-0 m-0 p-0 grid gap-[0.6rem]"
                  >
                    <legend className="text-[0.82rem] font-medium text-[var(--color-ink-muted)]">
                      {option.name}
                    </legend>
                    <div className="flex flex-wrap gap-2">
                      {option.values.map((value) => {
                        const checked = selectedOptions[optIdx] === value;
                        const optAvailable = isOptionValueAvailable(
                          optIdx,
                          value
                        );
                        return (
                          <label key={value} className="relative cursor-pointer">
                            <input
                              type="radio"
                              name={`option-${option.name}`}
                              value={value}
                              checked={checked}
                              onChange={() => handleOptionChange(optIdx, value)}
                              className="sr-only"
                            />
                            <span
                              className={`glass-pill px-4 py-2 text-[0.86rem] font-medium ${
                                checked ? "is-active" : ""
                              } ${!optAvailable ? "opacity-55 line-through" : ""}`}
                            >
                              {value}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>
                ))}
              </div>
            )}

            <div className="flex gap-3 flex-wrap items-center">
              <div className="inline-flex items-center border border-white/24 rounded-full bg-white/[0.08] backdrop-blur-xl overflow-hidden">
                <label htmlFor="product-qty" className="visually-hidden">
                  {messages.product.quantity}
                </label>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-[42px] h-12 border-0 bg-transparent cursor-pointer"
                  aria-label={messages.cart.decreaseQuantity}
                >
                  -
                </button>
                <input
                  id="product-qty"
                  type="number"
                  min={1}
                  max={100}
                  value={quantity}
                  onChange={(e) =>
                    setQuantity(
                      Math.min(
                        100,
                        Math.max(1, parseInt(e.target.value, 10) || 1)
                      )
                    )
                  }
                  className="w-11 text-center border-0 bg-transparent outline-none"
                />
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(100, q + 1))}
                  className="w-[42px] h-12 border-0 bg-transparent cursor-pointer"
                  aria-label={messages.cart.increaseQuantity}
                >
                  +
                </button>
              </div>

              <button
                type="submit"
                disabled={!isAvailable || adding || buyingNow || isSyncing}
                className="btn btn--primary flex-[1_1_160px]"
              >
                {!isAvailable
                  ? messages.product.soldOut
                  : adding
                    ? messages.product.adding
                    : messages.product.addToCart}
              </button>

              <button
                type="button"
                disabled={!isAvailable || adding || buyingNow || isSyncing}
                onClick={() => void handleBuyNow()}
                className="btn btn--secondary flex-[1_1_140px]"
              >
                {buyingNow ? "Redirecting..." : "Buy now"}
              </button>
            </div>

            {actionError && (
              <p
                role="alert"
                className="text-[0.86rem] text-[#ffb8b8] bg-white/[0.08] border border-white/18 rounded-[14px] px-4 py-2.5"
              >
                {actionError}
              </p>
            )}
          </form>

          {sanitizedHtml ? (
            <div
              className="shopify-prose pt-2 border-t border-[var(--color-border)]"
              dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
            />
          ) : (
            product.description && (
              <div className="shopify-prose pt-2 border-t border-[var(--color-border)]">
                <p>{product.description}</p>
              </div>
            )
          )}

          <div className="border-t border-[var(--color-border)]">
            <details
              className="product-accordion border-b border-[var(--color-border)] py-4"
              open
            >
              <summary>{messages.product.shippingTitle}</summary>
              <p className="mt-[0.65rem] text-[0.92rem] text-[var(--color-ink-muted)]">
                {messages.product.shippingBody}
              </p>
            </details>
            <details className="product-accordion border-b border-[var(--color-border)] py-4">
              <summary>{messages.product.careTitle}</summary>
              <p className="mt-[0.65rem] text-[0.92rem] text-[var(--color-ink-muted)]">
                {messages.product.careBody}
              </p>
            </details>
          </div>
        </div>
      </div>
    </section>
  );
}

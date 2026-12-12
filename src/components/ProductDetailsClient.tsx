"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { useStore } from "@/context/StoreContext";
import { cloudinaryUrl } from "@/lib/cloudinary";
import { messages } from "@/lib/theme-config";
import type { Product } from "@/lib/types";

interface ProductDetailsClientProps {
  product: Product;
}

export function ProductDetailsClient({ product }: ProductDetailsClientProps) {
  const { addToCart, formatMoney } = useStore();

  const initialVariant =
    product.variants.find((v) => v.available) ?? product.variants[0];
  const [selectedOptions, setSelectedOptions] = useState<string[]>(
    initialVariant?.options ?? []
  );
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  const currentVariant = useMemo(() => {
    const exact = product.variants.find((v) =>
      v.options.every((opt, i) => opt === selectedOptions[i])
    );
    return exact ?? initialVariant;
  }, [product.variants, selectedOptions, initialVariant]);

  const onSale = Boolean(
    currentVariant?.compareAtPrice &&
      currentVariant.compareAtPrice > currentVariant.price
  );

  const handleOptionChange = (optionIdx: number, value: string) => {
    setSelectedOptions((prev) => {
      const next = [...prev];
      next[optionIdx] = value;
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentVariant || !currentVariant.available) return;
    setAdding(true);
    try {
      await addToCart({
        variantId: currentVariant.id,
        quantity,
        product: {
          id: product.id,
          handle: product.handle,
          title: product.title,
          variantTitle:
            currentVariant.title === "Default Title" ? "" : currentVariant.title,
          price: currentVariant.price,
          image: product.featuredMedia?.url
            ? cloudinaryUrl(product.featuredMedia.url, { width: 320 })
            : null,
        },
      });
    } finally {
      setAdding(false);
    }
  };

  return (
    <section className="section-pad">
      <div className="fenzo-container grid grid-cols-[1.08fr_0.92fr] max-md:grid-cols-1 items-start gap-[clamp(2rem,5vw,4.5rem)]">
        {/* Stacked Gallery */}
        <div className="grid gap-5" data-reveal="up">
          {product.media.length > 0 ? (
            product.media.map((media, idx) => (
              <div
                key={`${media.url}-${idx}`}
                className="rounded-[var(--radius-card)] overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface-alt)]"
              >
                <Image
                  src={cloudinaryUrl(media.url, { width: 1000 })}
                  alt={media.altText || product.title}
                  width={1000}
                  height={1250}
                  priority={idx === 0}
                  className="w-full h-auto"
                />
              </div>
            ))
          ) : (
            <div className="aspect-[4/5] rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-alt)]" />
          )}
        </div>

        {/* Sticky Buy Box */}
        <div className="sticky max-md:static top-24 grid gap-[1.35rem]" data-reveal="right">
          {product.vendor && <span className="eyebrow">{product.vendor}</span>}

          <h1 className="!text-[clamp(2rem,3.6vw,3rem)]">{product.title}</h1>

          <div className="flex items-baseline gap-3 text-[1.25rem]">
            <span
              className={
                onSale ? "text-[var(--color-accent)] font-semibold" : "font-medium"
              }
            >
              {formatMoney(currentVariant?.price ?? product.price)}
            </span>
            {onSale && currentVariant?.compareAtPrice && (
              <s className="text-[var(--color-ink-muted)] text-[1rem]">
                {formatMoney(currentVariant.compareAtPrice)}
              </s>
            )}
          </div>

          <form onSubmit={handleSubmit} className="grid gap-5">
            {!product.hasOnlyDefaultVariant && (
              <div className="grid gap-4">
                {product.options.map((option, optIdx) => (
                  <fieldset key={option.name} className="border-0 m-0 p-0 grid gap-[0.6rem]">
                    <legend className="text-[0.82rem] font-semibold tracking-[0.08em] uppercase text-[var(--color-ink-muted)]">
                      {option.name}
                    </legend>
                    <div className="flex flex-wrap gap-[0.55rem]">
                      {option.values.map((value) => {
                        const checked = selectedOptions[optIdx] === value;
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
                              className={`inline-flex px-[1.05rem] py-[0.55rem] rounded-full border text-[0.88rem] transition-all duration-200 ${
                                checked
                                  ? "bg-[var(--color-primary)] border-[var(--color-primary)] text-white"
                                  : "bg-[var(--color-surface)] border-[var(--color-border)] text-[var(--color-ink)] hover:border-[var(--color-primary)]"
                              }`}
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

            <div className="flex gap-3 flex-wrap">
              <div className="inline-flex items-center border border-[var(--color-border)] rounded-[var(--radius-btn)] bg-[var(--color-surface)] overflow-hidden">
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
                  value={quantity}
                  onChange={(e) =>
                    setQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))
                  }
                  className="w-11 text-center border-0 bg-transparent outline-none"
                />
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="w-[42px] h-12 border-0 bg-transparent cursor-pointer"
                  aria-label={messages.cart.increaseQuantity}
                >
                  +
                </button>
              </div>

              <button
                type="submit"
                disabled={!currentVariant?.available || adding}
                className="btn btn--primary flex-[1_1_220px]"
              >
                {!currentVariant?.available
                  ? messages.product.soldOut
                  : adding
                  ? messages.product.adding
                  : messages.product.addToCart}
              </button>
            </div>
          </form>

          {product.description && (
            <div className="text-[var(--color-ink-muted)] grid gap-3">
              <p>{product.description}</p>
            </div>
          )}

          <div className="border-t border-[var(--color-border)]">
            <details className="product-accordion border-b border-[var(--color-border)] py-4" open>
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

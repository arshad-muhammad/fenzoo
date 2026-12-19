"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useStore } from "@/context/StoreContext";
import { cloudinaryUrl } from "@/lib/cloudinary";
import { summarizeDescription } from "@/lib/format-description";
import { messages } from "@/lib/theme-config";
import type { CatalogStatus, Product } from "@/lib/types";

interface NewCollectionSectionProps {
  products: Product[];
  status?: CatalogStatus;
  errorMessage?: string;
}

function ProductShowcaseRow({
  product,
  isReversed,
}: {
  product: Product;
  isReversed: boolean;
}) {
  const { addToCart, formatMoney } = useStore();
  const initialVariant =
    product.variants.find((v) => v.available) ?? product.variants[0];
  const [selectedOptions, setSelectedOptions] = useState<string[]>(
    initialVariant?.options ?? []
  );
  const [activeMediaIdx, setActiveMediaIdx] = useState(0);
  const [adding, setAdding] = useState(false);
  const [rowError, setRowError] = useState<string | null>(null);

  const activeVariant =
    product.variants.find((v) =>
      v.options.every((opt, i) => opt === selectedOptions[i])
    ) ?? initialVariant;

  const isAvailable = Boolean(product.available && activeVariant?.available);
  const priceCurrency = activeVariant?.currencyCode ?? product.currencyCode;
  const onSale = Boolean(
    activeVariant?.compareAtPrice &&
      activeVariant.compareAtPrice > activeVariant.price
  );

  const gallery = product.media.slice(0, 5);
  const activeImage =
    gallery[activeMediaIdx] ??
    activeVariant?.image ??
    product.featuredMedia ??
    null;

  const summary = summarizeDescription(product.description, 165);

  const handleOptionSelect = (optIdx: number, val: string) => {
    const nextOpts = [...selectedOptions];
    nextOpts[optIdx] = val;
    setSelectedOptions(nextOpts);

    const matched = product.variants.find((v) =>
      v.options.every((opt, i) => opt === nextOpts[i])
    );
    if (matched?.image) {
      const idxInGallery = gallery.findIndex(
        (m) => m.url === matched.image?.url
      );
      if (idxInGallery >= 0) setActiveMediaIdx(idxInGallery);
    }
  };

  const handleAdd = async () => {
    if (!activeVariant || !isAvailable) return;
    setAdding(true);
    setRowError(null);
    try {
      const res = await addToCart({
        variantId: activeVariant.id,
        quantity: 1,
        product: {
          id: product.id,
          handle: product.handle,
          title: product.title,
          variantTitle:
            activeVariant.title === "Default Title" ? "" : activeVariant.title,
          price: activeVariant.price,
          currencyCode: priceCurrency,
          image: activeImage?.url
            ? cloudinaryUrl(activeImage.url, { width: 320 })
            : null,
        },
      });
      if (!res.ok && res.error) setRowError(res.error);
    } finally {
      setAdding(false);
    }
  };

  return (
    <article
      className="grid grid-cols-[1.02fr_0.98fr] max-lg:grid-cols-1 gap-[clamp(2rem,4.5vw,4.5rem)] items-center"
      data-reveal="up"
    >
      {/* Interactive Shopify Image Showcase */}
      <div
        data-parallax={isReversed ? "0.1" : "0.08"}
        className={`grid gap-3.5 ${isReversed ? "lg:order-2" : ""}`}
      >
        <Link
          href={`/products/${product.handle}`}
          className="group relative block aspect-square rounded-[24px] overflow-hidden border border-white/18 bg-[#2e0a29] shadow-[0_24px_56px_rgba(22,4,20,0.34)]"
          aria-label={product.title}
        >
          {activeImage?.url ? (
            <Image
              src={cloudinaryUrl(activeImage.url, { width: 1000 })}
              alt={activeImage.altText || product.title}
              fill
              sizes="(max-width: 1024px) 100vw, 48vw"
              className="object-cover transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-[1.03]"
            />
          ) : (
            <div className="w-full h-full bg-white/[0.06]" />
          )}
        </Link>

        {gallery.length > 1 && (
          <div className="flex flex-wrap gap-2.5">
            {gallery.map((media, idx) => {
              const selected = idx === activeMediaIdx;
              return (
                <button
                  key={`${media.url}-${idx}`}
                  type="button"
                  onClick={() => setActiveMediaIdx(idx)}
                  aria-label={`View image ${idx + 1} of ${product.title}`}
                  aria-pressed={selected}
                  className={`relative w-14 h-14 rounded-[12px] overflow-hidden border transition-all cursor-pointer p-0 bg-[#2e0a29] ${
                    selected
                      ? "border-white ring-2 ring-white/45 scale-[1.03]"
                      : "border-white/20 opacity-70 hover:opacity-100"
                  }`}
                >
                  <Image
                    src={cloudinaryUrl(media.url, { width: 180 })}
                    alt={media.altText || product.title}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Balanced Editorial Product Details */}
      <div
        className={`grid gap-5 max-w-[480px] max-lg:max-w-none ${
          isReversed ? "lg:order-1" : ""
        }`}
      >
        <div className="grid gap-2.5">
          {product.vendor && (
            <span className="text-[0.8rem] font-medium text-[var(--color-accent)]">
              {product.vendor}
            </span>
          )}

          <h3 className="!text-[clamp(1.55rem,2.4vw,2.1rem)] !leading-[1.15] tracking-[-0.025em] text-white">
            <Link
              href={`/products/${product.handle}`}
              className="hover:text-white/85 transition-colors"
            >
              {product.title}
            </Link>
          </h3>

          {summary && (
            <p className="text-[0.95rem] leading-[1.6] text-white/78">
              {summary}
            </p>
          )}
        </div>

        {!product.hasOnlyDefaultVariant && product.options.length > 0 && (
          <div className="grid gap-3 py-3.5 border-y border-white/12">
            {product.options.slice(0, 2).map((opt, optIdx) => {
              const shownValues = opt.values.slice(0, 5);
              const extraCount = opt.values.length - shownValues.length;
              return (
                <div key={opt.name} className="grid gap-1.5">
                  <span className="text-[0.76rem] font-medium text-white/60">
                    {opt.name}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    {shownValues.map((val) => {
                      const active = selectedOptions[optIdx] === val;
                      return (
                        <button
                          key={val}
                          type="button"
                          onClick={() => handleOptionSelect(optIdx, val)}
                          className={`glass-pill px-3.5 py-1.5 text-[0.78rem] font-medium ${
                            active ? "is-active" : ""
                          }`}
                        >
                          {val}
                        </button>
                      );
                    })}
                    {extraCount > 0 && (
                      <Link
                        href={`/products/${product.handle}`}
                        className="text-[0.78rem] text-white/68 hover:text-white underline underline-offset-4 ml-1"
                      >
                        +{extraCount} more
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <div className="flex items-baseline gap-2.5">
            <span className="font-[family-name:var(--font-display)] text-[1.45rem] font-semibold tracking-[-0.02em] text-white">
              {formatMoney(
                activeVariant?.price ?? product.price,
                priceCurrency
              )}
            </span>
            {onSale && activeVariant?.compareAtPrice && (
              <s className="text-[0.9rem] text-white/50">
                {formatMoney(activeVariant.compareAtPrice, priceCurrency)}
              </s>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={adding || !activeVariant || !isAvailable}
              onClick={() => void handleAdd()}
              className="btn btn--primary"
            >
              {!isAvailable
                ? messages.product.soldOut
                : adding
                  ? "Adding..."
                  : "Add to bag"}
            </button>

            <Link
              href={`/products/${product.handle}`}
              className="btn btn--secondary"
            >
              View details
            </Link>
          </div>
        </div>

        {rowError && (
          <p role="alert" className="text-[0.84rem] text-[#ffd1d1]">
            {rowError}
          </p>
        )}
      </div>
    </article>
  );
}

export function NewCollectionSection({
  products,
  status = "ok",
  errorMessage,
}: NewCollectionSectionProps) {
  const visibleProducts = products.slice(0, 4);
  const bandCopy = messages.collectionBand;

  return (
    <section
      id="collection"
      className="py-[clamp(4.5rem,8vw,7rem)]"
      style={{
        background:
          "linear-gradient(180deg, #3b0d34 0%, #4a1141 50%, #360c31 100%)",
      }}
    >
      <div className="fenzo-container grid gap-[clamp(3.5rem,6vw,5.5rem)]">
        {/* Clean Section Header */}
        <div
          className="flex flex-wrap items-end justify-between gap-6 pb-8 border-b border-white/12"
          data-reveal="up"
        >
          <div className="grid gap-2">
            <h2>{bandCopy.heading}</h2>
            <p className="text-white/72 text-[0.98rem]">
              {bandCopy.metaLines[0]}
            </p>
          </div>

          <Link href="/collections/all" className="btn btn--secondary">
            {bandCopy.filterLabel}
          </Link>
        </div>

        {visibleProducts.length > 0 ? (
          <div className="grid gap-[clamp(4rem,7vw,6rem)]">
            {visibleProducts.map((product, idx) => (
              <ProductShowcaseRow
                key={product.id}
                product={product}
                isReversed={idx % 2 === 1}
              />
            ))}
          </div>
        ) : (
          <div className="glass-surface rounded-[24px] p-8 sm:p-10 grid gap-3 text-center max-w-[560px] mx-auto">
            <h3 className="text-white">
              {status === "ok"
                ? "No products published yet"
                : "Shopify store connection required"}
            </h3>
            <p className="text-[0.94rem] text-white/75">
              {status === "ok"
                ? "Publish products to your Online Store / Headless sales channel in Shopify Admin to display them here."
                : errorMessage ||
                  "Configure SHOPIFY_STORE_DOMAIN and your Storefront API tokens in environment variables."}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useStore } from "@/context/StoreContext";
import { cloudinaryUrl } from "@/lib/cloudinary";
import { messages } from "@/lib/theme-config";
import type { Product } from "@/lib/types";

interface ProductCardProps {
  product: Product;
  delay?: number;
  showVendor?: boolean;
}

export function ProductCard({
  product,
  delay = 0,
  showVendor = false,
}: ProductCardProps) {
  const { addToCart, formatMoney } = useStore();
  const [adding, setAdding] = useState(false);

  const primaryImage = product.featuredMedia;
  const secondaryImage = product.media[1] ?? null;
  const defaultVariant = product.variants.find((v) => v.available) ?? product.variants[0];
  const onSale = Boolean(
    product.compareAtPrice && product.compareAtPrice > product.price
  );

  const handleQuickAdd = async () => {
    if (!defaultVariant || !product.available) return;
    setAdding(true);
    try {
      await addToCart({
        variantId: defaultVariant.id,
        quantity: 1,
        product: {
          id: product.id,
          handle: product.handle,
          title: product.title,
          variantTitle:
            defaultVariant.title === "Default Title" ? "" : defaultVariant.title,
          price: defaultVariant.price,
          image: primaryImage?.url ? cloudinaryUrl(primaryImage.url, { width: 320 }) : null,
        },
      });
    } finally {
      setAdding(false);
    }
  };

  return (
    <article
      className="product-card flex flex-col gap-2.5"
      data-reveal="clip"
      style={{ "--reveal-delay": `${delay}ms` } as React.CSSProperties}
    >
      <div className="product-card__media">
        <Link
          href={`/products/${product.handle}`}
          className="block w-full h-full"
          aria-label={product.title}
        >
          {primaryImage ? (
            <>
              <Image
                src={cloudinaryUrl(primaryImage.url, { width: 800 })}
                alt={primaryImage.altText || product.title}
                width={800}
                height={1000}
                className="product-card__img product-card__img--primary"
              />
              {secondaryImage && (
                <Image
                  src={cloudinaryUrl(secondaryImage.url, { width: 800 })}
                  alt={secondaryImage.altText || product.title}
                  width={800}
                  height={1000}
                  className="product-card__img product-card__img--secondary"
                />
              )}
            </>
          ) : (
            <div className="w-full h-full bg-[var(--color-card-ice)]" />
          )}
        </Link>

        {(!product.available || onSale) && (
          <div className="absolute top-2.5 left-2.5 pointer-events-none">
            {!product.available ? (
              <span className="inline-flex items-center px-2.5 py-1 rounded-[4px] font-[family-name:var(--font-mono)] text-[0.6rem] font-semibold tracking-[0.1em] uppercase bg-[#16202a]/85 text-white">
                {messages.product.soldOut}
              </span>
            ) : (
              <span className="inline-flex items-center px-2.5 py-1 rounded-[4px] font-[family-name:var(--font-mono)] text-[0.6rem] font-semibold tracking-[0.1em] uppercase bg-[#16202a]/85 text-white">
                {messages.product.sale}
              </span>
            )}
          </div>
        )}

        {product.available && defaultVariant && (
          <button
            type="button"
            disabled={adding}
            onClick={() => void handleQuickAdd()}
            className="product-card__quick-add"
            aria-label={`${messages.product.quickAdd}: ${product.title}`}
          >
            <span>{adding ? messages.product.adding : messages.product.quickAdd}</span>
            <span aria-hidden="true">+</span>
          </button>
        )}
      </div>

      <div className="grid gap-1">
        {showVendor && product.vendor && (
          <span className="mono-meta !text-[0.6rem] text-white/60">
            {product.vendor}
          </span>
        )}
        <div className="flex justify-between items-baseline gap-3">
          <h3 className="!font-[family-name:var(--font-mono)] !text-[0.76rem] !font-medium leading-[1.3] tracking-[0.04em] uppercase text-white">
            <Link
              href={`/products/${product.handle}`}
              className="hover:text-[var(--color-accent)] transition-colors"
            >
              {product.title}
            </Link>
          </h3>
          <div className="flex items-baseline gap-2 font-[family-name:var(--font-mono)] text-[0.78rem] whitespace-nowrap">
            <span className="font-semibold text-white">
              {formatMoney(product.price)}
            </span>
            {onSale && product.compareAtPrice && (
              <s className="text-white/55 text-[0.68rem]">
                {formatMoney(product.compareAtPrice)}
              </s>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

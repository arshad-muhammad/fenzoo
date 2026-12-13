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
  const defaultVariant =
    product.variants.find((v) => v.available) ?? product.variants[0];
  const isAvailable = Boolean(product.available && defaultVariant?.available);
  const onSale = Boolean(
    product.compareAtPrice && product.compareAtPrice > product.price
  );

  const handleQuickAdd = async () => {
    if (!defaultVariant || !isAvailable) return;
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
          currencyCode: defaultVariant.currencyCode ?? product.currencyCode,
          image: primaryImage?.url
            ? cloudinaryUrl(primaryImage.url, { width: 320 })
            : null,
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

        {(!isAvailable || onSale) && (
          <div className="absolute top-2.5 left-2.5 pointer-events-none">
            {!isAvailable ? (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-[0.72rem] font-medium bg-[#2b050a]/80 backdrop-blur-md border border-white/20 text-white">
                {messages.product.soldOut}
              </span>
            ) : (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-[0.72rem] font-medium bg-[#2b050a]/80 backdrop-blur-md border border-white/20 text-white">
                {messages.product.sale}
              </span>
            )}
          </div>
        )}

        {isAvailable && defaultVariant && (
          <button
            type="button"
            disabled={adding}
            onClick={() => void handleQuickAdd()}
            className="product-card__quick-add"
            aria-label={`${messages.product.quickAdd}: ${product.title}`}
          >
            <span>
              {adding ? messages.product.adding : messages.product.quickAdd}
            </span>
            <span aria-hidden="true">+</span>
          </button>
        )}
      </div>

      <div className="grid gap-1 pt-1">
        {showVendor && product.vendor && (
          <span className="text-[0.76rem] text-white/60">{product.vendor}</span>
        )}
        <div className="flex justify-between items-baseline gap-3">
          <h3 className="!font-[family-name:var(--font-display)] !text-[0.96rem] !font-medium leading-[1.35] text-white">
            <Link
              href={`/products/${product.handle}`}
              className="hover:text-[var(--color-accent)] transition-colors"
            >
              {product.title}
            </Link>
          </h3>
          <div className="flex items-baseline gap-2 text-[0.94rem] whitespace-nowrap">
            <span className="font-semibold text-white">
              {formatMoney(product.price, product.currencyCode)}
            </span>
            {onSale && product.compareAtPrice && (
              <s className="text-white/50 text-[0.8rem]">
                {formatMoney(product.compareAtPrice, product.currencyCode)}
              </s>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

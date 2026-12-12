"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useStore } from "@/context/StoreContext";
import { cloudinaryUrl } from "@/lib/cloudinary";
import { messages } from "@/lib/theme-config";
import type { Product } from "@/lib/types";

interface NewCollectionSectionProps {
  products: Product[];
}

interface ProductBreakdownMeta {
  shortTitle: string;
  tagline: string;
  heroImage: string;
  studioImage: string;
  detailImage: string;
  detailLabel: string;
  steps: Array<{ num: string; title: string; body: string }>;
}

const BREAKDOWN_META: Record<string, ProductBreakdownMeta> = {
  "vinnys-fridge-magnet-vinyl-speaker": {
    shortTitle: "VINYL SPEAKER™",
    tagline: "FRIDGE MAGNET TURNTABLE · 9 NFC MUSIC DISCS",
    heroImage: "/images/hero-vinyl-speaker-v2.jpg",
    studioImage: "/images/card-vinyl-speaker-v2.jpg",
    detailImage: "/images/card-nfc-discs-v2.jpg",
    detailLabel: "9 SWAPPABLE NFC DISCS",
    steps: [
      {
        num: "01",
        title: "MAGNETIC FRIDGE OR DESK MOUNT",
        body: "Built-in magnetic backing snaps securely onto your refrigerator, locker, or stands upright beside your keyboard.",
      },
      {
        num: "02",
        title: "DROP AN NFC DISC TO PLAY",
        body: "Place any of the 9 color-coded miniature vinyl discs onto the spindle—passive NFC triggers instant playback without phone pairing.",
      },
      {
        num: "03",
        title: "ROTATING PLATTER & 64MB MEMORY",
        body: "The mini record spins with a warm ambient border glow while playing your loaded tracks via USB-C rechargeable battery.",
      },
    ],
  },
  "calandis-christmas-tree-projection-lamp": {
    shortTitle: "TREE LAMP™",
    tagline: "FLEXIBLE USB EVERGREEN · WARM LED PROJECTION",
    heroImage: "/images/spotlight-tree-lamp.jpg",
    studioImage: "/images/card-tree-lamp.jpg",
    detailImage: "/images/card-proj-slides.jpg",
    detailLabel: "OPTICAL HOLIDAY SLIDES",
    steps: [
      {
        num: "01",
        title: "BENDABLE COILED TREE STEM",
        body: "Sculptural coiled evergreen body with glossy red berry accents bends smoothly to aim light at ceilings, walls, or shelves.",
      },
      {
        num: "02",
        title: "SWAPPABLE OPTICAL PROJECTION DISCS",
        body: "Insert any included projection disc into the lens housing to cast sharp snowflakes, starry skies, and festive winter silhouettes.",
      },
      {
        num: "03",
        title: "PLUG-AND-GLOW USB POWER",
        body: "Connects straight into any laptop, power bank, or USB wall adapter for cozy, low-heat warm LED illumination anywhere.",
      },
    ],
  },
};

export function NewCollectionSection({ products }: NewCollectionSectionProps) {
  const { addToCart, formatMoney } = useStore();
  const [addingId, setAddingId] = useState<string | null>(null);

  const visibleProducts = products.slice(0, 2);
  const bandCopy = messages.collectionBand ?? {
    heading: "THE COLLECTION",
    metaLines: [
      "[ 02 SIGNATURE OBJECTS ]",
      "[ SERIES_01 ]",
      "[ AUDIO & PROJECTION ]",
    ],
    tagLines: [
      "01 / MAGNETIC NFC VINYL SPEAKER",
      "02 / CHRISTMAS TREE PROJECTION LAMP",
    ],
    filterLabel: "EXPLORE ALL",
    spotlightName: "TREE LAMP™",
    spotlightCta: "ADD TO BAG",
  };

  const handleAdd = async (product: Product, variantId: string) => {
    const variant =
      product.variants.find((v) => v.id === variantId) ??
      product.variants.find((v) => v.available) ??
      product.variants[0];
    if (!variant || !product.available) return;

    setAddingId(product.id);
    try {
      await addToCart({
        variantId: variant.id,
        quantity: 1,
        product: {
          id: product.id,
          handle: product.handle,
          title: product.title,
          variantTitle: variant.title === "Default Title" ? "" : variant.title,
          price: variant.price,
          image: product.featuredMedia?.url
            ? cloudinaryUrl(product.featuredMedia.url, { width: 320 })
            : null,
        },
      });
    } finally {
      setAddingId(null);
    }
  };

  return (
    <section
      id="product-breakdown"
      className="py-[clamp(3.5rem,6.5vw,5.5rem)]"
      style={{
        background:
          "linear-gradient(180deg, #4b5e71 0%, #526679 55%, #4b5e71 100%)",
      }}
    >
      <div className="fenzo-container grid gap-12">
        {/* Top Collection Header matching reference */}
        <div
          className="grid grid-cols-[1.2fr_0.9fr_1fr_auto] max-lg:grid-cols-2 max-sm:grid-cols-1 items-center gap-6 pb-4 border-b border-white/14"
          data-reveal="up"
        >
          <h2 className="!text-[clamp(1.95rem,3.6vw,3.1rem)] !leading-[0.96] tracking-[-0.025em] text-white">
            {bandCopy.heading}
          </h2>

          <div className="grid gap-0.5 max-lg:hidden">
            {bandCopy.metaLines.map((line) => (
              <span
                key={line}
                className="mono-meta !text-[0.62rem] text-white/75"
              >
                {line}
              </span>
            ))}
          </div>

          <div className="grid gap-0.5 max-lg:hidden">
            {bandCopy.tagLines.map((line) => (
              <span
                key={line}
                className="mono-meta !text-[0.62rem] text-white/85"
              >
                {line}
              </span>
            ))}
          </div>

          <div className="flex items-center justify-end max-sm:justify-start">
            <Link
              href="/collections/all"
              className="px-5 py-2 rounded-full bg-white text-[var(--color-ink-dark)] font-[family-name:var(--font-mono)] text-[0.68rem] font-semibold tracking-[0.12em] uppercase shadow-[0_8px_20px_rgba(12,20,28,0.2)] transition-transform hover:-translate-y-[1px]"
            >
              {bandCopy.filterLabel}
            </Link>
          </div>
        </div>

        {/* Detailed Breakdown for Each of the 2 Products */}
        <div className="grid gap-[clamp(2.5rem,5vw,4rem)]">
          {visibleProducts.map((product, idx) => {
            const meta = BREAKDOWN_META[product.handle];
            const activeVariant =
              product.variants.find((v) => v.available) ??
              product.variants[0];
            const isReversed = idx % 2 === 1;
            const onSale = Boolean(
              activeVariant?.compareAtPrice &&
              activeVariant.compareAtPrice > activeVariant.price,
            );

            return (
              <article
                key={product.id}
                className="grid grid-cols-[1.02fr_0.98fr] max-lg:grid-cols-1 gap-[clamp(1.5rem,3.5vw,3rem)] items-center p-[clamp(1.25rem,3vw,2.25rem)] rounded-[6px] border border-white/16 bg-[#3f5264]/55 shadow-[0_24px_56px_rgba(12,20,28,0.28)]"
                data-reveal="up"
              >
                {/* Visual Gallery Side (Spotlight + Ice-Blue Studio Card) */}
                <div
                  className={`grid grid-cols-[1.15fr_0.85fr] max-sm:grid-cols-1 gap-3.5 ${
                    isReversed ? "lg:order-2" : ""
                  }`}
                >
                  {/* Main Moody Editorial Visual */}
                  <Link
                    href={`/products/${product.handle}`}
                    className="group relative aspect-[4/4.8] rounded-[4px] overflow-hidden border border-white/22 bg-[#2b3b4a]"
                    aria-label={product.title}
                  >
                    <Image
                      src={cloudinaryUrl(
                        meta?.heroImage ??
                          product.featuredMedia?.url ??
                          "/images/card-vinyl-speaker-v2.jpg",
                        { width: 960 },
                      )}
                      alt={product.title}
                      fill
                      sizes="(max-width: 1024px) 100vw, 32vw"
                      className="object-cover transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-105"
                    />
                    <div
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background:
                          "linear-gradient(180deg, transparent 50%, rgba(20,30,40,0.75) 100%)",
                      }}
                    />
                    <div className="absolute left-3 right-3 bottom-3 flex items-end justify-between gap-2">
                      <div>
                        <span className="font-[family-name:var(--font-display)] text-[1.5rem] leading-none tracking-[-0.02em] text-white">
                          {meta?.shortTitle ?? product.title}
                        </span>
                      </div>
                      <span className="w-8 h-8 rounded-full bg-white text-[var(--color-ink-dark)] grid place-items-center text-[0.8rem]">
                        &#8599;
                      </span>
                    </div>
                  </Link>

                  {/* Ice-Blue Studio Card + Detail Sub-Card */}
                  <div className="grid grid-rows-2 max-sm:grid-rows-1 max-sm:grid-cols-2 gap-3.5">
                    <Link
                      href={`/products/${product.handle}`}
                      className="group relative rounded-[4px] overflow-hidden border border-white/28 bg-[var(--color-card-ice)]"
                      aria-label={`${product.title} studio view`}
                    >
                      <Image
                        src={cloudinaryUrl(
                          meta?.studioImage ??
                            product.featuredMedia?.url ??
                            "/images/card-vinyl-speaker-v2.jpg",
                          { width: 640 },
                        )}
                        alt={`${product.title} studio angle`}
                        fill
                        sizes="(max-width: 1024px) 50vw, 20vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </Link>

                    <div className="relative rounded-[4px] overflow-hidden border border-white/28 bg-[var(--color-card-ice)]">
                      <Image
                        src={cloudinaryUrl(
                          meta?.detailImage ??
                            product.media[1]?.url ??
                            "/images/card-nfc-discs-v2.jpg",
                          { width: 640 },
                        )}
                        alt={meta?.detailLabel ?? product.title}
                        fill
                        sizes="(max-width: 1024px) 50vw, 20vw"
                        className="object-cover"
                      />
                      <span className="absolute inset-x-0 bottom-0 px-2.5 py-1.5 bg-[#16222e]/78 font-[family-name:var(--font-mono)] text-[0.56rem] tracking-[0.1em] uppercase text-white">
                        {meta?.detailLabel ?? "INCLUDED ACCESSORIES"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Product Explanation, How-It-Works Steps & Direct Buy */}
                <div className={`grid gap-5 ${isReversed ? "lg:order-1" : ""}`}>
                  <div className="grid gap-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="mono-meta !text-[0.64rem] text-[var(--color-accent)]">
                        {meta?.tagline ?? product.vendor}
                      </span>
                    </div>

                    <h3 className="!font-[family-name:var(--font-display)] !text-[clamp(1.6rem,2.6vw,2.25rem)] !font-normal !leading-[0.98] tracking-[-0.02em] text-white pt-1">
                      <Link
                        href={`/products/${product.handle}`}
                        className="hover:text-[#E2EDF7] transition-colors"
                      >
                        {product.title}
                      </Link>
                    </h3>

                    <p className="text-[0.92rem] leading-[1.55] text-white/82">
                      {product.description}
                    </p>
                  </div>

                  {/* 3-Step "How It Works" Breakdown */}
                  {meta && (
                    <div className="grid gap-2.5 border-y border-white/14 py-4">
                      {meta.steps.map((step) => (
                        <div
                          key={step.num}
                          className="grid grid-cols-[28px_1fr] gap-3 items-start"
                        >
                          <span className="font-[family-name:var(--font-mono)] text-[0.66rem] font-semibold text-[#16202a] bg-[#e2edf7] rounded-[3px] h-6 grid place-items-center mt-0.5">
                            {step.num}
                          </span>
                          <div className="grid gap-0.5">
                            <span className="font-[family-name:var(--font-mono)] text-[0.68rem] font-semibold tracking-[0.08em] uppercase text-white">
                              {step.title}
                            </span>
                            <p className="text-[0.84rem] leading-[1.45] text-white/76">
                              {step.body}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Price + Add to Bag */}
                  <div className="grid gap-3 pt-1">
                    <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                      <div className="flex items-baseline gap-2.5">
                        <span className="text-[1.4rem] font-semibold text-white">
                          {activeVariant
                            ? formatMoney(activeVariant.price)
                            : formatMoney(product.price)}
                        </span>
                        {onSale && activeVariant?.compareAtPrice && (
                          <s className="font-[family-name:var(--font-mono)] text-[0.82rem] text-white/55">
                            {formatMoney(activeVariant.compareAtPrice)}
                          </s>
                        )}
                      </div>

                      <div className="flex items-center gap-2.5">
                        <Link
                          href={`/products/${product.handle}`}
                          className="btn btn--secondary !px-4 !py-2.5 !text-[0.68rem]"
                        >
                          VIEW DETAILS
                        </Link>
                        <button
                          type="button"
                          disabled={addingId === product.id || !activeVariant}
                          onClick={() =>
                            activeVariant &&
                            void handleAdd(product, activeVariant.id)
                          }
                          className="btn btn--primary !px-5 !py-2.5 !text-[0.68rem]"
                        >
                          {addingId === product.id ? "ADDING..." : "ADD TO BAG"}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

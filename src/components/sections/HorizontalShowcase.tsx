"use client";

import Image from "next/image";
import Link from "next/link";
import { useStore } from "@/context/StoreContext";
import { messages } from "@/lib/theme-config";
import type { Product } from "@/lib/types";

interface HorizontalShowcaseProps {
  products: Product[];
}

export function HorizontalShowcase({ products }: HorizontalShowcaseProps) {
  const { formatMoney } = useStore();
  const railProducts = products.slice(0, 6);

  return (
    <section className="scroll-rail section-burgundy" data-scroll-scrub>
      <div className="sticky max-md:static top-0 z-[2] h-screen max-md:h-auto flex flex-col justify-center gap-[clamp(1.75rem,3.5vw,2.75rem)] overflow-hidden pt-[4.5rem] max-md:pt-0">
        <div className="fenzo-container flex flex-wrap justify-between items-end gap-6">
          <div className="grid gap-[0.55rem]">
            <span className="eyebrow">{messages.showcase.eyebrow}</span>
            <h2>{messages.showcase.heading}</h2>
          </div>
          <p className="max-w-[36ch] text-[rgba(252,251,249,0.78)] text-[0.96rem]">
            {messages.showcase.subheading}
          </p>
        </div>

        <div className="w-full px-[clamp(1.25rem,4vw,3.25rem)] max-md:overflow-x-auto max-md:snap-x max-md:snap-mandatory max-md:pb-2">
          <div className="scroll-rail__track">
            {railProducts.map((product) => (
              <Link
                key={product.id}
                href={`/products/${product.handle}`}
                className="group w-[clamp(250px,24vw,340px)] grid gap-[0.85rem] shrink-0 text-[#fcfbf9] max-md:snap-start"
              >
                <div className="aspect-[4/5] rounded-[var(--radius-card)] overflow-hidden border border-white/20 bg-white/8 shadow-[0_24px_50px_rgba(22,4,20,0.28)]">
                  {product.featuredMedia ? (
                    <Image
                      src={product.featuredMedia.url}
                      alt={product.featuredMedia.altText || product.title}
                      width={700}
                      height={875}
                      className="w-full h-full object-cover transition-transform duration-800 ease-[var(--ease-expo)] group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full bg-white/10" />
                  )}
                </div>
                <div className="flex justify-between items-baseline gap-3 text-[0.92rem] text-[rgba(252,251,249,0.88)]">
                  <span>{product.title}</span>
                  <strong className="text-white">{formatMoney(product.price)}</strong>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

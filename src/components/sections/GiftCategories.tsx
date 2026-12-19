import Image from "next/image";
import Link from "next/link";
import { messages } from "@/lib/theme-config";
import type { Collection } from "@/lib/types";

interface GiftCategoriesProps {
  collections: Collection[];
}

const chapterMeta = [
  {
    handle: "collector-gift-sets",
    kicker: "Save up to 52%",
    title: "Vinyl & Cozy Bundles",
    fallbackImage: "/images/duo-bundle-primary.svg",
  },
  {
    handle: "table-and-candlelight",
    kicker: "Warm LED Glow",
    title: "Festive Projection Lighting",
    fallbackImage: "/images/tree-lamp-primary.svg",
  },
  {
    handle: "small-luxuries",
    kicker: "Under ₹999",
    title: "Disc & Slide Add-Ons",
    fallbackImage: "/images/vinyl-speaker-alt.svg",
  },
];

export function GiftCategories({ collections }: GiftCategoriesProps) {
  return (
    <section
      className="section-burgundy"
      style={{
        background:
          "radial-gradient(circle at 22% 55%, rgba(157, 37, 125, 0.34), transparent 52%), var(--color-primary)",
      }}
    >
      <div className="fenzo-container">
        <div className="section-head" data-reveal="up">
          <div className="section-head__copy">
            <span className="eyebrow">{messages.giftCategories.eyebrow}</span>
            <h2>{messages.giftCategories.heading}</h2>
          </div>
        </div>

        <div className="grid grid-cols-[1.15fr_0.85fr] grid-rows-[repeat(2,minmax(260px,320px))] max-md:grid-cols-1 max-md:grid-rows-none gap-[clamp(1rem,2vw,1.5rem)]">
          {chapterMeta.map((chapter, idx) => {
            const matched = collections.find((c) => c.handle === chapter.handle);
            const imgSrc = matched?.featuredImage?.url || chapter.fallbackImage;
            const isFirst = idx === 0;

            return (
              <Link
                key={chapter.handle}
                href={`/collections/${chapter.handle}`}
                className={`bento-card relative rounded-[var(--radius-card)] overflow-hidden border border-white/22 bg-white/8 shadow-[0_24px_54px_rgba(22,4,20,0.28)] block max-md:aspect-[4/3] ${
                  isFirst ? "row-span-2 max-md:row-auto" : ""
                }`}
                data-reveal="clip"
                style={{ "--reveal-delay": `${idx * 90}ms` } as React.CSSProperties}
              >
                <div className="absolute -inset-[8%]" data-parallax="0.1">
                  <Image
                    src={imgSrc}
                    alt={chapter.title}
                    width={900}
                    height={1100}
                    className="bento-card__img"
                  />
                </div>

                <div className="bento-card__glass">
                  <div>
                    <span className="block text-[0.68rem] font-semibold tracking-[0.12em] uppercase text-[var(--color-primary)]">
                      {chapter.kicker}
                    </span>
                    <h3 className="!text-[1.5rem] !text-[var(--color-ink)]">
                      {matched?.title || chapter.title}
                    </h3>
                  </div>
                  <span
                    className="w-9 h-9 rounded-full bg-[var(--color-primary)] text-white grid place-items-center shrink-0 transition-transform duration-400 ease-[var(--ease-expo)]"
                    aria-hidden="true"
                  >
                    &#8594;
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

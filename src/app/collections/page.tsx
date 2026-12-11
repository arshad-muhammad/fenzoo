import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getCollections } from "@/lib/commerce";

export const metadata: Metadata = {
  title: "Holiday Collections",
};

export default async function CollectionsPage() {
  const collections = await getCollections();

  return (
    <section className="section-pad">
      <div className="fenzo-container">
        <div className="section-head" data-reveal="up">
          <div className="section-head__copy">
            <h1>Holiday collections</h1>
          </div>
        </div>

        {collections.length > 0 ? (
          <div className="grid grid-cols-3 max-md:grid-cols-1 gap-[clamp(1.25rem,2.5vw,2rem)]">
            {collections.map((collection, idx) => (
              <Link
                key={collection.id}
                href={`/collections/${collection.handle}`}
                className="group grid gap-[0.85rem]"
                data-reveal="up"
                style={{ "--reveal-delay": `${(idx % 3) * 90}ms` } as React.CSSProperties}
              >
                <div className="aspect-[4/5] rounded-[var(--radius-card)] overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface-alt)]">
                  {collection.featuredImage ? (
                    <Image
                      src={collection.featuredImage.url}
                      alt={collection.featuredImage.altText || collection.title}
                      width={800}
                      height={1000}
                      className="w-full h-full object-cover transition-transform duration-800 ease-[var(--ease-expo)] group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full bg-[var(--color-surface-alt)]" />
                  )}
                </div>
                <h2 className="!text-[1.4rem]">{collection.title}</h2>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-[var(--color-ink-muted)]">No collections available yet.</p>
        )}
      </div>
    </section>
  );
}

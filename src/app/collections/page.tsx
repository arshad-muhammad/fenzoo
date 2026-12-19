import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { getCollectionsSnapshot } from "@/lib/commerce";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Collections",
  description:
    "Browse all FENZOO product collections, including magnetic NFC vinyl speakers and projection lamps.",
  path: "/collections",
});

export default async function CollectionsPage() {
  const { status, collections, error } = await getCollectionsSnapshot();

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Collections", path: "/collections" },
  ]);

  return (
    <section className="section-pad">
      <JsonLd data={breadcrumbSchema} />
      <div className="fenzo-container">
        <div className="section-head" data-reveal="up">
          <div className="section-head__copy">
            <h1>Collections</h1>
          </div>
          <Link href="/collections/all" className="btn btn--secondary">
            View all products
          </Link>
        </div>

        {status !== "ok" && (
          <div
            role="alert"
            className="mb-8 p-5 rounded-[var(--radius-card)] glass-surface text-[0.94rem] text-[#ffd1d1]"
          >
            {error ||
              "Shopify collections could not be loaded. Check your Shopify configuration."}
          </div>
        )}

        {collections.length > 0 ? (
          <div className="grid grid-cols-3 max-md:grid-cols-1 gap-[clamp(1.25rem,2.5vw,2rem)]">
            {collections.map((collection, idx) => (
              <Link
                key={collection.id}
                href={`/collections/${collection.handle}`}
                className="group grid gap-[0.85rem]"
                data-reveal="up"
                style={
                  {
                    "--reveal-delay": `${(idx % 3) * 90}ms`,
                  } as React.CSSProperties
                }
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
          status === "ok" && (
            <p className="text-[var(--color-ink-muted)]">
              No collections are published in your Shopify store yet.
            </p>
          )
        )}
      </div>
    </section>
  );
}

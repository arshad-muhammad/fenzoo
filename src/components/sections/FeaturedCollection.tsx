import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { messages } from "@/lib/theme-config";
import type { Product } from "@/lib/types";

interface FeaturedCollectionProps {
  products: Product[];
  eyebrow?: string;
  heading?: string;
  subheading?: string;
  collectionUrl?: string;
  productsToShow?: number;
  showVendor?: boolean;
}

export function FeaturedCollection({
  products,
  eyebrow = messages.featuredCollection.eyebrow,
  heading = messages.featuredCollection.heading,
  subheading = messages.featuredCollection.subheading,
  collectionUrl = "/collections/all",
  productsToShow = 8,
  showVendor = false,
}: FeaturedCollectionProps) {
  const visible = products.slice(0, productsToShow);

  return (
    <section className="section-pad">
      <div className="fenzo-container">
        <div className="section-head" data-reveal="up">
          <div className="section-head__copy">
            {eyebrow && <span className="eyebrow">{eyebrow}</span>}
            <h2>{heading}</h2>
            {subheading && <p className="section-head__sub">{subheading}</p>}
          </div>

          <Link href={collectionUrl} className="btn btn--ghost">
            {messages.featuredCollection.viewAll}
          </Link>
        </div>

        <div className="grid grid-cols-4 max-lg:grid-cols-2 gap-[clamp(1.1rem,2.2vw,1.75rem)]">
          {visible.map((product, idx) => (
            <ProductCard
              key={product.id}
              product={product}
              delay={(idx % 4) * 75}
              showVendor={showVendor}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

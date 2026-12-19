import type { Metadata } from "next";
import { businessInfo, themeSettings } from "./theme-config";
import type { Article, Collection, Product, StaticPage } from "./types";

export function getSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.SITE_URL ||
    "https://fenzoo.store";
  return raw.trim().replace(/\/+$/, "");
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

interface BuildMetadataInput {
  title: string;
  description: string;
  path?: string;
  image?: string | null;
  type?: "website" | "article";
  noIndex?: boolean;
}

export function buildPageMetadata({
  title,
  description,
  path = "/",
  image,
  type = "website",
  noIndex = false,
}: BuildMetadataInput): Metadata {
  const siteUrl = getSiteUrl();
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const canonicalUrl = `${siteUrl}${normalizedPath === "/" ? "" : normalizedPath}`;
  const imageUrl = image
    ? image.startsWith("http")
      ? image
      : `${siteUrl}${image}`
    : `${siteUrl}/images/hero-vinyl-speaker-v2.jpg`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    robots: noIndex
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: themeSettings.brandName,
      type,
      locale: "en_US",
      images: [
        {
          url: imageUrl,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}

export function buildOrganizationSchema() {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: themeSettings.brandName,
    url: siteUrl,
    logo: `${siteUrl}/icon.png`,
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: businessInfo.supportEmail,
        availableLanguage: ["English"],
      },
    ],
  };
}

export function buildWebsiteSchema() {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: themeSettings.brandName,
    url: siteUrl,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteUrl}/search?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildBreadcrumbSchema(
  items: Array<{ name: string; path: string }>
) {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${siteUrl}${item.path}`,
    })),
  };
}

export function buildProductSchema(product: Product) {
  const siteUrl = getSiteUrl();
  const productUrl = `${siteUrl}/products/${product.handle}`;
  const images = product.media.map((m) =>
    m.url.startsWith("http") ? m.url : `${siteUrl}${m.url}`
  );
  const activeVariant =
    product.variants.find((v) => v.available) ?? product.variants[0];
  const priceDecimal = ((activeVariant?.price ?? product.price) / 100).toFixed(
    2
  );
  const currency =
    activeVariant?.currencyCode ?? product.currencyCode ?? "INR";

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    image: images.length > 0 ? images : [`${siteUrl}/images/hero-vinyl-speaker-v2.jpg`],
    sku: activeVariant?.id || product.id,
    brand: {
      "@type": "Brand",
      name: product.vendor || themeSettings.brandName,
    },
    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: currency,
      price: priceDecimal,
      availability: product.available
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: {
        "@type": "Organization",
        name: themeSettings.brandName,
      },
    },
  };
}

export function buildCollectionSchema(
  collection: Collection,
  products: Product[]
) {
  const siteUrl = getSiteUrl();
  const collectionUrl = `${siteUrl}/collections/${collection.handle}`;
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: collection.title,
    description: collection.description,
    url: collectionUrl,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: products.length,
      itemListElement: products.slice(0, 24).map((p, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        url: `${siteUrl}/products/${p.handle}`,
        name: p.title,
      })),
    },
  };
}

export function buildArticleSchema(article: Article) {
  const siteUrl = getSiteUrl();
  const url = `${siteUrl}/blogs/journal/${article.slug}`;
  const img = article.image?.url
    ? article.image.url.startsWith("http")
      ? article.image.url
      : `${siteUrl}${article.image.url}`
    : `${siteUrl}/images/hero-vinyl-speaker-v2.jpg`;

  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt,
    datePublished: article.publishedAt,
    mainEntityOfPage: url,
    image: [img],
    author: {
      "@type": "Organization",
      name: themeSettings.brandName,
    },
    publisher: {
      "@type": "Organization",
      name: themeSettings.brandName,
      logo: {
        "@type": "ImageObject",
        url: `${siteUrl}/icon.png`,
      },
    },
  };
}

export function buildWebPageSchema(page: StaticPage) {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: page.title,
    description: page.paragraphs[0] || page.title,
    url: `${siteUrl}/pages/${page.slug}`,
    isPartOf: {
      "@type": "WebSite",
      name: themeSettings.brandName,
      url: siteUrl,
    },
  };
}

import type { MetadataRoute } from "next";
import {
  getArticles,
  getCollections,
  getProducts,
} from "@/lib/commerce";
import { mockPages } from "@/lib/mock-data";
import { getSiteUrl } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const now = new Date();

  const [products, collections] = await Promise.all([
    getProducts(100),
    getCollections(),
  ]);
  const articles = getArticles();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${siteUrl}/collections`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/collections/all`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/blogs/journal`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },
  ];

  const productRoutes: MetadataRoute.Sitemap = products.map((product) => ({
    url: `${siteUrl}/products/${product.handle}`,
    lastModified: product.createdAt ? new Date(product.createdAt) : now,
    changeFrequency: "daily",
    priority: 0.9,
  }));

  const collectionRoutes: MetadataRoute.Sitemap = collections
    .filter((c) => c.handle !== "all")
    .map((collection) => ({
      url: `${siteUrl}/collections/${collection.handle}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    }));

  const articleRoutes: MetadataRoute.Sitemap = articles.map((article) => ({
    url: `${siteUrl}/blogs/journal/${article.slug}`,
    lastModified: new Date(article.publishedAt),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  const pageRoutes: MetadataRoute.Sitemap = Object.keys(mockPages).map(
    (slug) => ({
      url: `${siteUrl}/pages/${slug}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    })
  );

  return [
    ...staticRoutes,
    ...productRoutes,
    ...collectionRoutes,
    ...articleRoutes,
    ...pageRoutes,
  ];
}

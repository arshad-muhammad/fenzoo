import { ChristmasHero } from "@/components/sections/ChristmasHero";
import { CrimsonBanner } from "@/components/sections/CrimsonBanner";
import { FeaturedCollection } from "@/components/sections/FeaturedCollection";
import { GiftCategories } from "@/components/sections/GiftCategories";
import { HorizontalShowcase } from "@/components/sections/HorizontalShowcase";
import { getCollections, getProducts } from "@/lib/commerce";

export default async function HomePage() {
  const [products, collections] = await Promise.all([
    getProducts(),
    getCollections(),
  ]);

  return (
    <>
      <ChristmasHero />
      <HorizontalShowcase products={products} />
      <FeaturedCollection products={products} productsToShow={8} />
      <GiftCategories collections={collections} />
      <CrimsonBanner />
    </>
  );
}

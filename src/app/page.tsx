import { ArcticManifesto } from "@/components/sections/ArcticManifesto";
import { ChristmasHero } from "@/components/sections/ChristmasHero";
import { NewCollectionSection } from "@/components/sections/NewCollectionSection";
import { getProducts } from "@/lib/commerce";

export default async function HomePage() {
  const products = await getProducts();

  const leadProduct = products[0] ?? null;
  const secondaryProduct = products[1] ?? null;

  return (
    <>
      <ChristmasHero
        leadProduct={leadProduct}
        secondaryProduct={secondaryProduct}
      />
      <NewCollectionSection products={products} />
      <ArcticManifesto />
    </>
  );
}

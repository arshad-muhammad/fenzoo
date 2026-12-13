import { Suspense } from "react";
import { ArcticManifesto } from "@/components/sections/ArcticManifesto";
import { ChristmasHero } from "@/components/sections/ChristmasHero";
import { NewCollectionSection } from "@/components/sections/NewCollectionSection";
import { getProductsSnapshot } from "@/lib/commerce";

async function HomeContent() {
  const snapshot = await getProductsSnapshot({ first: 24 });
  const products = snapshot.products;
  const leadProduct = products[0] ?? null;
  const secondaryProduct = products[1] ?? null;

  return (
    <>
      <ChristmasHero
        leadProduct={leadProduct}
        secondaryProduct={secondaryProduct}
        catalogStatus={snapshot.status}
      />
      <NewCollectionSection
        products={products}
        status={snapshot.status}
        errorMessage={snapshot.error}
      />
      <ArcticManifesto />
    </>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-dvh flex items-center justify-center">
          <div className="w-8 h-8 rounded-full border-2 border-white/30 border-t-white animate-spin" />
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}

import { Suspense } from "react";
import { FaqSection, ProblemsSection, ReviewsSection } from "@/components/home-sections";
import { HomeHero } from "@/components/home-hero";
import { ProductCatalog } from "@/components/product-catalog";
import { getCategories, getProducts } from "@/lib/catalog";

function CatalogFallback() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="h-10 w-64 animate-pulse rounded-lg bg-cream-dark" />
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="h-80 animate-pulse rounded-2xl bg-cream-dark"
          />
        ))}
      </div>
    </section>
  );
}

async function CatalogSection() {
  const [categories, products] = await Promise.all([
    getCategories(),
    getProducts(),
  ]);
  return <ProductCatalog categories={categories} products={products} />;
}

export default function Home() {
  return (
    <>
      <HomeHero />
      <ProblemsSection />
      <Suspense fallback={<CatalogFallback />}>
        <CatalogSection />
      </Suspense>
      <ReviewsSection />
      <FaqSection />
    </>
  );
}

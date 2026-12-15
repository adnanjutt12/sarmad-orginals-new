import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductDetail } from "@/components/product-detail";
import { getProductBySlug, getRelatedSizes } from "@/lib/catalog";
import { BRAND } from "@/lib/constants";

async function ProductBody({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  const variants = await getRelatedSizes(product);
  return <ProductDetail product={product} variants={variants} />;
}

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await props.params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product" };
  return {
    title: product.name,
    description: product.description,
  };
}

export default function ProductPage(props: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-16 text-forest/60">
          Loading {BRAND.shortName} product…
        </div>
      }
    >
      <ProductBody params={props.params} />
    </Suspense>
  );
}

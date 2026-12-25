import React from "react";
import { api } from "@/lib/api";
import { BuyProductType, BrandType } from "@/types";
import BuyBrandCatalogClient from "@/components/buy-phones/BuyBrandCatalogClient";

export const dynamic = "force-dynamic";

export default async function BrandCatalogPage({
  params,
}: {
  params: Promise<{ brandSlug: string }>;
}) {
  const { brandSlug } = await params;
  const currentSlug = decodeURIComponent(brandSlug || "").toLowerCase();

  let initialProducts: BuyProductType[] = [];
  let initialBrands: BrandType[] = [];
  let initialBrandInfo: BrandType | null = null;

  try {
    const [brandList, catalog] = await Promise.all([
      api.getBuyBrands().catch(() => []),
      api.getBuyProducts().catch(() => []),
    ]);
    if (Array.isArray(brandList)) initialBrands = brandList;
    if (Array.isArray(catalog)) initialProducts = catalog;

    const matched = initialBrands.find(
      (b) =>
        b.slug?.toLowerCase() === currentSlug ||
        b.name.toLowerCase() === currentSlug ||
        b.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") === currentSlug ||
        String(b.id || b._id) === currentSlug
    );

    if (matched) {
      initialBrandInfo = matched;
    } else if (currentSlug) {
      const formattedName = currentSlug
        .split("-")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");
      initialBrandInfo = {
        id: currentSlug,
        name: formattedName,
        slug: currentSlug,
        logo: `/products/${currentSlug}-logo.svg`,
      };
    }
  } catch {
    initialProducts = [];
    initialBrands = [];
  }

  return (
    <BuyBrandCatalogClient
      initialProducts={initialProducts}
      initialBrands={initialBrands}
      initialBrandInfo={initialBrandInfo}
    />
  );
}

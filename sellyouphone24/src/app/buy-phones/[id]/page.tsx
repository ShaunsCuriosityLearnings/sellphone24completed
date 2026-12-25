import React from "react";
import { api } from "@/lib/api";
import { BuyProductType } from "@/types";
import BuyProductDetailClient from "@/components/buy-phones/BuyProductDetailClient";

export const dynamic = "force-dynamic";

export default async function BuyProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let initialProduct: BuyProductType | null = null;
  let initialCatalog: BuyProductType[] = [];

  try {
    const [foundProduct, catalog] = await Promise.all([
      api.getBuyProductById(id).catch(() => null),
      api.getBuyProducts().catch(() => []),
    ]);
    initialProduct = foundProduct;
    if (Array.isArray(catalog)) {
      initialCatalog = catalog;
    }
  } catch {
    initialProduct = null;
    initialCatalog = [];
  }

  return (
    <BuyProductDetailClient
      initialProduct={initialProduct}
      initialCatalog={initialCatalog}
    />
  );
}

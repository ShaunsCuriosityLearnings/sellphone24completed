import type { Metadata } from "next";
import { redirect } from "next/navigation";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; brand: string }>;
}): Promise<Metadata> {
  const { category, brand } = await params;
  const catLabel = category.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  const brandLabel = brand.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  const title = `Sell ${brandLabel} ${catLabel} in Dubai`;
  const description = `Get an instant cash valuation for your ${brandLabel} ${catLabel.toLowerCase()} in Dubai & UAE with SellPhoneCash.`;
  return {
    title,
    description,
    alternates: {
      canonical: `https://www.sellphonecash.com/services/${category}?brand=${brand}`,
    },
    openGraph: {
      title: `${title} | SellPhoneCash`,
      description,
      url: `https://www.sellphonecash.com/services/${category}/${brand}`,
      siteName: "SellPhoneCash",
      type: "website",
    },
  };
}

const BrandPage = async ({
  params,
}: {
  params: Promise<{ category: string; brand: string }>;
}) => {
  const { category: categorySlug, brand: brandSlug } = await params;
  
  // Redirect to the new Product Listing Page with the brand filter
  redirect(`/services/${categorySlug}?brand=${brandSlug}`);
};

export default BrandPage;

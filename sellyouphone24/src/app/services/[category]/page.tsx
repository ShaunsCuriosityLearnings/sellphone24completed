import { api } from "@/lib/api";
import { products as mockProducts } from "@/data/mockData";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Zap } from "lucide-react";
import ProductCatalog from "@/components/ProductCatalog";

const resolveCanonicalCategory = (categories: any[], requestedSlug: string) => {
  const reqLower = requestedSlug.toLowerCase().trim();

  // 1. Check exact match in DB
  let matched = categories.find((c) => c.slug?.toLowerCase() === reqLower);
  if (matched) return matched;

  // 2. Check alias match in DB
  const aliasMap: Record<string, string[]> = {
    smartphones: ["mobile", "smartphones", "phones"],
    mobile: ["mobile", "smartphones", "phones"],
    laptops: ["laptops", "macbooks"],
    macbooks: ["laptops", "macbooks"],
    smartwatches: ["smartwatches", "watches"],
    watches: ["smartwatches", "watches"],
    tablets: ["tablets", "ipads"],
    ipads: ["tablets", "ipads"],
  };

  const possibleAliases = aliasMap[reqLower] || [reqLower];
  matched = categories.find((c) => possibleAliases.includes(c.slug?.toLowerCase()));
  if (matched) return matched;

  // 3. Fallback: Default to standard database category names
  if (reqLower === "smartphones" || reqLower === "phones") {
    return {
      id: "mobile",
      _id: "mobile",
      name: "Mobile",
      slug: "mobile",
      description: "Sell your used mobile phones for top value instantly in UAE.",
      image: "/products/apple logo.jpg"
    };
  }

  if (reqLower === "macbooks") {
    return {
      id: "laptops",
      _id: "laptops",
      name: "Laptops",
      slug: "laptops",
      description: "Sell your used MacBooks and laptops for top value instantly.",
      image: "/products/apple logo.jpg"
    };
  }

  const formattedName = requestedSlug
    .replace(/-/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

  return {
    id: requestedSlug,
    _id: requestedSlug,
    name: formattedName,
    slug: requestedSlug,
    description: `Sell your used ${formattedName} for instant cash in UAE.`,
    image: "/products/apple logo.jpg"
  };
};

export const generateMetadata = async ({ params }: { params: Promise<{ category: string }> }) => {
  const categorySlug = (await params).category;
  const categories = await api.getCategories();
  const category = resolveCanonicalCategory(categories, categorySlug);

  return {
    title: `Sell Used ${category.name} in Dubai & UAE`,
    description: `Sell your used ${category.name.toLowerCase()} in Dubai & UAE. Get instant valuations for Apple, Samsung, Google, and more with free 30-min doorstep pickup.`,
    alternates: {
      canonical: `/services/${categorySlug.toLowerCase()}`,
    },
    openGraph: {
      title: `Sell Used ${category.name} in Dubai & UAE | SellPhoneCash`,
      description: `Sell your used ${category.name.toLowerCase()} in Dubai & UAE with SellPhoneCash.`,
      url: `https://www.sellphonecash.com/services/${categorySlug.toLowerCase()}`,
      siteName: "SellPhoneCash",
      type: "website",
    },
  };
};

const CategoryPage = async ({ params }: { params: Promise<{ category: string }> }) => {
  const categorySlug = (await params).category;

  if (categorySlug.toLowerCase() === "any-device" || categorySlug.toLowerCase() === "sell-any-device") {
    redirect("/sell-any-device");
  }

  const categories = await api.getCategories();
  
  const category = resolveCanonicalCategory(categories, categorySlug);

  let categoryBrands = await api.getBrands({ category: category.slug });
  if (!categoryBrands || categoryBrands.length === 0) {
    categoryBrands = await api.getBrands();
  }

  let categoryProducts = await api.getProducts({ category: category.slug });
  if (!categoryProducts || categoryProducts.length === 0) {
    const aliasMap: Record<string, string> = {
      smartphones: "mobile",
      mobile: "smartphones",
      laptops: "macbooks",
      macbooks: "laptops",
      smartwatches: "watches",
      tablets: "ipads"
    };
    const fallbackSlug = aliasMap[categorySlug.toLowerCase()];
    if (fallbackSlug) {
      categoryProducts = await api.getProducts({ category: fallbackSlug });
    }
  }

  if (!categoryProducts || categoryProducts.length === 0) {
    categoryProducts = mockProducts.filter((p) => {
      const cat = (p.category || "").toLowerCase();
      const slug = (categorySlug || "").toLowerCase();
      return cat === slug || (slug === "smartphones" && cat === "mobile");
    });
    if (categoryProducts.length === 0) {
      categoryProducts = mockProducts;
    }
  }

  // Lightweight projection for catalog display to slash serialized RSC payload
  const catalogProducts: any = (categoryProducts || []).map((p) => ({
    id: p.id || (p as any)._id,
    name: p.name,
    brand: p.brand,
    category: p.category,
    basePrice: p.basePrice || 0,
    images: {
      frontView: p.images?.frontView || "/products/apple logo.jpg",
      backView: p.images?.backView || "",
      sideView: p.images?.sideView || "",
    },
    storages: p.storages || [],
    colors: p.colors || [],
    description: "",
    shortDescription: p.shortDescription || "",
    isPopular: p.isPopular,
    isLivePrice: p.isLivePrice,
    slug: p.slug,
  }));

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: "https://www.sellphonecash.com",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Services",
        item: "https://www.sellphonecash.com/services",
      },
      {
        "@type": "ListItem",
        position: 3,
        name: category.name,
        item: `https://www.sellphonecash.com/services/${categorySlug.toLowerCase()}`,
      },
    ],
  };

  const popularPool = catalogProducts.filter((p: any) => p.isPopular);
  const heroCards = (popularPool.length > 0 ? popularPool : catalogProducts).slice(0, 3);
  // Order for 3-card fan: [left, raised middle, right]
  const orderedHeroCards =
    heroCards.length === 3 ? [heroCards[1], heroCards[0], heroCards[2]] : heroCards;

  return (
    <div className="w-full bg-slate-50/70 pb-14 space-y-8 sm:space-y-10">
      {/* Schema Breadcrumb JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* Dark Green Gradient Hero */}
      <section
        className="relative w-full overflow-hidden text-white"
        style={{
          background:
            "linear-gradient(135deg, #03140f 0%, #052b20 40%, #075c43 75%, #16a077 100%)",
        }}
      >
        {/* Faint giant category watermark */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-x-0 bottom-0 flex justify-center overflow-hidden opacity-[0.06]"
        >
          <span className="text-[72px] sm:text-[130px] lg:text-[180px] font-black tracking-tight leading-none uppercase whitespace-nowrap">
            {category.name}
          </span>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-10 sm:pb-12">
          {/* Back to categories */}
          <div className="mb-4 sm:mb-6">
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/80 hover:text-white transition"
            >
              <ArrowLeft size={14} />
              <span>Back to categories</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Heading & Intro */}
            <div className="lg:col-span-6 text-center lg:text-left space-y-3 sm:space-y-4">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-[1.08]">
                Sell Your{" "}
                <span className="block text-emerald-300">{category.name}</span>
              </h1>
              <p className="hidden lg:block text-sm sm:text-base text-white/80 max-w-xl leading-relaxed">
                We buy high-value used {category.name.toLowerCase()} from leading global manufacturers. Select your device brand to get started.
              </p>

              {/* Mobile compact subtext */}
              <p className="lg:hidden text-xs text-white/85 font-medium">
                Free doorstep pickup · Paid on the spot
              </p>

              {/* Desktop 3 trust pills */}
              <div className="hidden lg:flex flex-wrap items-center gap-2.5 pt-2">
                {["Free doorstep pickup", "Paid on the spot", "No hidden fees"].map((pt) => (
                  <span
                    key={pt}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-white"
                  >
                    <span className="text-emerald-300">✓</span>
                    {pt}
                  </span>
                ))}
              </div>
            </div>

            {/* Right: 3 Tilted White Cards (middle raised) */}
            {orderedHeroCards.length > 0 && (
              <div className="lg:col-span-6 flex items-end justify-center gap-2 sm:gap-3 pt-4 lg:pt-2">
                {orderedHeroCards.map((card: any, idx: number) => {
                  const isMiddle = orderedHeroCards.length === 3 && idx === 1;
                  const tiltClass =
                    orderedHeroCards.length === 3
                      ? idx === 0
                        ? "-rotate-6 translate-y-1"
                        : idx === 1
                        ? "-translate-y-3 sm:-translate-y-4 z-10 shadow-2xl"
                        : "rotate-6 translate-y-1"
                      : "";
                  const cardId = card.id || card._id;
                  return (
                    <Link
                      key={cardId}
                      href={`/products/${cardId}`}
                      className={`bg-white text-slate-950 rounded-2xl p-2.5 sm:p-3.5 shadow-xl border border-white/40 flex flex-col items-center text-center transition-transform duration-200 hover:scale-[1.03] ${
                        isMiddle
                          ? "w-28 sm:w-40 lg:w-44"
                          : "w-24 sm:w-36 lg:w-40"
                      } ${tiltClass}`}
                    >
                      <div className="w-full h-24 sm:h-32 lg:h-36 flex items-center justify-center p-1">
                        {card.images?.frontView && (
                          <img
                            src={card.images.frontView}
                            alt={card.name}
                            className="max-h-full max-w-full object-contain"
                          />
                        )}
                      </div>
                      <div className="hidden lg:block w-full pt-2 border-t border-slate-100 mt-1 space-y-0.5">
                        <div className="text-[11px] font-semibold text-slate-800 truncate">
                          {card.name}
                        </div>
                        {typeof card.basePrice === "number" && card.basePrice > 0 && (
                          <div className="text-xs font-bold text-emerald-700">
                            up to AED {card.basePrice.toLocaleString()}
                          </div>
                        )}
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main Content Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Product Catalog with Sidebar Filters */}
        <ProductCatalog
          initialProducts={catalogProducts}
          brands={categoryBrands}
          categoryName={category.name}
        />

        {/* Valuation Tip ("How to get the highest price?" preserved) */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 md:p-8 flex items-start gap-4 shadow-2xs">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl shrink-0">
            <Zap size={20} />
          </div>
          <div className="space-y-1.5">
            <h3 className="font-bold text-slate-950 text-sm sm:text-base">
              How to get the highest price?
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Device values degrade rapidly in the technology cycle. Lock in your valuation today. Our quotes are guaranteed for 7 days, giving you ample time to backup your data and prepare your device for collection.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CategoryPage;

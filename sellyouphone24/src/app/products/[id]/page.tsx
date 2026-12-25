import { api } from "@/lib/api";
import Image from "next/image";
import { notFound } from "next/navigation";
import ProductInteraction from "@/components/ProductInteraction";
import ProductSpecificationTabs from "@/components/ProductSpecificationTabs";
import DeviceCategoryCards from "@/components/DeviceCategoryCards";
import ProductCard from "@/components/ProductCard";
import SeoFaqSection from "@/components/SeoFaqSection";
import { resolveModelPage } from "@/lib/seoData";
import { 
  Truck, 
  ShieldCheck, 
  RefreshCcw, 
  ArrowLeft, 
  ChevronRight, 
  Star, 
  CreditCard, 
  Headphones, 
  Sparkles,
  ArrowRight,
  CheckCircle2
} from "lucide-react";
import Link from "next/link";
import { ProductType } from "@/types";

// Dynamic SEO metadata generator
export const generateMetadata = async ({ params }: { params: Promise<{ id: string }> }) => {
  const productId = (await params).id;
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://www.sellphonecash.com";
  try {
    const product = await api.getProductById(productId);
    const title = `Sell Your ${product.brand} ${product.name} | Instant Cash Valuation UAE`;
    const description = `Get an instant valuation up to ${product.basePrice} AED for your used ${product.brand} ${product.name} on SellPhoneCash. Free doorstep pickup & cash on the spot in Dubai & Abu Dhabi.`;
    const pageUrl = `${baseUrl}/products/${productId}`;
    const imageUrl = product.images?.frontView 
      ? (product.images.frontView.startsWith("http") ? product.images.frontView : `${baseUrl}${product.images.frontView}`)
      : `${baseUrl}/products/iphone-pro-max.jpg`;

    return {
      title,
      description,
      keywords: [
        `Sell ${product.name}`,
        `Used ${product.name} resale price dubai`,
        `Sell ${product.brand} phone Dubai`,
        `Trade in ${product.name} UAE`,
        `SellPhoneCash ${product.name}`,
        `${product.name} valuation Dubai`,
        `Cash for ${product.name} UAE`
      ],
      alternates: {
        canonical: pageUrl,
      },
      openGraph: {
        title,
        description,
        url: pageUrl,
        siteName: "SellPhoneCash",
        type: "website",
        images: [
          {
            url: imageUrl,
            width: 800,
            height: 600,
            alt: `Sell Your ${product.brand} ${product.name}`,
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: [imageUrl],
      },
    };
  } catch (err) {
    return { title: "Product Not Found" };
  }
};

const ProductPage = async ({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    view?: string;
  }>;
}) => {
  const productId = (await params).id;
  
  let product: ProductType | null = null;
  let relatedProducts: ProductType[] = [];

  try {
    product = await api.getProductById(productId);
  } catch (err) {
    notFound();
  }

  if (!product) {
    notFound();
  }

  // Load related devices from same category
  try {
    const categoryProducts = await api.getProducts({ category: product.category });
    relatedProducts = categoryProducts
      .filter((p) => String(p.id || p._id) !== String(product?.id || product?._id))
      .slice(0, 4);
  } catch (err) {
    console.warn("Failed to fetch related products:", err);
  }

  const { view } = await searchParams;
  const selectedView = view === "sideView" || view === "backView" ? view : "frontView";

  const categoryDisplayNames: Record<string, string> = {
    mobile: "Mobile",
    smartphones: "Mobile",
    laptops: "Laptops",
    macbooks: "Laptops",
    smartwatches: "Smartwatches",
    watches: "Smartwatches",
    tablets: "Tablets",
    ipads: "Tablets",
  };

  const rawCategory = (product.category || "mobile").toLowerCase();
  const categoryName = categoryDisplayNames[rawCategory] || (rawCategory.charAt(0).toUpperCase() + rawCategory.slice(1));
  const brandSlug = (product.brand || "").toLowerCase().trim();

  // Dynamically resolve keyword-rich model FAQs based on product name
  const modelSeoInfo = resolveModelPage(product.name.toLowerCase().replace(/\s+/g, "-"));
  const faqs = modelSeoInfo.faqs || [];

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://www.sellphonecash.com";

  // Product Schema.org JSON-LD
  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": `${product.brand} ${product.name}`,
    "description": product.description || `Sell your ${product.brand} ${product.name} in Dubai for instant cash valuation.`,
    "brand": {
      "@type": "Brand",
      "name": product.brand,
    },
    "offers": {
      "@type": "AggregateOffer",
      "priceCurrency": "AED",
      "lowPrice": Math.round(product.basePrice * 0.45),
      "highPrice": product.basePrice,
      "offerCount": "4",
      "seller": {
        "@type": "Organization",
        "name": "SellPhoneCash",
        "url": baseUrl,
      },
    },
  };

  const thumbnails = [
    { key: "frontView", src: product.images.frontView, alt: `${product.name} Front View` },
    ...(product.images?.sideView
      ? [{ key: "sideView", src: product.images.sideView, alt: `${product.name} Side View` }]
      : []),
    ...(product.images?.backView
      ? [{ key: "backView", src: product.images.backView, alt: `${product.name} Back View` }]
      : []),
  ];

  return (
    <div className="bg-white text-[#0f172a]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-10 sm:space-y-12">
        {/* Product Schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
        />

        {/* 1. Breadcrumb separated by "/" */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 pb-2 border-b border-slate-100"
        >
          <Link href="/" className="hover:text-[#047857] transition">
            Home
          </Link>
          <span aria-hidden="true" className="text-slate-300">/</span>
          <Link href="/services" className="hover:text-[#047857] transition">
            Shop &amp; Services
          </Link>
          <span aria-hidden="true" className="text-slate-300">/</span>
          <Link
            href={`/services/${rawCategory}`}
            className="hover:text-[#047857] transition"
          >
            {categoryName}
          </Link>
          <span aria-hidden="true" className="text-slate-300">/</span>
          <Link
            href={`/services/${rawCategory}?brand=${brandSlug}`}
            className="hover:text-[#047857] transition capitalize"
          >
            {product.brand}
          </Link>
          <span aria-hidden="true" className="text-slate-300">/</span>
          <span className="font-semibold text-[#0f172a] truncate max-w-[220px] sm:max-w-none">
            {product.name}
          </span>
        </nav>

        {/* 2. Top Product Section: Desktop (left thumbnails + main soft-grey image, right details), Mobile (main image, thumbnails, details) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* LEFT: Gallery */}
          <div className="lg:col-span-6 flex flex-col lg:flex-row gap-3 sm:gap-4">
            {/* Desktop Vertical Thumbnails */}
            <div className="hidden lg:flex flex-col gap-3 w-20 shrink-0">
              {thumbnails.map((thumb) => {
                const active = selectedView === thumb.key;
                return (
                  <Link
                    key={thumb.key}
                    href={`/products/${product.id}?view=${thumb.key}`}
                    className={`relative w-20 h-20 rounded-xl overflow-hidden border bg-slate-50 p-2 flex items-center justify-center transition ${
                      active
                        ? "border-[#047857] ring-1 ring-[#047857]"
                        : "border-slate-200 hover:border-slate-400"
                    }`}
                  >
                    <Image
                      src={thumb.src}
                      alt={thumb.alt}
                      fill
                      sizes="80px"
                      className="object-contain p-1.5"
                    />
                  </Link>
                );
              })}
            </div>

            {/* Large Image Panel on Soft Grey Background */}
            <div className="relative flex-1 aspect-square sm:aspect-[4/4] rounded-2xl bg-slate-50 border border-slate-200/80 overflow-hidden flex items-center justify-center p-6 sm:p-10">
              <div className="absolute top-3.5 left-3.5 z-10 bg-white border border-slate-200 text-[#0f172a] font-semibold text-[11px] px-3 py-1 rounded-full flex items-center gap-1.5 shadow-2xs">
                <Sparkles size={12} className="text-[#047857]" />
                <span>Official Buyback</span>
              </div>

              <Image
                src={product.images[selectedView]}
                alt={product.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="object-contain p-6 sm:p-10"
              />
            </div>

            {/* Mobile Horizontal Thumbnails Below Main Image */}
            <div className="grid grid-cols-3 gap-2.5 lg:hidden">
              {thumbnails.map((thumb) => {
                const active = selectedView === thumb.key;
                return (
                  <Link
                    key={`m-${thumb.key}`}
                    href={`/products/${product.id}?view=${thumb.key}`}
                    className={`relative h-20 rounded-xl overflow-hidden border bg-slate-50 p-2 flex items-center justify-center transition ${
                      active
                        ? "border-[#047857] ring-1 ring-[#047857]"
                        : "border-slate-200"
                    }`}
                  >
                    <Image
                      src={thumb.src}
                      alt={thumb.alt}
                      fill
                      sizes="33vw"
                      className="object-contain p-1.5"
                    />
                  </Link>
                );
              })}
            </div>
          </div>

          {/* RIGHT: Brand, H1, Short Description, Rating, Price + Options + Buttons + WhatsApp */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            <div className="space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#047857]">
                {product.brand} Buyback Program · {categoryName}
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#0f172a] tracking-tight leading-tight">
                {product.name}
              </h1>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {product.shortDescription ||
                  `Upgrade or sell your pre-owned ${product.brand} ${product.name}. Instant guaranteed valuation with free 3-hour doorstep collection across Dubai & UAE.`}
              </p>

              {/* Existing Rating & Review Count preserved as-is */}
              <div className="flex items-center gap-2 pt-0.5">
                <div className="flex items-center text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={14} className="fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <span className="text-xs font-bold text-[#0f172a]">4.9</span>
                <span className="text-xs text-slate-500">(258+ Verified UAE Reviews)</span>
              </div>
            </div>

            <ProductInteraction product={product} />
          </div>
        </div>

        {/* 3. Service Points: One thin row with 3 items & dividers (stacked on mobile) */}
        <div className="border border-slate-200 rounded-2xl bg-white grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200">
          <div className="p-4 sm:p-5 flex items-start gap-3">
            <Truck size={18} className="text-[#047857] shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-bold text-[#0f172a]">Free 3-Hour Doorstep Pickup</div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Free courier collection provided across Dubai, Abu Dhabi &amp; UAE.
              </p>
            </div>
          </div>

          <div className="p-4 sm:p-5 flex items-start gap-3">
            <CreditCard size={18} className="text-[#047857] shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-bold text-[#0f172a]">Instant &amp; Secure Payments</div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Physical cash in hand or immediate direct bank transfer upon handover.
              </p>
            </div>
          </div>

          <div className="p-4 sm:p-5 flex items-start gap-3">
            <Headphones size={18} className="text-[#047857] shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-bold text-[#0f172a]">24/7 Dedicated Support</div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Direct WhatsApp support and diagnostic guidance always available.
              </p>
            </div>
          </div>
        </div>

        {/* 4. Underline Tabs & Specifications */}
        <ProductSpecificationTabs
          modelName={product.name}
          brand={product.brand}
          category={product.category}
          description={product.description}
          faqs={faqs}
        />

        {/* 5. Related Devices (Bordered cards, 2 per row mobile, same data/links/prices) */}
        {relatedProducts.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-[#047857]">More Devices</div>
                <h2 className="text-lg sm:text-xl font-bold text-[#0f172a]">
                  Related {product.brand} Devices We Buy
                </h2>
              </div>
              <Link
                href={`/services/${rawCategory}?brand=${brandSlug}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#047857] hover:underline shrink-0"
              >
                <span>View All</span>
                <ArrowRight size={13} />
              </Link>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {relatedProducts.map((relProd) => {
                const relId = relProd.id || relProd._id;
                return (
                  <article
                    key={relId}
                    className="rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col h-full hover:border-[#047857] transition"
                  >
                    <Link
                      href={`/products/${relId}`}
                      className="relative w-full h-36 sm:h-44 bg-white border-b border-slate-100 p-3 flex items-center justify-center"
                    >
                      <Image
                        src={relProd.images.frontView}
                        alt={relProd.name}
                        fill
                        sizes="(max-width: 768px) 50vw, 25vw"
                        className="object-contain p-3"
                      />
                    </Link>
                    <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between gap-3">
                      <div>
                        <div className="text-[11px] text-slate-500">{relProd.brand}</div>
                        <Link href={`/products/${relId}`} className="block">
                          <h3 className="text-xs sm:text-sm font-bold text-[#0f172a] line-clamp-2 mt-0.5 hover:text-[#047857] transition-colors">
                            {relProd.name}
                          </h3>
                        </Link>
                      </div>
                      <div className="flex items-end justify-between gap-2 pt-1">
                        <div>
                          <div className="text-[10px] text-slate-500">Get up to</div>
                          <div className="text-xs sm:text-sm font-bold text-[#047857] tabular-nums">
                            AED {relProd.basePrice.toLocaleString()}
                          </div>
                        </div>
                        <Link
                          href={`/products/${relId}`}
                          className="inline-flex items-center justify-center px-3.5 py-1.5 rounded-full bg-[#047857] hover:bg-[#065f46] text-white text-xs font-semibold transition shrink-0"
                        >
                          Sell
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* 6. Device Categories (3 per row desktop, 2 per row mobile) */}
        <DeviceCategoryCards currentCategory={product.category} variant="product" />

        {/* 7. FAQ: Centred simple accordion */}
        {faqs.length > 0 && (
          <SeoFaqSection
            faqs={faqs}
            title={`Frequently Asked Questions About Selling ${product.name}`}
            subtitle={`Verified guidelines on selling your ${product.brand} ${product.name} in Dubai & UAE.`}
            variant="product"
          />
        )}
      </div>
    </div>
  );
};

export default ProductPage;

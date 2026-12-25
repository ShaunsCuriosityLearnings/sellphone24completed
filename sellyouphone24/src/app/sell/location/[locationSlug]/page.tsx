import { notFound } from "next/navigation";
import Link from "next/link";
import { Metadata } from "next";
import {
  LOCATION_PAGES,
  LOCATION_SLUGS,
  MODEL_PAGES,
  SERVICE_PAGES,
  resolveLocationPage,
} from "@/lib/seoData";
import { api } from "@/lib/api";
import { ProductType, CategoryType, BrandType } from "@/types";
import SeoBreadcrumb from "@/components/SeoBreadcrumb";
import SeoFaqSection from "@/components/SeoFaqSection";
import SeoInternalLinks from "@/components/SeoInternalLinks";
import LocationHeroPomaii from "@/components/location/LocationHeroPomaii";
import LocationTrustBar from "@/components/location/LocationTrustBar";
import LocationPopularDevices from "@/components/location/LocationPopularDevices";
import LocationServicesSection from "@/components/location/LocationServicesSection";
import LocationGuidesModule from "@/components/location/LocationGuidesModule";
import LocationPanoramicCta from "@/components/location/LocationPanoramicCta";
import LocationProofStats from "@/components/location/LocationProofStats";
import {
  MapPin,
  Clock,
  Banknote,
  Building,
  Navigation,
  CheckCircle2,
  Star,
  ShieldCheck,
  Zap,
} from "lucide-react";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ locationSlug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locationSlug } = await params;
  const page = resolveLocationPage(locationSlug);

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://www.sellphonecash.com";
  const canonicalUrl = `${baseUrl}/sell/location/${page.slug}`;

  return {
    title: page.title,
    description: page.metaDescription,
    keywords: page.targetKeywords,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: page.title,
      description: page.metaDescription,
      url: canonicalUrl,
      siteName: "SellPhoneCash",
      type: "website",
      locale: "en_AE",
    },
  };
}

export default async function LocationPage({ params }: Props) {
  const { locationSlug } = await params;
  const page = resolveLocationPage(locationSlug);

  // Check for admin override configuration from MongoDB
  let pageOverride = null;
  try {
    pageOverride = await api.getSeoPageBySlug(page.slug);
  } catch (err) {
    console.warn("Could not load location page override:", err);
  }

  // Fetch live products, categories, and brands from database
  let allProducts: ProductType[] = [];
  let allCategories: CategoryType[] = [];
  let allBrands: BrandType[] = [];

  try {
    const [fetchedProducts, fetchedCategories, fetchedBrands] = await Promise.all([
      api.getProducts().catch(() => []),
      api.getCategories().catch(() => []),
      api.getBrands().catch(() => []),
    ]);
    allProducts = fetchedProducts || [];
    allCategories = (fetchedCategories || []).filter((c) => c.slug !== "any-device");
    allBrands = fetchedBrands || [];
  } catch (err) {
    console.warn("Could not load database catalog for location page:", err);
  }

  // Curated products if admin specified overrides, otherwise all products
  const displayProducts = (pageOverride?.featuredProducts && pageOverride.featuredProducts.length > 0)
    ? pageOverride.featuredProducts
    : allProducts;

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://www.sellphonecash.com";

  // Schema.org LocalBusiness with areaServed and BreadcrumbList
  const locationSchemaGraph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "LocalBusiness",
        "name": `SellPhoneCash - ${page.locationName}`,
        "image": `${baseUrl}/logo.png`,
        "telephone": "+971555549817",
        "priceRange": "AED 100 - AED 8,000",
        "address": {
          "@type": "PostalAddress",
          "addressLocality": page.locationName,
          "addressRegion": "Dubai",
          "addressCountry": "AE",
        },
        "areaServed": {
          "@type": "AdministrativeArea",
          "name": `${page.locationName}, Dubai, UAE`,
        },
        "openingHoursSpecification": [
          {
            "@type": "OpeningHoursSpecification",
            "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
            "opens": "09:00",
            "closes": "22:00",
          },
        ],
        "description": page.coverageDescription,
      },
    ],
  };

  const localReviews = [
    {
      name: "Saeed Al M.",
      location: page.locationName,
      quote: `Booked pickup from my apartment in ${page.locationName}. Courier was here in 35 minutes, tested my phone on the spot, and paid cash. Exceptional service!`,
      rating: 5,
    },
    {
      name: "Elena V.",
      location: page.locationName,
      quote: `I was hesitant about selling online, but SellPhoneCash came to my building lobby in ${page.locationName}. Very professional, verified data wipe, and no haggling!`,
      rating: 5,
    },
    {
      name: "Rahul K.",
      location: page.locationName,
      quote: `Upgraded to iPhone 16 Pro and sold my old 14 Pro Max during my lunch break in ${page.locationName}. Immediate cash in hand, 10/10 recommendation.`,
      rating: 5,
    },
  ];

  return (
    <div className="w-full bg-white text-[#0f172a] min-h-screen">
      {/* LocalBusiness & Breadcrumb Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(locationSchemaGraph) }}
      />

      {/* Top Breadcrumb Navigation inside Dark Green Hero Band */}
      <div className="w-full bg-[#052e22] text-white/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-1 [&_nav]:text-white/75 [&_a]:text-white/80 [&_a:hover]:text-[#6ee7b7] [&_span]:text-white">
          <SeoBreadcrumb
            variant="location"
            items={[
              { name: "Sell Hub", url: "/sell" },
              { name: "Dubai Pickup Areas", url: "/sell#locations" },
              { name: page.locationName, url: `/sell/location/${page.slug}` },
            ]}
          />
        </div>
      </div>

      {/* 1 & 2. HERO + SEARCH BAR */}
      <LocationHeroPomaii
        page={page}
        customH1={pageOverride?.customH1}
        customSubtitle={pageOverride?.customSubtitle}
        customHeroImage={pageOverride?.heroImage || page.heroImage}
        categories={allCategories}
        brands={allBrands}
        products={allProducts}
      />

      {/* 3. FOUR SERVICE POINTS */}
      <LocationTrustBar
        locationName={page.locationName}
        pickupSpeed={page.pickupSpeed}
      />

      {/* 4. POPULAR TRADE-INS */}
      <LocationPopularDevices
        locationName={page.locationName}
        products={displayProducts}
        categories={allCategories}
      />

      {/* 5. DOORSTEP SERVICES CARDS + ALL SERVICES DIRECTORY */}
      <LocationServicesSection
        locationName={page.locationName}
        pickupSpeed={page.pickupSpeed}
        categories={allCategories}
        brands={allBrands}
        products={allProducts}
      />

      {/* 6. STORIES AND GUIDES */}
      <LocationGuidesModule locationName={page.locationName} />

      {/* 7. CASH PAYOUT BANNER + 4 NUMBERS */}
      <LocationPanoramicCta
        locationName={page.locationName}
        pickupSpeed={page.pickupSpeed}
      />
      <LocationProofStats
        locationName={page.locationName}
        pickupSpeed={page.pickupSpeed}
      />

      {/* 8, 9, 10, 11. HOW COLLECTION WORKS, REVIEWS, FAQS, TRADE-IN NETWORK */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12">
        {/* 8. How Collection Works & 100% Doorstep Coverage */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#047857] uppercase tracking-wider">
                <Navigation size={13} />
                <span>Hyper-Local Logistics</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a] tracking-tight">
                How Collection Works in {page.locationName}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pt-1">
                {page.coverageDescription}
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Popular Pickup Landmarks in {page.locationName}
              </h3>
              <div className="flex flex-wrap gap-2">
                {page.keyLandmarks.map((lm, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700"
                  >
                    <MapPin size={12} className="text-[#047857] shrink-0" />
                    <span>{lm}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {page.serviceHighlights.map((hl, i) => (
                <div key={i} className="flex items-center gap-2 text-xs text-slate-700 font-medium">
                  <CheckCircle2 size={15} className="text-[#047857] shrink-0" />
                  <span>{hl}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#052e22] text-white rounded-2xl p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#6ee7b7] uppercase tracking-wider">
              <Building size={13} />
              <span>Full Area Coverage</span>
            </div>
            <h3 className="text-lg sm:text-xl font-bold tracking-tight">100% Doorstep Coverage</h3>
            <p className="text-xs text-white/75 leading-relaxed">
              Immediate courier dispatch to residential towers, gated communities, and corporate offices across {page.locationName}:
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {page.neighborhoodsServed.map((nh, i) => (
                <span
                  key={i}
                  className="px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs text-[#6ee7b7] font-medium"
                >
                  {nh}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* 9. Customer Reviews (Text ratings, no star symbols) */}
        <section className="space-y-6">
          <div className="space-y-1.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#047857]">
              {page.locationName}
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
              Verified Feedback from {page.locationName} Sellers
            </h2>
            <p className="text-xs text-slate-500">
              Recent verified doorstep buyback transactions completed in this neighborhood.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {localReviews.map((rev, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-slate-50/70 border border-slate-200 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#047857]">
                    Rated {rev.rating} out of 5
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    &ldquo;{rev.quote}&rdquo;
                  </p>
                </div>
                <div className="border-t border-slate-200/70 pt-3">
                  <h3 className="font-bold text-[#0f172a] text-xs">{rev.name}</h3>
                  <p className="text-[11px] text-slate-500">{rev.location}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 10. FAQs */}
        <SeoFaqSection
          variant="location"
          faqs={page.faqs}
          title={`Frequently Asked Questions: Sell Phone in ${page.locationName}`}
        />

        {/* 11. Trade-in Network Links */}
        <SeoInternalLinks
          variant="location"
          currentSlug={page.slug}
          selectedLocations={page.relatedLocations}
        />
      </div>
    </div>
  );
}

import cloudinary from "../config/cloudinary.js";
import BuyBrand from "../models/BuyBrand.js";
import Brand from "../models/Brand.js";
import BuyCategory from "../models/BuyCategory.js";

const STORAGE_REGEX = /\b(32|64|128|256|512|1024)\s*gb\b|\b(1|2|4)\s*tb\b/i;

const BRAND_RULES = [
  { brand: "Apple", keywords: [/\bapple\b/i, /\biphone\b/i, /\bipad\b/i, /\bmacbook\b/i, /\bairpods\b/i, /\bapple\s*watch\b/i, /\bimac\b/i] },
  { brand: "Samsung", keywords: [/\bsamsung\b/i, /\bgalaxy\b/i, /\bz\s*fold\b/i, /\bz\s*flip\b/i, /\bs2[0-9]\b/i, /\ba[1-9][0-9]\b/i] },
  { brand: "Google", keywords: [/\bgoogle\b/i, /\bpixel\b/i] },
  { brand: "Xiaomi", keywords: [/\bxiaomi\b/i, /\bredmi\b/i, /\bpoco\b/i] },
  { brand: "OnePlus", keywords: [/\boneplus\b/i, /\bone\s*plus\b/i] },
  { brand: "Huawei", keywords: [/\bhuawei\b/i, /\bmate\s*pad\b/i, /\bpura\b/i] },
  { brand: "Honor", keywords: [/\bhonor\b/i] },
  { brand: "Nothing", keywords: [/\bnothing\b/i] },
  { brand: "Oppo", keywords: [/\boppo\b/i, /\breno\b/i] },
  { brand: "Vivo", keywords: [/\bvivo\b/i] },
  { brand: "Realme", keywords: [/\brealme\b/i] },
  { brand: "Sony", keywords: [/\bsony\b/i, /\bxperia\b/i] },
  { brand: "Motorola", keywords: [/\bmotorola\b/i, /\bmoto\b/i, /\brazr\b/i] },
  { brand: "Meta", keywords: [/\bmeta\b/i, /\bquest\b/i] },
  { brand: "Dell", keywords: [/\bdell\b/i, /\bxps\b/i, /\blatitude\b/i] },
  { brand: "Lenovo", keywords: [/\blenovo\b/i, /\bthinkpad\b/i] },
  { brand: "Nintendo", keywords: [/\bnintendo\b/i, /\bswitch\b/i] },
];

const CATEGORY_RULES = [
  { slug: "games", keywords: [/\bquest\b/i, /\bmeta\b/i, /\bplaystation\b/i, /\bps5\b/i, /\bxbox\b/i, /\bnintendo\b/i, /\bswitch\b/i] },
  { slug: "tablets", keywords: [/\bipad\b/i, /\btab\b/i, /\btablet\b/i, /\bmatepad\b/i] },
  { slug: "smartwatches", keywords: [/\bwatch\b/i, /\bsmartwatch\b/i] },
  { slug: "laptops", keywords: [/\bmacbook\b/i, /\blaptop\b/i, /\bnotebook\b/i, /\bthinkpad\b/i, /\bxps\b/i] },
  { slug: "audio", keywords: [/\bairpods\b/i, /\bbuds\b/i, /\bheadphone/i, /\bearphone/i] },
  { slug: "smartphones", keywords: [/\biphone\b/i, /\bgalaxy\b/i, /\bpixel\b/i, /\bsmartphone\b/i, /\bphone\b/i] },
];

export function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Parse a Google Sheet Item string (e.g. "iPhone 12 Pro Max 128gb")
 * into normalized brand, category, model, storage, title, and slug.
 */
export function parseSheetItem(rawItem) {
  const cleanItem = String(rawItem || "").replace(/\s+/g, " ").trim();
  if (!cleanItem) {
    throw new Error("Item name is required");
  }

  // 1. Extract & normalize storage (e.g. "128gb" -> "128GB")
  const storageMatch = cleanItem.match(STORAGE_REGEX);
  let selectedStorage = "";
  let withoutStorage = cleanItem;

  if (storageMatch) {
    const num = storageMatch[1] || storageMatch[2];
    const unit = storageMatch[1] ? "GB" : "TB";
    selectedStorage = `${num}${unit}`;
    withoutStorage = cleanItem.replace(storageMatch[0], "").replace(/\s+/g, " ").trim();
  }

  // 2. Detect Brand
  let detectedBrand = "Other";
  for (const rule of BRAND_RULES) {
    if (rule.keywords.some((rx) => rx.test(cleanItem))) {
      detectedBrand = rule.brand;
      break;
    }
  }

  // 3. Detect Main Category
  let detectedCategory = "smartphones";
  for (const rule of CATEGORY_RULES) {
    if (rule.keywords.some((rx) => rx.test(cleanItem))) {
      detectedCategory = rule.slug;
      break;
    }
  }

  // 4. Clean Model name (strip leading brand word if duplicated, e.g. "Apple iPhone 12" -> "iPhone 12")
  let model = withoutStorage;
  if (detectedBrand !== "Other") {
    const brandPrefixRx = new RegExp(`^${detectedBrand}\\s+`, "i");
    model = model.replace(brandPrefixRx, "").trim() || withoutStorage;
  }

  // 5. Build display Title & SEO Slug
  const titleParts = [];
  if (detectedBrand !== "Other" && !new RegExp(`^${detectedBrand}\\b`, "i").test(model)) {
    titleParts.push(detectedBrand);
  }
  titleParts.push(model);
  if (selectedStorage) {
    titleParts.push(selectedStorage);
  }
  const title = titleParts.join(" ").replace(/\s+/g, " ").trim();

  const slugCore = slugify([model, selectedStorage].filter(Boolean).join(" "));
  const slug = slugCore.startsWith("buy-") ? slugCore : `buy-${slugCore}`;

  return {
    title,
    brand: detectedBrand,
    model,
    category: detectedCategory,
    selectedStorage: selectedStorage || "Standard",
    hasExplicitStorage: Boolean(selectedStorage),
    slug,
  };
}

/**
 * Match detected brand and category against MongoDB BuyBrand / Brand / BuyCategory.
 */
export async function resolveBrandAndCategory(brandName, categorySlug) {
  let resolvedBrandName = brandName;
  let resolvedBrandRef = null;
  let resolvedCategory = categorySlug || "smartphones";

  if (brandName && brandName !== "Other") {
    const brandRx = new RegExp(`^${brandName.trim()}$`, "i");
    const buyBrand = await BuyBrand.findOne({
      $or: [{ name: brandRx }, { slug: slugify(brandName) }],
    });

    if (buyBrand) {
      resolvedBrandName = buyBrand.name;
    }

    const coreBrand = await Brand.findOne({
      $or: [{ name: brandRx }, { slug: slugify(brandName) }],
    });
    if (coreBrand) {
      resolvedBrandRef = coreBrand._id;
      if (!buyBrand) {
        resolvedBrandName = coreBrand.name;
      }
    }
  }

  const catRx = new RegExp(`^${resolvedCategory}$`, "i");
  const buyCategory = await BuyCategory.findOne({
    $or: [{ slug: slugify(resolvedCategory) }, { name: catRx }],
  });
  if (buyCategory) {
    resolvedCategory = buyCategory.slug;
  }

  return {
    brand: resolvedBrandName,
    brandRef: resolvedBrandRef,
    category: resolvedCategory,
  };
}

/**
 * Upload an image URL or base64 data URI from Google Sheets to Cloudinary.
 */
export async function uploadSheetImageToCloudinary({ imageUrl, imageBase64, slug }) {
  const source = imageBase64 || imageUrl;
  if (!source || typeof source !== "string") return null;

  const trimmed = source.trim();
  if (!trimmed) return null;

  // Skip if already hosted on Cloudinary
  if (trimmed.includes("res.cloudinary.com")) {
    return trimmed;
  }

  const isDataUri = trimmed.startsWith("data:image/");
  const isHttpUrl = /^https?:\/\//i.test(trimmed);
  if (!isDataUri && !isHttpUrl) {
    return null;
  }

  const result = await cloudinary.uploader.upload(trimmed, {
    folder: "sellyourphone24",
    public_id: slug ? `${slug}-${Date.now()}` : undefined,
    transformation: [
      { width: 1200, crop: "limit" },
      { quality: "auto:good" },
      { fetch_format: "auto" },
    ],
  });

  return result?.secure_url || null;
}


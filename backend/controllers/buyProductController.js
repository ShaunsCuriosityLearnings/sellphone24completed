import mongoose from "mongoose";
import BuyProduct from "../models/BuyProduct.js";
import BuyBrand from "../models/BuyBrand.js";
import Brand from "../models/Brand.js";
import {
  parseSheetItem,
  resolveBrandAndCategory,
  uploadSheetImageToCloudinary,
} from "../utils/sheetProductParser.js";

// @desc    Get all buy products with filtering
// @route   GET /api/buy-products
// @access  Public
export const getBuyProducts = async (req, res) => {
  try {
    const { category, brand, condition, minPrice, maxPrice, search, featured, sort, status, includeDrafts } = req.query;

    const query = {};

    // Filter by publication status
    if (status && status !== "all") {
      query.status = status;
    } else if (includeDrafts !== "true") {
      query.status = "published";
      query.stock = { $gt: 0 };
    }

    // Filter by department / category
    if (category && category !== "all") {
      const catLower = category.toLowerCase().trim();
      if (catLower === "smartphones" || catLower === "mobile") {
        query.$or = [
          { category: new RegExp(`^(smartphones|mobile|phones)$`, "i") },
          { category: { $exists: false } }
        ];
      } else {
        query.category = new RegExp(`^${catLower}$`, "i");
      }
    }

    if (brand && brand !== "all") {
      let matchedBrand = null;
      if (mongoose.Types.ObjectId.isValid(brand)) {
        matchedBrand = await BuyBrand.findById(brand);
      }
      if (!matchedBrand) {
        matchedBrand = await BuyBrand.findOne({
          $or: [
            { slug: brand.toLowerCase().trim() },
            { name: new RegExp(`^${brand.trim()}$`, "i") }
          ]
        });
      }

      if (matchedBrand) {
        query.$or = [
          { brandRef: matchedBrand._id },
          { brand: new RegExp(`^${matchedBrand.name}$`, "i") },
          { brand: new RegExp(`^${brand}$`, "i") }
        ];
      } else {
        query.brand = new RegExp(`^${brand}$`, "i");
      }
    }

    if (condition && condition !== "all") {
      query.condition = new RegExp(condition, "i");
    }

    if (featured === "true") {
      query.isFeatured = true;
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      query.price = {};
      if (minPrice !== undefined && minPrice !== "all") query.price.$gte = Number(minPrice);
      if (maxPrice !== undefined && maxPrice !== "all") query.price.$lte = Number(maxPrice);
    }

    if (search) {
      const searchRegex = new RegExp(search, "i");
      query.$or = [
        { title: searchRegex },
        { brand: searchRegex },
        { model: searchRegex },
        { description: searchRegex },
      ];
    }

    let sortOptions = { isFeatured: -1, createdAt: -1 };
    if (sort === "price-asc") sortOptions = { price: 1 };
    else if (sort === "price-desc") sortOptions = { price: -1 };
    else if (sort === "rating") sortOptions = { rating: -1 };

    const products = await BuyProduct.find(query)
      .populate("brandRef")
      .populate("originalProductRef")
      .sort(sortOptions);

    // Strict security sanitization: ensure no serialNumber or imei is ever sent to public callers
    const sanitized = products.map((p) => {
      const pObj = p.toObject ? p.toObject() : { ...p };
      if (Array.isArray(pObj.inventoryUnits)) {
        pObj.inventoryUnits = pObj.inventoryUnits.map(({ serialNumber, imei, ...safeUnit }) => safeUnit);
      }
      return pObj;
    });

    res.status(200).json(sanitized);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single buy product by ID or Slug
// @route   GET /api/buy-products/:id
// @access  Public
export const getBuyProductById = async (req, res) => {
  try {
    const { id } = req.params;
    let product = null;

    if (mongoose.Types.ObjectId.isValid(id)) {
      product = await BuyProduct.findById(id)
        .populate("brandRef")
        .populate("originalProductRef");
    }

    if (!product && typeof id === "string") {
      const cleanSlug = id.toLowerCase().trim();
      product = await BuyProduct.findOne({
        $or: [
          { slug: cleanSlug },
          { slug: cleanSlug.replace(/-/g, " ") },
        ]
      })
        .populate("brandRef")
        .populate("originalProductRef");

      // Fallback matching by title words
      if (!product) {
        const words = cleanSlug.split(/[-_+\s]+/).filter(Boolean);
        if (words.length > 0) {
          const regexPattern = words.join(".*");
          product = await BuyProduct.findOne({
            title: { $regex: new RegExp(regexPattern, "i") },
          })
            .populate("brandRef")
            .populate("originalProductRef");
        }
      }
    }

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    if (req.query.includeDrafts !== "true" && (product.status === "draft" || product.status === "unavailable")) {
      return res.status(404).json({ message: "Product not found" });
    }

    // Strict security sanitization: ensure no serialNumber or imei is ever sent to public callers
    const pObj = product.toObject ? product.toObject() : { ...product };
    if (Array.isArray(pObj.inventoryUnits)) {
      pObj.inventoryUnits = pObj.inventoryUnits.map(({ serialNumber, imei, ...safeUnit }) => safeUnit);
    }

    res.status(200).json(pObj);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new buy product
// @route   POST /api/buy-products
// @access  Admin
export const createBuyProduct = async (req, res) => {
  try {
    let productData = { ...req.body };

    // Parse JSON strings when sent via multipart/form-data
    ['storages', 'colors', 'features', 'seoMetadata'].forEach((field) => {
      if (typeof productData[field] === 'string') {
        try { productData[field] = JSON.parse(productData[field]); } catch (e) {}
      }
    });

    if (typeof productData.images === 'string') {
      try { productData.images = JSON.parse(productData.images); } catch (e) {}
    }
    if (!productData.images || typeof productData.images !== 'object') {
      productData.images = {};
    }

    // Process uploaded file slots
    if (req.files) {
      if (req.files['images[frontView]']?.[0]?.path) productData.images.frontView = req.files['images[frontView]'][0].path;
      else if (req.files['frontView']?.[0]?.path) productData.images.frontView = req.files['frontView'][0].path;

      if (req.files['images[sideView]']?.[0]?.path) productData.images.sideView = req.files['images[sideView]'][0].path;
      else if (req.files['sideView']?.[0]?.path) productData.images.sideView = req.files['sideView'][0].path;

      if (req.files['images[backView]']?.[0]?.path) productData.images.backView = req.files['images[backView]'][0].path;
      else if (req.files['backView']?.[0]?.path) productData.images.backView = req.files['backView'][0].path;
    }

    // Accept direct URL strings if passed as separate fields
    if (productData.frontView && !productData.images.frontView) productData.images.frontView = productData.frontView;
    if (productData.sideView && !productData.images.sideView) productData.images.sideView = productData.sideView;
    if (productData.backView && !productData.images.backView) productData.images.backView = productData.backView;

    // Process multi-image gallery (existing URLs + newly uploaded files)
    let galleryList = [];
    if (typeof productData.gallery === "string") {
      try { galleryList = JSON.parse(productData.gallery); } catch (e) { galleryList = []; }
    } else if (Array.isArray(productData.gallery)) {
      galleryList = [...productData.gallery];
    }
    if (req.files && Array.isArray(req.files["gallery"])) {
      req.files["gallery"].forEach((f) => {
        if (f?.path) galleryList.push(f.path);
      });
    }
    galleryList = Array.from(new Set(galleryList.map((u) => String(u || "").trim()).filter(Boolean)));
    if (galleryList.length > 0) {
      productData.gallery = galleryList;
      if (!productData.images.frontView) productData.images.frontView = galleryList[0];
      if (!productData.images.sideView && galleryList[1]) productData.images.sideView = galleryList[1];
      if (!productData.images.backView && galleryList[2]) productData.images.backView = galleryList[2];
    }

    // Fallbacks
    if (!productData.images.frontView) {
      productData.images.frontView = "/products/iphone-pro-max.jpg";
    }
    if (!productData.images.sideView) {
      productData.images.sideView = productData.images.frontView;
    }
    if (!productData.images.backView) {
      productData.images.backView = productData.images.frontView;
    }

    // Parse numeric fields
    if (productData.price !== undefined) productData.price = Number(productData.price);
    if (productData.originalPrice !== undefined) productData.originalPrice = Number(productData.originalPrice);
    if (productData.stock !== undefined) productData.stock = Number(productData.stock);

    // Condition visibility toggle (defaults to true)
    if (productData.isConditionVisible !== undefined) {
      productData.isConditionVisible = productData.isConditionVisible === true || productData.isConditionVisible === "true";
    }

    // Serial numbers management & uniqueness check
    let serialList = [];
    if (productData.serialNumbers) {
      if (typeof productData.serialNumbers === "string") {
        serialList = productData.serialNumbers.split(/[,;\n]+/).map((s) => s.trim()).filter(Boolean);
      } else if (Array.isArray(productData.serialNumbers)) {
        serialList = productData.serialNumbers.map((s) => String(s).trim()).filter(Boolean);
      }
    } else if (productData.serialNumber) {
      serialList = [String(productData.serialNumber).trim()].filter(Boolean);
    }

    if (serialList.length > 0) {
      for (const sn of serialList) {
        const duplicate = await BuyProduct.findOne({
          "inventoryUnits.serialNumber": sn,
        }).select("_id title");
        if (duplicate) {
          return res.status(400).json({
            message: `Serial Number / IMEI "${sn}" is already assigned to listing "${duplicate.title}"! Duplicate serial numbers are not allowed.`
          });
        }
      }

      productData.inventoryUnits = serialList.map((sn, idx) => ({
        internalId: `INV-${Date.now().toString().slice(-4)}-${idx + 1}`,
        srNo: String(idx + 1),
        serialNumber: sn,
        imei: sn,
        batteryHealth: productData.batteryHealth || "100%",
        condition: productData.condition || "Pristine (Like New)",
        storage: productData.selectedStorage || productData.storages?.[0]?.size || "Standard",
        color: productData.colors?.[0] || "Standard",
        status: "in_stock",
        dateAdded: new Date().toLocaleDateString("en-GB", { day: '2-digit', month: 'short', year: '2-digit' }),
      }));
    }

    if (productData.title && !productData.slug) {
      productData.slug = productData.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
    }

    // Link Brand model dynamically
    const targetBrand = productData.brandRef || productData.brandId;
    if (targetBrand && mongoose.Types.ObjectId.isValid(targetBrand)) {
      productData.brandRef = targetBrand;
      const bDoc = await Brand.findById(targetBrand);
      if (bDoc) productData.brand = bDoc.name;
    } else if (productData.brand) {
      const foundBrand = await Brand.findOne({
        $or: [
          { name: new RegExp(`^${productData.brand.trim()}$`, "i") },
          { slug: productData.brand.toLowerCase().trim() }
        ]
      });
      if (foundBrand) {
        productData.brandRef = foundBrand._id;
        productData.brand = foundBrand.name;
      }
    }

    // Assign unique 4-digit productCode if not provided
    if (!productData.productCode) {
      productData.productCode = await generateUniqueProductCode();
    }

    // STRICT ISOLATION: creates exclusively in the BuyProduct collection
    const newProduct = new BuyProduct(productData);
    await newProduct.save();
    const populated = await BuyProduct.findById(newProduct._id)
      .populate("brandRef")
      .populate("originalProductRef");
    res.status(201).json(populated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update buy product
// @route   PUT /api/buy-products/:id
// @access  Admin
export const updateBuyProduct = async (req, res) => {
  try {
    const { id } = req.params;
    let updateData = { ...req.body };

    // Parse JSON strings when sent via multipart/form-data
    ['storages', 'colors', 'features', 'seoMetadata'].forEach((field) => {
      if (typeof updateData[field] === 'string') {
        try { updateData[field] = JSON.parse(updateData[field]); } catch (e) {}
      }
    });

    if (typeof updateData.images === 'string') {
      try { updateData.images = JSON.parse(updateData.images); } catch (e) {}
    }

    // Retrieve existing product to preserve existing image paths if not replaced
    const existingProduct = await BuyProduct.findById(id);
    if (!existingProduct) {
      return res.status(404).json({ message: "Product not found" });
    }

    const currentImages = existingProduct.images ? {
      frontView: existingProduct.images.frontView,
      sideView: existingProduct.images.sideView,
      backView: existingProduct.images.backView,
    } : { frontView: "/products/iphone-pro-max.jpg" };

    if (!updateData.images || typeof updateData.images !== 'object') {
      updateData.images = { ...currentImages };
    } else {
      updateData.images = { ...currentImages, ...updateData.images };
    }

    // Process uploaded file slots
    if (req.files) {
      if (req.files['images[frontView]']?.[0]?.path) updateData.images.frontView = req.files['images[frontView]'][0].path;
      else if (req.files['frontView']?.[0]?.path) updateData.images.frontView = req.files['frontView'][0].path;

      if (req.files['images[sideView]']?.[0]?.path) updateData.images.sideView = req.files['images[sideView]'][0].path;
      else if (req.files['sideView']?.[0]?.path) updateData.images.sideView = req.files['sideView'][0].path;

      if (req.files['images[backView]']?.[0]?.path) updateData.images.backView = req.files['images[backView]'][0].path;
      else if (req.files['backView']?.[0]?.path) updateData.images.backView = req.files['backView'][0].path;
    }

    // Accept direct URL strings if passed as separate fields
    if (updateData.frontView) updateData.images.frontView = updateData.frontView;
    if (updateData.sideView) updateData.images.sideView = updateData.sideView;
    if (updateData.backView) updateData.images.backView = updateData.backView;

    // Process multi-image gallery (kept URLs + newly uploaded files)
    if (updateData.gallery !== undefined || (req.files && Array.isArray(req.files["gallery"]))) {
      let galleryList = [];
      if (typeof updateData.gallery === "string") {
        try { galleryList = JSON.parse(updateData.gallery); } catch (e) { galleryList = []; }
      } else if (Array.isArray(updateData.gallery)) {
        galleryList = [...updateData.gallery];
      } else if (Array.isArray(existingProduct.gallery)) {
        galleryList = [...existingProduct.gallery];
      }
      if (req.files && Array.isArray(req.files["gallery"])) {
        req.files["gallery"].forEach((f) => {
          if (f?.path) galleryList.push(f.path);
        });
      }
      galleryList = Array.from(new Set(galleryList.map((u) => String(u || "").trim()).filter(Boolean)));
      updateData.gallery = galleryList;
      if (galleryList.length > 0 && !updateData.frontView && !req.files?.["images[frontView]"] && !req.files?.["frontView"]) {
        updateData.images.frontView = galleryList[0];
      }
    }

    // Parse numeric fields
    if (updateData.price !== undefined) updateData.price = Number(updateData.price);
    if (updateData.originalPrice !== undefined) updateData.originalPrice = Number(updateData.originalPrice);
    if (updateData.stock !== undefined) updateData.stock = Number(updateData.stock);

    // Condition visibility toggle
    if (updateData.isConditionVisible !== undefined) {
      updateData.isConditionVisible = updateData.isConditionVisible === true || updateData.isConditionVisible === "true";
    }

    // Serial numbers management & uniqueness check
    let serialList = null;
    if (updateData.serialNumbers !== undefined) {
      if (typeof updateData.serialNumbers === "string") {
        serialList = updateData.serialNumbers.split(/[,;\n]+/).map((s) => s.trim()).filter(Boolean);
      } else if (Array.isArray(updateData.serialNumbers)) {
        serialList = updateData.serialNumbers.map((s) => String(s).trim()).filter(Boolean);
      }
    } else if (updateData.serialNumber !== undefined) {
      serialList = [String(updateData.serialNumber).trim()].filter(Boolean);
    }

    if (serialList !== null && serialList.length > 0) {
      for (const sn of serialList) {
        const duplicate = await BuyProduct.findOne({
          _id: { $ne: id },
          "inventoryUnits.serialNumber": sn,
        }).select("_id title");
        if (duplicate) {
          return res.status(400).json({
            message: `Serial Number / IMEI "${sn}" is already assigned to listing "${duplicate.title}"! Duplicate serial numbers are not allowed.`
          });
        }
      }

      const existingUnits = existingProduct.inventoryUnits || [];
      const updatedUnits = serialList.map((sn, idx) => {
        const existing = existingUnits[idx] || {};
        return {
          internalId: existing.internalId || `INV-${Date.now().toString().slice(-4)}-${idx + 1}`,
          srNo: existing.srNo || String(idx + 1),
          serialNumber: sn,
          imei: sn,
          batteryHealth: existing.batteryHealth || updateData.batteryHealth || existingProduct.batteryHealth || "100%",
          condition: existing.condition || updateData.condition || existingProduct.condition || "Pristine (Like New)",
          storage: existing.storage || updateData.selectedStorage || existingProduct.selectedStorage || "Standard",
          color: existing.color || (updateData.colors && updateData.colors[0]) || (existingProduct.colors && existingProduct.colors[0]) || "Standard",
          accessories: existing.accessories || [],
          status: existing.status || "in_stock",
          dateAdded: existing.dateAdded || new Date().toLocaleDateString("en-GB", { day: '2-digit', month: 'short', year: '2-digit' }),
        };
      });
      if (existingUnits.length > serialList.length) {
        for (let i = serialList.length; i < existingUnits.length; i++) {
          updatedUnits.push(existingUnits[i]);
        }
      }
      updateData.inventoryUnits = updatedUnits;
    }

    if (updateData.title && !updateData.slug) {
      updateData.slug = updateData.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
    }

    // Link Brand model dynamically
    const targetBrand = updateData.brandRef || updateData.brandId;
    if (targetBrand && mongoose.Types.ObjectId.isValid(targetBrand)) {
      updateData.brandRef = targetBrand;
      const bDoc = await Brand.findById(targetBrand);
      if (bDoc) updateData.brand = bDoc.name;
    } else if (updateData.brand) {
      const foundBrand = await Brand.findOne({
        $or: [
          { name: new RegExp(`^${updateData.brand.trim()}$`, "i") },
          { slug: updateData.brand.toLowerCase().trim() }
        ]
      });
      if (foundBrand) {
        updateData.brandRef = foundBrand._id;
        updateData.brand = foundBrand.name;
      }
    }

    // STRICT ISOLATION: Updates ONLY the BuyProduct collection. Product (trade-in) collection is NEVER touched!
    const updatedProduct = await BuyProduct.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    )
      .populate("brandRef")
      .populate("originalProductRef");
    res.status(200).json(updatedProduct);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete buy product
// @route   DELETE /api/buy-products/:id
// @access  Admin
export const deleteBuyProduct = async (req, res) => {
  try {
    const product = await BuyProduct.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.status(200).json({ message: "Product deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get physical inventory units for a buy product (including protected IMEIs/serials)
// @route   GET /api/buy-products/:id/inventory
// @access  Admin Only
export const getBuyProductInventory = async (req, res) => {
  try {
    const product = await BuyProduct.findById(req.params.id)
      .select("+inventoryUnits.serialNumber +inventoryUnits.imei");
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.status(200).json(product.inventoryUnits || []);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Generate a unique 4-digit productCode (1000-9999) with exhaustion guard.
 */
export async function generateUniqueProductCode(excludeSet = null) {
  let usedCodes = excludeSet;
  if (!usedCodes) {
    const existing = await BuyProduct.find({ productCode: { $exists: true, $ne: null } })
      .select("productCode")
      .lean();
    usedCodes = new Set(existing.map((d) => String(d.productCode)));
  }

  if (usedCodes.size >= 9000) {
    throw new Error("All 4-digit product codes (1000-9999) are exhausted.");
  }

  // Start sequentially after the highest existing numeric code for readability
  let maxNum = 1000;
  usedCodes.forEach((c) => {
    const n = Number(c);
    if (Number.isInteger(n) && n >= 1000 && n <= 9999 && n > maxNum) {
      maxNum = n;
    }
  });

  for (let offset = 1; offset <= 9000; offset++) {
    const candidate = 1000 + ((maxNum - 1000 + offset) % 9000);
    const codeStr = String(candidate);
    if (!usedCodes.has(codeStr)) {
      usedCodes.add(codeStr);
      return codeStr;
    }
  }

  throw new Error("Unable to allocate a unique 4-digit product code.");
}

/**
 * Non-destructively assign 4-digit productCode to any existing BuyProduct missing one.
 */
export async function backfillBuyProductCodes() {
  try {
    const allProducts = await BuyProduct.find({})
      .select("_id productCode")
      .sort({ createdAt: 1 })
      .lean();

    const usedCodes = new Set(
      allProducts.map((p) => p.productCode).filter(Boolean).map(String)
    );
    const missing = allProducts.filter((p) => !p.productCode);
    if (missing.length === 0) return;

    for (const doc of missing) {
      const code = await generateUniqueProductCode(usedCodes);
      await BuyProduct.updateOne({ _id: doc._id }, { $set: { productCode: code } });
    }
    console.log(`✅ Backfilled 4-digit productCode for ${missing.length} BuyProduct(s).`);
  } catch (err) {
    console.warn("⚠️ productCode backfill warning:", err.message);
  }
}

const DEFAULT_FALLBACK_IMAGE = "/products/iphone-pro-max.jpg";

function mergeUniqueProductImages(existingProduct, uploadedUrls = []) {
  const existingPool = [
    existingProduct?.images?.frontView,
    existingProduct?.images?.sideView,
    existingProduct?.images?.backView,
    ...(Array.isArray(existingProduct?.gallery) ? existingProduct.gallery : []),
  ];

  const combined = [...existingPool, ...uploadedUrls]
    .map((u) => String(u || "").trim())
    .filter(Boolean);

  const nonDefault = Array.from(new Set(combined.filter((u) => u !== DEFAULT_FALLBACK_IMAGE)));
  return nonDefault;
}

/**
 * Process a single row from Google Sheets and upsert into BuyProduct.
 */
async function processSheetRow(row) {
  const srNo = row.srNo !== undefined && row.srNo !== null ? String(row.srNo).trim() : "";
  const dateAdded = row.date
    ? String(row.date).trim()
    : new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "2-digit" });
  const rawItem = String(row.item || "").trim();
  const imei = String(row.imei || "").replace(/\s+/g, "").trim();
  const sellingPrice = Number(String(row.sellingPrice ?? "").replace(/[^\d.]/g, ""));
  const customCondition = row.condition !== undefined && row.condition !== null ? String(row.condition).trim() : "";
  const isSold = row.sold === true || String(row.sold).toLowerCase() === "true";
  const shouldLaunch = row.launch !== false;

  // 0. Handle Sold checkbox first (marks unit sold & hides listing if 0 units remain in stock)
  if (isSold) {
    if (!imei && !srNo) {
      throw new Error("Missing IMEI or Sr. No. to mark as sold");
    }

    const matchQuery = imei
      ? { $or: [{ "inventoryUnits.imei": imei }, { "inventoryUnits.serialNumber": imei }] }
      : { "inventoryUnits.srNo": srNo };

    const existing = await BuyProduct.findOne(matchQuery).select("+inventoryUnits.serialNumber +inventoryUnits.imei");
    if (!existing) {
      return {
        action: "not_found_for_sold",
        title: rawItem || imei,
        brand: "N/A",
        category: "N/A",
        stock: 0,
        sold: true,
        gallery: [],
      };
    }

    const unit = existing.inventoryUnits.find(
      (u) => (imei && (u.imei === imei || u.serialNumber === imei)) || (srNo && u.srNo === srNo)
    );
    if (unit) {
      unit.status = "sold";
    }

    const inStockCount = existing.inventoryUnits.filter((u) => u.status === "in_stock").length;
    existing.stock = inStockCount;
    if (inStockCount === 0) {
      existing.status = "unavailable";
      existing.isAvailable = false;
    }

    await existing.save();
    return {
      action: "marked_sold",
      productId: existing._id,
      productCode: existing.productCode,
      slug: existing.slug,
      title: existing.title,
      brand: existing.brand,
      category: existing.category,
      stock: existing.stock,
      sold: true,
      gallery: mergeUniqueProductImages(existing),
    };
  }

  if (!shouldLaunch) {
    if (!imei && !srNo) {
      throw new Error("Missing IMEI or Sr. No. to unpublish");
    }

    const matchQuery = imei
      ? { $or: [{ "inventoryUnits.imei": imei }, { "inventoryUnits.serialNumber": imei }] }
      : { "inventoryUnits.srNo": srNo };

    const existing = await BuyProduct.findOne(matchQuery).select("+inventoryUnits.serialNumber +inventoryUnits.imei");
    if (!existing) {
      return {
        action: "not_found_already_hidden",
        title: rawItem || imei,
        brand: "N/A",
        category: "N/A",
        stock: 0,
        published: false,
        gallery: [],
      };
    }

    const unit = existing.inventoryUnits.find(
      (u) => (imei && (u.imei === imei || u.serialNumber === imei)) || (srNo && u.srNo === srNo)
    );
    if (unit) {
      unit.status = "reserved";
    }

    const inStockCount = existing.inventoryUnits.filter((u) => u.status === "in_stock").length;
    existing.stock = inStockCount;
    if (inStockCount === 0) {
      existing.status = "draft";
      existing.isAvailable = false;
    }

    await existing.save();
    return {
      action: "unpublished_unit",
      productId: existing._id,
      productCode: existing.productCode,
      slug: existing.slug,
      title: existing.title,
      brand: existing.brand,
      category: existing.category,
      stock: existing.stock,
      published: existing.status === "published",
      gallery: mergeUniqueProductImages(existing),
    };
  }

  if (!rawItem) throw new Error("Missing Item name");
  if (!imei) throw new Error("Missing IMEI");
  if (!Number.isFinite(sellingPrice) || sellingPrice <= 0) {
    throw new Error("Selling Price must be a valid positive number");
  }

  const parsed = parseSheetItem(rawItem);
  const { brand, brandRef, category } = await resolveBrandAndCategory(parsed.brand, parsed.category);

  // Upload multiple images to Cloudinary (supports row.images[] or legacy imageUrl/imageBase64)
  const imageInputs = [];
  if (Array.isArray(row.images)) {
    row.images.forEach((img) => {
      if (typeof img === "string" && img.trim()) {
        imageInputs.push({ imageUrl: img.trim() });
      } else if (img && (img.imageBase64 || img.imageUrl)) {
        imageInputs.push({ imageBase64: img.imageBase64, imageUrl: img.imageUrl });
      }
    });
  }
  if (imageInputs.length === 0 && (row.imageBase64 || row.imageUrl)) {
    imageInputs.push({ imageBase64: row.imageBase64, imageUrl: row.imageUrl });
  }

  const uploadedUrls = [];
  for (const imgInput of imageInputs) {
    const url = await uploadSheetImageToCloudinary({
      imageBase64: imgInput.imageBase64,
      imageUrl: imgInput.imageUrl,
      slug: parsed.slug,
    });
    if (url && !uploadedUrls.includes(url)) {
      uploadedUrls.push(url);
    }
  }

  // 1. Check if this IMEI already exists in any BuyProduct
  const existingByImei = await BuyProduct.findOne({
    $or: [
      { "inventoryUnits.imei": imei },
      { "inventoryUnits.serialNumber": imei },
    ],
  }).select("+inventoryUnits.serialNumber +inventoryUnits.imei");

  if (existingByImei) {
    existingByImei.title = parsed.title;
    existingByImei.model = parsed.model;
    existingByImei.selectedStorage = parsed.selectedStorage;
    if (parsed.hasExplicitStorage) {
      existingByImei.storages = [{ size: parsed.selectedStorage, priceBoost: 0 }];
    }
    if (row.description && String(row.description).trim()) {
      existingByImei.description = String(row.description).trim();
    }
    if (customCondition) {
      existingByImei.condition = customCondition;
    }
    existingByImei.price = sellingPrice;
    existingByImei.status = "published";
    existingByImei.isAvailable = true;
    existingByImei.brand = brand;
    if (brandRef) existingByImei.brandRef = brandRef;
    existingByImei.category = category;

    if (uploadedUrls.length > 0) {
      const mergedGallery = mergeUniqueProductImages(existingByImei, uploadedUrls);
      existingByImei.gallery = mergedGallery;
      if (mergedGallery.length > 0) {
        existingByImei.images = {
          frontView: mergedGallery[0],
          sideView: existingByImei.images?.sideView && existingByImei.images.sideView !== DEFAULT_FALLBACK_IMAGE
            ? existingByImei.images.sideView
            : (mergedGallery[1] || mergedGallery[0]),
          backView: existingByImei.images?.backView && existingByImei.images.backView !== DEFAULT_FALLBACK_IMAGE
            ? existingByImei.images.backView
            : (mergedGallery[2] || mergedGallery[0]),
        };
      }
    }
    if (!existingByImei.productCode) {
      existingByImei.productCode = await generateUniqueProductCode();
    }

    const unit = existingByImei.inventoryUnits.find(
      (u) => u.imei === imei || u.serialNumber === imei
    );
    if (unit) {
      if (srNo) {
        unit.srNo = srNo;
        unit.internalId = `INV-${srNo}`;
      }
      if (dateAdded) unit.dateAdded = dateAdded;
      unit.storage = parsed.selectedStorage;
      if (customCondition) unit.condition = customCondition;
      unit.status = "in_stock";
    }

    const inStockCount = existingByImei.inventoryUnits.filter((u) => u.status === "in_stock").length;
    existingByImei.stock = inStockCount || existingByImei.inventoryUnits.length;

    await existingByImei.save();
    const finalGallery = mergeUniqueProductImages(existingByImei);
    return {
      action: "updated_existing_imei",
      productId: existingByImei._id,
      productCode: existingByImei.productCode,
      slug: existingByImei.slug,
      title: existingByImei.title,
      brand: existingByImei.brand,
      category: existingByImei.category,
      stock: existingByImei.stock,
      imageUploaded: uploadedUrls.length > 0,
      gallery: finalGallery,
    };
  }

  const newUnit = {
    internalId: srNo ? `INV-${srNo}` : `INV-${Date.now().toString().slice(-6)}`,
    srNo: srNo || undefined,
    serialNumber: imei,
    imei,
    batteryHealth: "95%+",
    condition: customCondition || "Pristine (Like New)",
    storage: parsed.selectedStorage,
    color: "Standard",
    status: "in_stock",
    dateAdded,
  };

  // 2. Check if a BuyProduct with the same slug or title already exists
  const existingProduct = await BuyProduct.findOne({
    $or: [
      { slug: parsed.slug },
      { title: new RegExp(`^${parsed.title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") },
    ],
  }).select("+inventoryUnits.serialNumber +inventoryUnits.imei");

  if (existingProduct) {
    existingProduct.inventoryUnits.push(newUnit);
    const inStockCount = existingProduct.inventoryUnits.filter(
      (u) => u.status === "in_stock"
    ).length;
    existingProduct.stock = inStockCount || existingProduct.inventoryUnits.length;
    existingProduct.price = sellingPrice;
    existingProduct.status = "published";
    existingProduct.isAvailable = true;
    existingProduct.brand = brand;
    if (brandRef) existingProduct.brandRef = brandRef;
    existingProduct.category = category;
    if (customCondition) existingProduct.condition = customCondition;

    if (uploadedUrls.length > 0) {
      const mergedGallery = mergeUniqueProductImages(existingProduct, uploadedUrls);
      existingProduct.gallery = mergedGallery;
      if (mergedGallery.length > 0) {
        existingProduct.images = {
          frontView: mergedGallery[0],
          sideView: existingProduct.images?.sideView && existingProduct.images.sideView !== DEFAULT_FALLBACK_IMAGE
            ? existingProduct.images.sideView
            : (mergedGallery[1] || mergedGallery[0]),
          backView: existingProduct.images?.backView && existingProduct.images.backView !== DEFAULT_FALLBACK_IMAGE
            ? existingProduct.images.backView
            : (mergedGallery[2] || mergedGallery[0]),
        };
      }
    }
    if (!existingProduct.productCode) {
      existingProduct.productCode = await generateUniqueProductCode();
    }

    await existingProduct.save();
    const finalGallery = mergeUniqueProductImages(existingProduct);
    return {
      action: "added_unit_to_existing_product",
      productId: existingProduct._id,
      productCode: existingProduct.productCode,
      slug: existingProduct.slug,
      title: existingProduct.title,
      brand: existingProduct.brand,
      category: existingProduct.category,
      stock: existingProduct.stock,
      imageUploaded: uploadedUrls.length > 0,
      gallery: finalGallery,
    };
  }

  // 3. Create a brand new published BuyProduct
  const productCode = await generateUniqueProductCode();
  const frontImage = uploadedUrls[0] || DEFAULT_FALLBACK_IMAGE;
  const created = new BuyProduct({
    productCode,
    title: parsed.title,
    brand,
    brandRef: brandRef || undefined,
    model: parsed.model,
    category,
    price: sellingPrice,
    condition: customCondition || "Pristine (Like New)",
    batteryHealth: "95%+",
    warranty: "12 Months Comprehensive Store Warranty",
    storages: parsed.hasExplicitStorage
      ? [{ size: parsed.selectedStorage, priceBoost: 0 }]
      : [],
    selectedStorage: parsed.selectedStorage,
    images: {
      frontView: frontImage,
      sideView: uploadedUrls[1] || frontImage,
      backView: uploadedUrls[2] || frontImage,
    },
    gallery: uploadedUrls,
    description: (row.description && String(row.description).trim())
      ? String(row.description).trim()
      : `${parsed.title} verified and tested by SellPhoneCash Dubai.`,
    stock: 1,
    inventoryUnits: [newUnit],
    status: "published",
    slug: parsed.slug,
    isAvailable: true,
    isConditionVisible: true,
  });

  await created.save();
  return {
    action: "created_new_product",
    productId: created._id,
    productCode: created.productCode,
    slug: created.slug,
    title: created.title,
    brand: created.brand,
    category: created.category,
    stock: created.stock,
    imageUploaded: uploadedUrls.length > 0,
    gallery: uploadedUrls,
  };
}

// @desc    Sync Buy-Phone inventory rows from Google Sheets (Apps Script)
// @route   POST /api/buy-products/sheet-sync
// @access  Secret Header (x-sync-secret)
export const syncBuyProductFromSheet = async (req, res) => {
  try {
    const expectedSecret = process.env.SHEET_SYNC_SECRET;
    if (!expectedSecret) {
      return res.status(503).json({
        success: false,
        message: "SHEET_SYNC_SECRET is not configured on the server.",
      });
    }

    const providedSecret = req.headers["x-sync-secret"];
    if (!providedSecret || providedSecret !== expectedSecret) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: Invalid x-sync-secret header.",
      });
    }

    const rows = Array.isArray(req.body?.rows) ? req.body.rows : [req.body];
    const results = [];

    for (const row of rows) {
      try {
        const outcome = await processSheetRow(row || {});
        results.push({ ok: true, imei: row?.imei, ...outcome });
      } catch (rowErr) {
        results.push({
          ok: false,
          imei: row?.imei,
          srNo: row?.srNo,
          error: rowErr.message,
        });
      }
    }

    const allFailed = results.length > 0 && results.every((r) => !r.ok);
    return res.status(allFailed ? 400 : 200).json({
      success: !allFailed,
      results,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

import mongoose from "mongoose";
import Product from "../models/Product.js";
import Brand from "../models/Brand.js";
import Category from "../models/Category.js";
import ConditionRule, { DEFAULT_CONDITION_RULES } from "../models/ConditionRule.js";

// Helper to format product populated brand back to string for frontend compatibility
const formatProduct = (p) => {
  const obj = p.toObject();
  if (obj.brand && typeof obj.brand === "object") {
    obj.brandLogo = obj.brand.logo;
    obj.brand = obj.brand.name; // Keep brand string for backward compatibility
  }
  return obj;
};

// Helper to auto-link Brand to Category in Mongoose
const autoLinkBrandToCategory = async (brandId, categorySlug) => {
  if (!brandId || !categorySlug) return;
  try {
    const categoryDoc = await Category.findOne({ slug: categorySlug.toLowerCase() });
    if (categoryDoc) {
      await Brand.findByIdAndUpdate(brandId, { $addToSet: { categories: categoryDoc._id } });
    }
  } catch (e) {
    console.warn("Could not auto-link brand to category:", e.message);
  }
};

export const getCategoryAliases = (slug) => {
  if (!slug) return [];
  const s = slug.toLowerCase().trim();
  if (s === "smartphones" || s === "mobile" || s === "phones" || s === "cell-phones") {
    return ["smartphones", "mobile", "phones", "cell-phones"];
  }
  if (s === "laptops" || s === "macbooks" || s === "computers") {
    return ["laptops", "macbooks", "computers"];
  }
  if (s === "smartwatches" || s === "watches") {
    return ["smartwatches", "watches"];
  }
  if (s === "tablets" || s === "ipads") {
    return ["tablets", "ipads"];
  }
  if (s === "games" || s === "consoles" || s === "gaming") {
    return ["games", "consoles", "gaming"];
  }
  if (s === "tvs" || s === "television" || s === "televisions") {
    return ["tvs", "television", "televisions"];
  }
  return [s];
};

// @desc    Get all products (with optional filtering by category, brand, or search query)
// @route   GET /api/products
// @access  Public
export const getProducts = async (req, res) => {
  try {
    const { category, brand, search, isPopular, isLivePrice } = req.query;
    const filter = {};

    if (isPopular === "true") {
      filter.isPopular = true;
    }

    if (isLivePrice === "true") {
      filter.isLivePrice = true;
    }

    if (category) {
      const aliases = getCategoryAliases(category);
      filter.category = { $in: aliases.map((a) => new RegExp(`^${a}$`, "i")) };
    }

    if (brand) {
      // Find Brand by name or slug
      const brandDoc = await Brand.findOne({
        $or: [
          { name: { $regex: new RegExp(`^${brand}$`, "i") } },
          { slug: { $regex: new RegExp(`^${brand}$`, "i") } }
        ]
      });
      if (brandDoc) {
        filter.brand = brandDoc._id;
      } else {
        // If brand not found, return empty array
        return res.status(200).json([]);
      }
    }

    if (search) {
      // Find matching Brand IDs
      const matchingBrands = await Brand.find({
        name: { $regex: search, $options: "i" }
      });
      const brandIds = matchingBrands.map((b) => b._id);

      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { brand: { $in: brandIds } },
        { shortDescription: { $regex: search, $options: "i" } },
      ];
    }

    const products = await Product.find(filter).populate("brand");
    const formatted = products.map(formatProduct);
    res.status(200).json(formatted);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get product details by ID or Slug/Name
// @route   GET /api/products/:id
// @access  Public
export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    let product = null;

    if (mongoose.Types.ObjectId.isValid(id)) {
      product = await Product.findById(id).populate("brand");
    }

    // If not found by ObjectId or if param is a slug (e.g. "iphone-16-pro-max")
    if (!product && typeof id === "string") {
      const cleanSlug = id.replace(/-/g, " ").trim();
      const words = cleanSlug.split(/\s+/).filter(Boolean);
      if (words.length > 0) {
        const regexPattern = words.join(".*");
        product = await Product.findOne({
          name: { $regex: new RegExp(regexPattern, "i") }
        }).populate("brand");
      }
    }

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.status(200).json(formatProduct(product));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get currently tagged Hero Product
// @route   GET /api/products/hero
// @access  Public
export const getHeroProduct = async (req, res) => {
  try {
    const heroProduct = await Product.findOne({ isHeroProduct: true }).populate("brand");
    if (!heroProduct) {
      return res.status(200).json(null);
    }
    res.status(200).json(formatProduct(heroProduct));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Set a single product as Hero Product
// @route   POST /api/products/set-hero/:id
// @access  Admin
export const setHeroProduct = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Clear previous hero tags
    await Product.updateMany({}, { isHeroProduct: false });

    // Set new hero product
    const updated = await Product.findByIdAndUpdate(id, { isHeroProduct: true }, { new: true }).populate("brand");
    if (!updated) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.status(200).json(formatProduct(updated));
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

function sanitizeAndValidateOverrides(rawOverrides) {
  if (!Array.isArray(rawOverrides)) {
    throw new Error("conditionOverrides must be an array.");
  }
  return rawOverrides.map((o) => {
    const key = String(o?.key || "").trim().toLowerCase();
    if (!key) throw new Error("Each condition override must include a valid key.");
    const multiplier = Number(o?.multiplier);
    if (!Number.isFinite(multiplier) || multiplier < 0.05 || multiplier > 2.0) {
      throw new Error(`Invalid override multiplier for "${key}". Must be between 0.05 and 2.0.`);
    }
    return {
      key,
      label: o?.label ? String(o.label).trim() : undefined,
      sublabel: o?.sublabel ? String(o.sublabel).trim() : undefined,
      desc: o?.desc ? String(o.desc).trim() : undefined,
      multiplier,
      isActive: o?.isActive !== false,
    };
  });
}

// @desc    Create new product
// @route   POST /api/products
// @access  Admin
export const createProduct = async (req, res) => {
  try {
    let data = { ...req.body };
    
    // Parse arrays sent as JSON strings via FormData
    ['storages', 'colors', 'conditionOverrides'].forEach(field => {
      if (typeof data[field] === 'string') {
        try { data[field] = JSON.parse(data[field]); } catch (e) {
          if (field === 'conditionOverrides') {
            return res.status(400).json({ message: "Malformed conditionOverrides JSON." });
          }
        }
      }
    });
    if (data.useCustomConditions !== undefined) {
      data.useCustomConditions = data.useCustomConditions === true || data.useCustomConditions === "true";
    }
    if (data.conditionOverrides !== undefined) {
      data.conditionOverrides = sanitizeAndValidateOverrides(data.conditionOverrides);
    }

    if (String(data.isLivePrice) === "true") {
      const liveCount = await Product.countDocuments({ isLivePrice: true });
      if (liveCount >= 6) {
        return res.status(400).json({
          message: "Maximum 6 devices allowed in Today's Live Buying Prices section. Remove an existing device first."
        });
      }
    }

    if (req.files) {
      if (!data.images) data.images = {};
      if (req.files['images[frontView]']) data.images.frontView = req.files['images[frontView]'][0].path;
      if (req.files['images[sideView]']) data.images.sideView = req.files['images[sideView]'][0].path;
      if (req.files['images[backView]']) data.images.backView = req.files['images[backView]'][0].path;
    }

    const newProduct = await Product.create(data);
    await autoLinkBrandToCategory(data.brand, data.category);

    const populated = await Product.findById(newProduct._id).populate("brand");
    res.status(201).json(formatProduct(populated));
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update product details
// @route   PUT /api/products/:id
// @access  Admin
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    let dataToUpdate = { ...req.body };

    // Parse arrays sent as JSON strings via FormData
    ['storages', 'colors', 'conditionOverrides'].forEach(field => {
      if (typeof dataToUpdate[field] === 'string') {
        try { dataToUpdate[field] = JSON.parse(dataToUpdate[field]); } catch (e) {
          if (field === 'conditionOverrides') {
            return res.status(400).json({ message: "Malformed conditionOverrides JSON." });
          }
        }
      }
    });
    if (dataToUpdate.useCustomConditions !== undefined) {
      dataToUpdate.useCustomConditions = dataToUpdate.useCustomConditions === true || dataToUpdate.useCustomConditions === "true";
    }
    if (dataToUpdate.conditionOverrides !== undefined) {
      dataToUpdate.conditionOverrides = sanitizeAndValidateOverrides(dataToUpdate.conditionOverrides);
    }

    if (String(dataToUpdate.isLivePrice) === "true") {
      const existingProduct = await Product.findById(id);
      if (existingProduct && !existingProduct.isLivePrice) {
        const liveCount = await Product.countDocuments({ isLivePrice: true });
        if (liveCount >= 6) {
          return res.status(400).json({
            message: "Maximum 6 devices allowed in Today's Live Buying Prices section. Remove an existing device first."
          });
        }
      }
    }

    if (req.files) {
      if (!dataToUpdate.images) dataToUpdate.images = {};
      if (req.files['images[frontView]']) dataToUpdate.images.frontView = req.files['images[frontView]'][0].path;
      if (req.files['images[sideView]']) dataToUpdate.images.sideView = req.files['images[sideView]'][0].path;
      if (req.files['images[backView]']) dataToUpdate.images.backView = req.files['images[backView]'][0].path;
    }

    const updatedProduct = await Product.findByIdAndUpdate(id, dataToUpdate, {
      new: true,
      runValidators: true,
    }).populate("brand");
    if (!updatedProduct) {
      return res.status(404).json({ message: "Product not found" });
    }

    await autoLinkBrandToCategory(updatedProduct.brand?._id || dataToUpdate.brand, updatedProduct.category || dataToUpdate.category);

    res.status(200).json(formatProduct(updatedProduct));
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Admin
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedProduct = await Product.findByIdAndDelete(id);
    if (!deletedProduct) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.status(200).json({ message: "Product deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Ensure default condition rules exist in MongoDB without overwriting admin edits.
 */
async function ensureConditionRules() {
  const count = await ConditionRule.countDocuments();
  if (count === 0) {
    await ConditionRule.insertMany(DEFAULT_CONDITION_RULES);
  }
  return ConditionRule.find({ isActive: { $ne: false } }).sort({ sortOrder: 1, key: 1 });
}

// @desc    Get configurable condition rules for trade-in valuation
// @route   GET /api/products/conditions
// @access  Public
export const getConditionRules = async (req, res) => {
  try {
    const rules = await ensureConditionRules();
    res.status(200).json(rules);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update condition rules & multipliers
// @route   PUT /api/products/conditions
// @access  Admin
export const updateConditionRules = async (req, res) => {
  try {
    const rules = Array.isArray(req.body?.rules) ? req.body.rules : req.body;
    if (!Array.isArray(rules) || rules.length === 0) {
      return res.status(400).json({ message: "Expected an array of condition rules." });
    }

    const updated = [];
    for (let i = 0; i < rules.length; i++) {
      const r = rules[i];
      const key = String(r.key || "").trim().toLowerCase();
      if (!key) continue;

      const multiplier = Number(r.multiplier);
      if (!Number.isFinite(multiplier) || multiplier < 0.05 || multiplier > 2.0) {
        return res.status(400).json({ message: `Invalid multiplier for "${key}". Must be between 0.05 and 2.0.` });
      }

      const doc = await ConditionRule.findOneAndUpdate(
        { key },
        {
          $set: {
            label: String(r.label || key).trim(),
            sublabel: String(r.sublabel || "").trim(),
            badge: String(r.badge || "").trim(),
            multiplier,
            desc: String(r.desc || "").trim(),
            roundingStep: Math.max(1, Number(r.roundingStep) || 10),
            sortOrder: r.sortOrder !== undefined ? Number(r.sortOrder) : i + 1,
            isActive: r.isActive !== false,
          },
        },
        { upsert: true, new: true, runValidators: true }
      );
      updated.push(doc);
    }

    res.status(200).json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Calculate trade-in valuation quote server-side
// @route   POST /api/products/calculate-quote
// @access  Public
export const calculateQuote = async (req, res) => {
  try {
    const { productId, storage, conditionKey, quantity = 1, basePrice: fallbackBasePrice, storageBoost: fallbackBoost } = req.body || {};

    let basePrice = Number(fallbackBasePrice) || 0;
    let storageBoost = Number(fallbackBoost) || 0;
    let matchedProduct = null;

    if (productId && mongoose.Types.ObjectId.isValid(productId)) {
      matchedProduct = await Product.findById(productId);
      if (matchedProduct) {
        basePrice = Number(matchedProduct.basePrice) || 0;
        if (storage && Array.isArray(matchedProduct.storages)) {
          const matchedStorage = matchedProduct.storages.find(
            (s) => String(s.size).toLowerCase().trim() === String(storage).toLowerCase().trim()
          );
          storageBoost = matchedStorage ? Number(matchedStorage.priceBoost) || 0 : 0;
        }
      }
    }

    const rules = await ensureConditionRules();
    const targetKey = String(conditionKey || "flawless").toLowerCase().trim();
    const globalRule = rules.find((r) => r.key === targetKey) || rules[0];

    let multiplier = globalRule ? Number(globalRule.multiplier) : 1.0;
    const step = globalRule ? Number(globalRule.roundingStep) || 10 : 10;

    if (matchedProduct?.useCustomConditions && Array.isArray(matchedProduct.conditionOverrides)) {
      const override = matchedProduct.conditionOverrides.find(
        (o) => String(o.key).toLowerCase().trim() === targetKey
      );
      if (override) {
        if (override.isActive === false) {
          return res.status(400).json({ message: `Condition tier "${targetKey}" is disabled for this product.` });
        }
        if (Number.isFinite(Number(override.multiplier))) {
          multiplier = Number(override.multiplier);
        }
      }
    }

    const rawUnit = (basePrice + storageBoost) * multiplier;
    const unitPrice = step > 1 ? Math.round(rawUnit / step) * step : Math.round(rawUnit);
    const qty = Math.max(1, Number(quantity) || 1);

    res.status(200).json({
      basePrice,
      storageBoost,
      conditionKey: globalRule?.key || targetKey,
      multiplier,
      isCustomOverride: Boolean(matchedProduct?.useCustomConditions),
      unitPrice,
      quantity: qty,
      totalPrice: unitPrice * qty,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

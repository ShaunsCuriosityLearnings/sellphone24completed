import mongoose from "mongoose";

const buyProductSchema = new mongoose.Schema({
  productCode: {
    type: String,
    unique: true,
    sparse: true,
    trim: true,
    index: true,
  },
  title: {
    type: String,
    required: [true, "Listing title is required"],
    trim: true,
  },
  brand: {
    type: String,
    required: [true, "Brand is required"],
    trim: true,
  },
  brandRef: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Brand",
  },
  model: {
    type: String,
    required: [true, "Model name is required"],
    trim: true,
  },
  originalProductRef: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
  },
  category: {
    type: String,
    default: "smartphones",
    trim: true,
  },
  price: {
    type: Number,
    required: [true, "Selling price in AED is required"],
  },
  originalPrice: {
    type: Number,
  },
  condition: {
    type: String,
    trim: true,
    default: "Pristine (Like New)",
  },
  batteryHealth: {
    type: String,
    default: "95%+",
  },
  warranty: {
    type: String,
    default: "12 Months Comprehensive Store Warranty",
  },
  storages: [
    {
      size: { type: String, required: true },
      priceBoost: { type: Number, default: 0 },
    }
  ],
  selectedStorage: {
    type: String,
  },
  colors: [
    { type: String }
  ],
  images: {
    frontView: { type: String, required: true },
    sideView: { type: String },
    backView: { type: String },
  },
  gallery: [
    { type: String }
  ],
  description: {
    type: String,
    trim: true,
  },
  features: [
    { type: String }
  ],
  stock: {
    type: Number,
    default: 1,
  },
  inventoryUnits: [
    {
      internalId: { type: String, required: true },
      srNo: { type: String },
      serialNumber: { type: String, select: false },
      imei: { type: String, select: false },
      batteryHealth: { type: String },
      condition: { type: String },
      storage: { type: String },
      color: { type: String },
      accessories: [{ type: String }],
      status: { type: String, enum: ["in_stock", "reserved", "sold"], default: "in_stock" },
      dateAdded: { type: String },
    }
  ],
  status: {
    type: String,
    enum: ["draft", "published", "unavailable"],
    default: "published",
    index: true,
  },
  slug: {
    type: String,
    lowercase: true,
    trim: true,
    index: true,
  },
  seoMetadata: {
    metaTitle: { type: String, trim: true },
    metaDescription: { type: String, trim: true },
    keywords: [{ type: String, trim: true }],
  },
  isAvailable: {
    type: Boolean,
    default: true,
  },
  isConditionVisible: {
    type: Boolean,
    default: true,
  },
  isFeatured: {
    type: Boolean,
    default: false,
  },
  rating: {
    type: Number,
    default: 4.9,
  },
  reviewCount: {
    type: Number,
    default: 15,
  }
}, { timestamps: true });

buyProductSchema.pre("validate", function(next) {
  if (!this.slug && this.title) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }
  next();
});

import { buyDb } from "../config/db.js";

export default buyDb.model("BuyProduct", buyProductSchema, "buyproducts");


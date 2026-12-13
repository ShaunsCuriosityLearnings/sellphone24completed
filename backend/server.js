import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectToMongoDB } from "./config/db.js";
import { clerkMiddleware } from "@clerk/express";

import fs from "fs";
import path from "path";
import Category from "./models/Category.js";
import Brand from "./models/Brand.js";
import Product from "./models/Product.js";
import Blog from "./models/Blog.js";
import Order from "./models/Order.js";
import BuyProduct from "./models/BuyProduct.js";
import BuyOrder from "./models/BuyOrder.js";

// Routes imports
import categoryRoutes from "./routes/categoryRoutes.js";
import brandRoutes from "./routes/brandRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import blogRoutes from "./routes/blogRoutes.js";
import customRequestRoutes from "./routes/customRequestRoutes.js";
import databaseRoutes from "./routes/databaseRoutes.js";
import testimonialRoutes from "./routes/testimonialRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import seoPageRoutes from "./routes/seoPageRoutes.js";
import buyProductRoutes from "./routes/buyProductRoutes.js";
import buyOrderRoutes from "./routes/buyOrderRoutes.js";
import buyCategoryRoutes from "./routes/buyCategoryRoutes.js";
import buyBrandRoutes from "./routes/buyBrandRoutes.js";
import buyDatabaseRoutes from "./routes/buyDatabaseRoutes.js";
import { backfillBuyProductCodes } from "./controllers/buyProductController.js";

if (!process.env.CLERK_PUBLISHABLE_KEY && process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
  process.env.CLERK_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
}

const app = express();

// Middlewares
app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

if (process.env.CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY) {
  // Apply Clerk middleware only for modifying routes (non-GET requests) to prevent cookies from blocking public GET requests
  app.use((req, res, next) => {
    if (req.method === "GET") {
      return next();
    }
    clerkMiddleware()(req, res, next);
  });
} else {
  console.warn("⚠️ Warning: Clerk publishable or secret key is missing. Clerk authentication middleware will be bypassed.");
}

// API Root Status Route
app.get("/", (req, res) => {
  res.status(200).json({ status: "OK", message: "Welcome to the SellYourPhone24 API" });
});

app.get("/api/status", (req, res) => {
  res.status(200).json({ status: "OK", message: "SellYourPhone24 backend is running" });
});

// Map Routes
app.use("/api/categories", categoryRoutes);
app.use("/api/brands", brandRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/blogs", blogRoutes);
app.use("/api/custom-requests", customRequestRoutes);
app.use("/api/database", databaseRoutes);
app.use("/api/testimonials", testimonialRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/seo-pages", seoPageRoutes);
app.use("/api/buy-products", buyProductRoutes);
app.use("/api/buy-orders", buyOrderRoutes);
app.use("/api/buy-categories", buyCategoryRoutes);
app.use("/api/buy-brands", buyBrandRoutes);
app.use("/api/buy-database", buyDatabaseRoutes);

// Global Error Handling Middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    message: err.message || "An internal server error occurred",
    stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
  });
});

const PORT = process.env.PORT || 5000;

// Helper to auto-restore Sell-Phones data from backups/latest.json if MongoDB is empty on start
const checkAndAutoRestoreDB = async () => {
  try {
    const productCount = await Product.countDocuments();
    if (productCount === 0) {
      const backupPath = path.join(process.cwd(), "backups", "latest.json");
      if (fs.existsSync(backupPath)) {
        console.log("⚡ Database is empty. Auto-restoring data from backups/latest.json...");
        const raw = fs.readFileSync(backupPath, "utf-8");
        const backupData = JSON.parse(raw);

        if (Array.isArray(backupData.categories)) {
          for (const c of backupData.categories) await Category.findOneAndUpdate({ _id: c._id }, c, { upsert: true });
        }
        if (Array.isArray(backupData.brands)) {
          for (const b of backupData.brands) await Brand.findOneAndUpdate({ _id: b._id }, b, { upsert: true });
        }
        if (Array.isArray(backupData.products)) {
          for (const p of backupData.products) await Product.findOneAndUpdate({ _id: p._id }, p, { upsert: true });
        }
        if (Array.isArray(backupData.blogs)) {
          for (const bl of backupData.blogs) await Blog.findOneAndUpdate({ _id: bl._id }, bl, { upsert: true });
        }
        console.log("✅ Sell-Phones auto-restore completed successfully!");
      }
    }
  } catch (err) {
    console.warn("⚠️ Auto-restore check encountered an issue:", err.message);
  }
};

// Start Server after DB Connection
const startServer = async () => {
  try {
    await connectToMongoDB();
    await checkAndAutoRestoreDB();
    await backfillBuyProductCodes();
    app.listen(PORT, () => {
      console.log(`🚀 SellYourPhone24 backend running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error(`❌ FAILED to start server: ${error.message}`);
    process.exit(1);
  }
};

startServer();

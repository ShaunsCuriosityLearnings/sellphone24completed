import { z } from "zod";

export type ProductImagesType = {
  frontView: string;
  sideView: string;
  backView: string;
};

export type StorageType = {
  size: string;
  priceBoost: number;
};

export type ProductType = {
  id: number | string;
  _id?: string;
  name: string;
  brand: string;
  category: string; // e.g. 'smartphones', 'tablets', 'watches'
  basePrice: number;
  storages: StorageType[];
  colors: string[]; // e.g. ["Black Titanium", "Natural Titanium", "White Titanium"]
  description: string;
  shortDescription: string;
  images: ProductImagesType;
  gallery?: string[];
  isPopular?: boolean;
  isLivePrice?: boolean;
  isHeroProduct?: boolean;
  slug?: string;
  useCustomConditions?: boolean;
  conditionOverrides?: ConditionRuleType[];
};

export type ProductsType = ProductType[];

export type CartItemType = {
  id: number | string;
  _id?: string;
  name: string;
  brand: string;
  category: string;
  basePrice: number;
  selectedStorage: string;
  selectedColor: string;
  selectedCondition: string;
  quantity: number;
  calculatedPrice: number;
  images: ProductImagesType;
  gallery?: string[];
  shortDescription: string;
};

export type CartItemsType = CartItemType[];

export const shippingFormSchema = z.object({
  name: z.string().min(1, "Full Name is required!"),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
  phone: z
    .string()
    .min(7, "Mobile number is too short!")
    .max(15, "Mobile number is too long!"),
  city: z.string().min(1, "Area / Location is required!"),
  building: z.string().min(1, "Building / Tower is required!"),
  apartment: z.string().optional(),
  additionalNotes: z.string().optional(),
  pickupOption: z.enum(["3_hours", "scheduled"]),
  pickupDate: z.string().min(1, "Pickup date is required!"),
  pickupTime: z.string().min(1, "Pickup time slot is required!"),
  address: z.string().optional(),
});

export type ShippingFormInputs = z.infer<typeof shippingFormSchema>;

export const PaymentFormSchema = z.object({
  paymentMethod: z.literal("cash"),
});

export type PaymentFormInputs = z.infer<typeof PaymentFormSchema>;

export type CartStoreStateType = {
  cart: CartItemsType;
  hasHydrated: boolean;
};

export type CartStoreActionsType = {
  addToCart: (product: CartItemType) => void;
  removeFromCart: (product: CartItemType) => void;
  clearCart: () => void;
};

export type BrandType = {
  id: number | string;
  _id?: string;
  name: string;
  slug: string;
  logo?: string;
  categories?: any[];
  isFeaturedOnFrontpage?: boolean;
  frontpageDisplayName?: string;
  frontpageImage?: string;
  displayOrder?: number;
};

export type CategoryType = {
  id: number | string;
  _id?: string;
  name: string;
  slug: string;
  description: string;
  image: string;
};

export type BlogType = {
  id: number | string;
  _id?: string;
  title: string;
  slug: string;
  desc: string;
  content: string;
  img: string;
  category: string;
  createdAt?: string;
  updatedAt?: string;
  author: string;
  views?: number;
  likes?: number;
};

export type TestimonialType = {
  id?: string;
  _id?: string;
  name: string;
  location?: string;
  avatar?: string;
  quote: string;
  rating?: number;
  isFeatured?: boolean;
  displayOrder?: number;
  createdAt?: string;
};

export type CommentType = {
  id: number;
  postId: number;
  author: string;
  content: string;
  createdAt: string;
};

export type SeoRankTrackingType = {
  keyword: string;
  position: number;
  checkedAt: string;
};

export type SeoPageConfigType = {
  _id?: string;
  slug: string;
  pageType: "service" | "model" | "location" | "hub";
  title?: string;
  metaDescription?: string;
  customH1?: string;
  customSubtitle?: string;
  customHeroImage?: string;
  heroImage?: string;
  customQuoteBadge?: string;
  customQuotePrice?: number;
  featuredProducts?: ProductType[];
  targetKeywords?: string[];
  seoScore?: number;
  rankTracking?: SeoRankTrackingType[];
  isActive?: boolean;
  updatedAt?: string;
  createdAt?: string;
};

export type BuyProductConditionType = string;
export type BuyProductStatusType = "draft" | "published" | "unavailable";

export type BuyInventoryUnitType = {
  internalId: string;
  srNo?: string;
  serialNumber?: string;
  imei?: string;
  batteryHealth?: string;
  condition?: string;
  storage?: string;
  color?: string;
  accessories?: string[];
  status?: "in_stock" | "reserved" | "sold";
  dateAdded?: string;
};

export type ConditionRuleType = {
  _id?: string;
  key: string;
  label: string;
  sublabel?: string;
  badge?: string;
  multiplier: number;
  desc?: string;
  roundingStep?: number;
  sortOrder?: number;
  isActive?: boolean;
};

export type BuyProductType = {
  id: string | number;
  _id?: string;
  productCode?: string;
  title: string;
  slug?: string;
  status?: BuyProductStatusType;
  brand: string;
  brandRef?: string | BrandType | any;
  model: string;
  originalProductRef?: string | any;
  category?: string;
  price: number;
  originalPrice: number;
  condition: BuyProductConditionType;
  isConditionVisible?: boolean;
  serialNumber?: string;
  serialNumbers?: string | string[];
  batteryHealth?: string;
  warranty?: string;
  storages: StorageType[];
  selectedStorage?: string;
  colors: string[];
  images: ProductImagesType;
  gallery?: string[];
  description?: string;
  features: string[];
  stock: number;
  inventoryUnits?: BuyInventoryUnitType[];
  isAvailable: boolean;
  isFeatured?: boolean;
  rating?: number;
  reviewCount?: number;
  seoMetadata?: {
    metaTitle?: string;
    metaDescription?: string;
    keywords?: string[];
  };
  createdAt?: string;
};

export type BuyCartItemType = {
  id: string | number;
  _id?: string;
  title: string;
  brand: string;
  model: string;
  price: number;
  originalPrice?: number;
  selectedStorage: string;
  selectedColor: string;
  condition: string;
  quantity: number;
  image: string;
  stock?: number;
  warranty?: string;
  batteryHealth?: string;
};

export type BuyOrderType = {
  _id: string;
  orderNumber: string;
  customerDetails: {
    name: string;
    email: string;
    phone: string;
    address: string;
    building?: string;
    apartment?: string;
    city: string;
    notes?: string;
  };
  items: BuyCartItemType[];
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  paymentMethod: "cod" | "card_on_delivery";
  paymentStatus: "unpaid" | "paid" | "refunded";
  orderStatus: "pending" | "confirmed" | "dispatched" | "delivered" | "cancelled";
  googleSheetsSync?: {
    isSynced: boolean;
    syncedAt?: string;
    error?: string;
    retryCount?: number;
  };
  createdAt: string;
  updatedAt?: string;
};


import mongoose from "mongoose";

export const DEFAULT_CONDITION_RULES = [
  {
    key: "flawless",
    label: "Flawless / Mint",
    sublabel: "Zero scratches or marks, 100% pristine",
    badge: "Best Price",
    multiplier: 1.0,
    desc: "Flawless screen & housing, battery health above 85%, all biometric sensors (Face ID / Fingerprint) & cameras fully operational.",
    roundingStep: 10,
    sortOrder: 1,
    isActive: true,
  },
  {
    key: "good",
    label: "Good Condition",
    sublabel: "Light hairline signs of everyday use",
    badge: "Popular",
    multiplier: 0.85,
    desc: "Clean screen with minor micro-scratches invisible when lit, light casing wear, full functionality and 80%+ battery health.",
    roundingStep: 10,
    sortOrder: 2,
    isActive: true,
  },
  {
    key: "fair",
    label: "Fair / Visible Wear",
    sublabel: "Noticeable scuffs, dents, or screen wear",
    badge: "Fair Value",
    multiplier: 0.70,
    desc: "Visible scratches, minor corner dings or scuffs on chassis. Screen display and touch digitizer work accurately without dead pixels.",
    roundingStep: 10,
    sortOrder: 3,
    isActive: true,
  },
  {
    key: "broken",
    label: "Broken / Cracked",
    sublabel: "Shattered display or cracked back glass",
    badge: "Salvage Rate",
    multiplier: 0.45,
    desc: "Cracked front glass, shattered rear panel, or battery replacement alert. Logic board and power must remain intact.",
    roundingStep: 10,
    sortOrder: 4,
    isActive: true,
  },
];

const conditionRuleSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    label: { type: String, required: true, trim: true },
    sublabel: { type: String, trim: true, default: "" },
    badge: { type: String, trim: true, default: "" },
    multiplier: { type: Number, required: true, min: 0.05, max: 2.0 },
    desc: { type: String, trim: true, default: "" },
    roundingStep: { type: Number, default: 10, min: 1 },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model("ConditionRule", conditionRuleSchema);


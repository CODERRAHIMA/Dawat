import mongoose, { Schema, model, models } from "mongoose";

// Menu Item Schema
const menuItemSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      required: true,
      trim: true,
    },

    image: {
      type: String,
      default: null,
    },
  },
  { _id: true }
);

// Package Schema
const packageSchema = new Schema(
  {
    businessId: {
      type: Schema.Types.ObjectId,
      ref: "Business",
      required: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    shortDescription: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      required: true,
      enum: [
        "Wedding",
        "Corporate",
        "Birthday",
        "BBQ",
        "Traditional",
        "Premium",
      ],
    },

    pricePerPerson: {
      type: Number,
      required: true,
      min: 0,
    },

    minGuests: {
      type: Number,
      required: true,
      min: 1,
    },

    maxGuests: {
      type: Number,
      default: null,
    },

    images: {
      type: [String],
      default: [],
    },

    menuItems: {
      type: [menuItemSchema],
      required: true,
    },

    additionalInfo: {
      type: [String],
      default: [],
    },

    currency: {
      type: String,
      default: "BDT",
    },

    status: {
      type: String,
      enum: ["DRAFT", "PUBLISHED"],
      default: "PUBLISHED",
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent model recompilation during development
const Package =
  models.Package || model("Package", packageSchema);

export default Package;

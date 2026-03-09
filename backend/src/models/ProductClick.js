import mongoose from "mongoose";

const { Schema, model } = mongoose;

const productClickSchema = new Schema(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      index: true,
    },
    productName: {
      type: String,
      required: true,
      trim: true,
    },
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      default: null,
      index: true,
    },
    categoryName: {
      type: String,
      default: null,
      trim: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },
    ipAddress: {
      type: String,
      required: true,
    },
    userAgent: {
      type: String,
      required: true,
    },
    referrer: {
      type: String,
      default: "Direct",
    },
    country: {
      type: String,
      default: null,
    },
    deviceType: {
      type: String,
      enum: ["mobile", "desktop"],
      required: true,
    },
  },
  {
    versionKey: false,
  },
);

productClickSchema.index({ productId: 1, timestamp: -1 });

export const ProductClick = model("ProductClick", productClickSchema);


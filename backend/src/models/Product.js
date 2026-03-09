import mongoose from "mongoose";

const { Schema, model } = mongoose;

const productSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    shortDescription: {
      type: String,
      required: true,
      trim: true,
      maxlength: 180,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 3000,
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: true,
      index: true,
    },
    image: {
      type: String,
      required: true,
    },
    imageAlt: {
      type: String,
      trim: true,
      default: "",
      maxlength: 120,
    },
    imageStoragePath: {
      type: String,
      default: null,
    },
    imageStorageProvider: {
      type: String,
      enum: ["local", "gcs", null],
      default: null,
    },
    redirectUrl: {
      type: String,
      required: true,
      trim: true,
    },
    clickCount: {
      type: Number,
      default: 0,
    },
    lastClickedAt: {
      type: Date,
      default: null,
    },
    isTrending: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

productSchema.index({
  name: "text",
  shortDescription: "text",
  description: "text",
});

export const Product = model("Product", productSchema);


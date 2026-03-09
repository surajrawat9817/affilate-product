import { z } from "zod";

import {
  getProductBySlug as getProductBySlugRecord,
  getRelatedProducts,
  getTrendingProducts as getTrendingProductRecords,
  listProducts as listProductRecords,
} from "../services/catalogService.js";
import { ApiError } from "../utils/apiError.js";
import { catchAsync } from "../utils/catchAsync.js";

const listProductsQuerySchema = z.object({
  search: z.string().trim().optional().default(""),
  category: z.string().trim().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(36).default(12),
  sort: z.enum(["newest", "popular", "name", "trending"]).default("newest"),
});

export const listProducts = catchAsync(async (req, res) => {
  const { search, category, page, limit, sort } = listProductsQuerySchema.parse(
    req.query,
  );
  const { total, products } = await listProductRecords({
    search,
    categorySlug: category,
    page,
    limit,
    sort,
  });
  const skip = (page - 1) * limit;

  res.json({
    success: true,
    data: products,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasNextPage: skip + products.length < total,
      hasPreviousPage: page > 1,
    },
  });
});

export const getTrendingProducts = catchAsync(async (req, res) => {
  const limit = Math.min(Number.parseInt(req.query.limit || "8", 10), 12);

  res.json({
    success: true,
    data: await getTrendingProductRecords(limit),
  });
});

export const getProductBySlug = catchAsync(async (req, res) => {
  const product = await getProductBySlugRecord(req.params.slug);

  if (!product) {
    throw new ApiError(404, "Product not found.");
  }

  const relatedProducts = await getRelatedProducts({
    categoryId: Number(product.category?.id),
    excludeProductId: Number(product.id),
    limit: 4,
  });

  res.json({
    success: true,
    data: {
      product,
      relatedProducts,
    },
  });
});

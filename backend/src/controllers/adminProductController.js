import { z } from "zod";

import {
  createProductRecord,
  deleteProductRecord,
  getCategoryById,
  getProductById,
  listAdminProducts as listAdminProductRecords,
  slugExistsForProduct,
  updateProductRecord,
} from "../services/catalogService.js";
import { deleteImage, uploadImage } from "../services/storageService.js";
import { ApiError } from "../utils/apiError.js";
import { catchAsync } from "../utils/catchAsync.js";
import { parseId } from "../utils/parseId.js";
import { createUniqueSlug } from "../utils/slugifyText.js";

const productPayloadSchema = z.object({
  name: z.string().trim().min(3, "Product name is required.").max(120),
  shortDescription: z
    .string()
    .trim()
    .min(10, "Short description must be at least 10 characters.")
    .max(180),
  description: z
    .string()
    .trim()
    .min(20, "Description must be at least 20 characters.")
    .max(3000),
  categoryId: z.string().trim().min(1, "Category is required."),
  redirectUrl: z.string().url("A valid redirect URL is required."),
  imageAlt: z.string().trim().max(120).optional().or(z.literal("")),
  imageUrl: z.string().trim().url().optional().or(z.literal("")),
  isTrending: z.string().optional(),
});

const adminListQuerySchema = z.object({
  search: z.string().trim().optional().default(""),
  category: z.string().trim().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

const parseTrendingFlag = (value) =>
  value === true || value === "true" || value === "1" || value === "on";

export const listAdminProducts = catchAsync(async (req, res) => {
  const { search, category, page, limit } = adminListQuerySchema.parse(req.query);
  const skip = (page - 1) * limit;
  const { total, products } = await listAdminProductRecords({
    search,
    categoryId: category,
    page,
    limit,
  });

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

export const getAdminProductById = catchAsync(async (req, res) => {
  const productId = parseId(req.params.productId, "product ID");
  const product = await getProductById(productId, true);

  if (!product) {
    throw new ApiError(404, "Product not found.");
  }

  res.json({
    success: true,
    data: product,
  });
});

export const createAdminProduct = catchAsync(async (req, res) => {
  const payload = productPayloadSchema.parse(req.body);
  const categoryId = parseId(payload.categoryId, "category ID");
  const category = await getCategoryById(categoryId);

  if (!category) {
    throw new ApiError(400, "Selected category does not exist.");
  }

  if (!req.file && !payload.imageUrl) {
    throw new ApiError(400, "Product image is required.");
  }

  const imageData = req.file
    ? await uploadImage({
        buffer: req.file.buffer,
        mimetype: req.file.mimetype,
        originalname: req.file.originalname,
      })
    : {
        image: payload.imageUrl,
        storagePath: null,
        storageProvider: null,
      };

  const product = await createProductRecord({
    name: payload.name,
    slug: await createUniqueSlug({
      exists: slugExistsForProduct,
      value: payload.name,
    }),
    shortDescription: payload.shortDescription,
    description: payload.description,
    categoryId,
    redirectUrl: payload.redirectUrl,
    image: imageData.image,
    imageAlt: payload.imageAlt || payload.name,
    imageStoragePath: imageData.storagePath,
    imageStorageProvider: imageData.storageProvider,
    isTrending: parseTrendingFlag(payload.isTrending),
  });

  res.status(201).json({
    success: true,
    data: product,
  });
});

export const updateAdminProduct = catchAsync(async (req, res) => {
  const payload = productPayloadSchema.parse(req.body);
  const productId = parseId(req.params.productId, "product ID");
  const product = await getProductById(productId, true);

  if (!product) {
    throw new ApiError(404, "Product not found.");
  }

  const categoryId = parseId(payload.categoryId, "category ID");
  const category = await getCategoryById(categoryId);

  if (!category) {
    throw new ApiError(400, "Selected category does not exist.");
  }

  let imageData = {
    image: product.image,
    storagePath: product.imageStoragePath || null,
    storageProvider: product.imageStorageProvider || null,
  };

  if (req.file) {
    await deleteImage({
      storageProvider: product.imageStorageProvider || null,
      storagePath: product.imageStoragePath || null,
    });

    imageData = await uploadImage({
      buffer: req.file.buffer,
      mimetype: req.file.mimetype,
      originalname: req.file.originalname,
    });
  } else if (payload.imageUrl && payload.imageUrl !== product.image) {
    await deleteImage({
      storageProvider: product.imageStorageProvider || null,
      storagePath: product.imageStoragePath || null,
    });

    imageData = {
      image: payload.imageUrl,
      storagePath: null,
      storageProvider: null,
    };
  }

  const updatedProduct = await updateProductRecord(productId, {
    name: payload.name,
    slug: await createUniqueSlug({
      exists: slugExistsForProduct,
      currentId: productId,
      value: payload.name,
    }),
    shortDescription: payload.shortDescription,
    description: payload.description,
    categoryId,
    redirectUrl: payload.redirectUrl,
    image: imageData.image,
    imageAlt: payload.imageAlt || payload.name,
    imageStoragePath: imageData.storagePath,
    imageStorageProvider: imageData.storageProvider,
    isTrending: parseTrendingFlag(payload.isTrending),
  });

  res.json({
    success: true,
    data: updatedProduct,
  });
});

export const deleteAdminProduct = catchAsync(async (req, res) => {
  const productId = parseId(req.params.productId, "product ID");
  const product = await deleteProductRecord(productId);

  if (!product) {
    throw new ApiError(404, "Product not found.");
  }

  await deleteImage({
    storageProvider: product.imageStorageProvider || null,
    storagePath: product.imageStoragePath || null,
  });

  res.json({
    success: true,
    data: {
      id: product.id,
    },
  });
});

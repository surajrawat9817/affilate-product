import { z } from "zod";

import {
  countProductsByCategory,
  createCategoryRecord,
  deleteCategoryRecord,
  getCategoryById,
  listCategoriesWithCounts,
  slugExistsForCategory,
  updateCategoryRecord,
} from "../services/catalogService.js";
import { ApiError } from "../utils/apiError.js";
import { catchAsync } from "../utils/catchAsync.js";
import { parseId } from "../utils/parseId.js";
import { createUniqueSlug } from "../utils/slugifyText.js";

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Category name is required.").max(60),
});

export const listCategories = catchAsync(async (_req, res) => {
  res.json({
    success: true,
    data: await listCategoriesWithCounts(),
  });
});

export const createCategory = catchAsync(async (req, res) => {
  const slug = await createUniqueSlug({
    exists: slugExistsForCategory,
    value: req.body.name,
  });

  const category = await createCategoryRecord({
    name: req.body.name,
    slug,
  });

  res.status(201).json({
    success: true,
    data: category,
  });
});

export const updateCategory = catchAsync(async (req, res) => {
  const categoryId = parseId(req.params.categoryId, "category ID");
  const category = await getCategoryById(categoryId);

  if (!category) {
    throw new ApiError(404, "Category not found.");
  }

  const slug = await createUniqueSlug({
    exists: slugExistsForCategory,
    value: req.body.name,
    currentId: categoryId,
  });
  const updatedCategory = await updateCategoryRecord(categoryId, {
    name: req.body.name,
    slug,
  });
  const productCount = await countProductsByCategory(categoryId);

  res.json({
    success: true,
    data: {
      ...updatedCategory,
      productCount,
    },
  });
});

export const deleteCategory = catchAsync(async (req, res) => {
  const categoryId = parseId(req.params.categoryId, "category ID");
  const category = await getCategoryById(categoryId);

  if (!category) {
    throw new ApiError(404, "Category not found.");
  }

  const hasProducts = (await countProductsByCategory(categoryId)) > 0;

  if (hasProducts) {
    throw new ApiError(
      409,
      "Category is still assigned to products and cannot be deleted.",
    );
  }

  await deleteCategoryRecord(categoryId);

  res.json({
    success: true,
    data: {
      id: category.id,
    },
  });
});

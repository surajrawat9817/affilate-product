import { Router } from "express";

import {
  categorySchema,
  createCategory,
  deleteCategory,
  listCategories,
  updateCategory,
} from "../controllers/categoryController.js";
import { requireAdmin } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";

export const categoryRoutes = Router();

categoryRoutes.get("/", listCategories);
categoryRoutes.post("/", requireAdmin, validate(categorySchema), createCategory);
categoryRoutes.put("/:categoryId", requireAdmin, validate(categorySchema), updateCategory);
categoryRoutes.delete("/:categoryId", requireAdmin, deleteCategory);


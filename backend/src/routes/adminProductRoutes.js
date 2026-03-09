import { Router } from "express";

import {
  createAdminProduct,
  deleteAdminProduct,
  getAdminProductById,
  listAdminProducts,
  updateAdminProduct,
} from "../controllers/adminProductController.js";
import { requireAdmin } from "../middleware/authMiddleware.js";
import { imageUpload } from "../middleware/uploadMiddleware.js";

export const adminProductRoutes = Router();

adminProductRoutes.use(requireAdmin);
adminProductRoutes.get("/", listAdminProducts);
adminProductRoutes.get("/:productId", getAdminProductById);
adminProductRoutes.post("/", imageUpload.single("image"), createAdminProduct);
adminProductRoutes.put("/:productId", imageUpload.single("image"), updateAdminProduct);
adminProductRoutes.delete("/:productId", deleteAdminProduct);


import { Router } from "express";

import {
  getProductBySlug,
  getTrendingProducts,
  listProducts,
} from "../controllers/productController.js";

export const productRoutes = Router();

productRoutes.get("/", listProducts);
productRoutes.get("/trending", getTrendingProducts);
productRoutes.get("/:slug", getProductBySlug);


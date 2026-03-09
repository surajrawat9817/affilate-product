import { Router } from "express";

import {
  getAnalyticsForProduct,
  getCategoryPerformanceAnalytics,
  getDailyClickAnalytics,
  getDashboardAnalytics,
  getHeatmapAnalytics,
  getMonthlyClickAnalytics,
  getTopProductAnalytics,
  getTotalClicks,
} from "../controllers/analyticsController.js";
import { requireAdmin } from "../middleware/authMiddleware.js";

export const analyticsRoutes = Router();

analyticsRoutes.use(requireAdmin);
analyticsRoutes.get("/dashboard", getDashboardAnalytics);
analyticsRoutes.get("/total-clicks", getTotalClicks);
analyticsRoutes.get("/product/:productId", getAnalyticsForProduct);
analyticsRoutes.get("/top-products", getTopProductAnalytics);
analyticsRoutes.get("/daily-clicks", getDailyClickAnalytics);
analyticsRoutes.get("/monthly-clicks", getMonthlyClickAnalytics);
analyticsRoutes.get("/category-performance", getCategoryPerformanceAnalytics);
analyticsRoutes.get("/heatmap", getHeatmapAnalytics);


import { z } from "zod";

import {
  getCategoryPerformance,
  getClickHeatmap,
  getDailyClicks,
  getDashboardSnapshot,
  getMonthlyClicks,
  getProductAnalytics,
  getTopProducts,
  getTotalClickStats,
} from "../services/analyticsService.js";
import { ApiError } from "../utils/apiError.js";
import { catchAsync } from "../utils/catchAsync.js";

const analyticsQuerySchema = z.object({
  days: z.coerce.number().int().min(1).max(365).default(30),
  months: z.coerce.number().int().min(1).max(24).default(12),
  limit: z.coerce.number().int().min(1).max(25).default(10),
});

export const getTotalClicks = catchAsync(async (_req, res) => {
  const totals = await getTotalClickStats();

  res.json({
    success: true,
    data: totals,
  });
});

export const getAnalyticsForProduct = catchAsync(async (req, res) => {
  const { days } = analyticsQuerySchema.parse(req.query);
  const analytics = await getProductAnalytics(req.params.productId, days);

  if (!analytics.product) {
    throw new ApiError(404, "Product not found.");
  }

  res.json({
    success: true,
    data: analytics,
  });
});

export const getTopProductAnalytics = catchAsync(async (req, res) => {
  const { limit } = analyticsQuerySchema.parse(req.query);
  const topProducts = await getTopProducts(limit);

  res.json({
    success: true,
    data: topProducts.map((item) => ({
      productId: item.id,
      productName: item.productName,
      categoryName: item.categoryName,
      clicks: item.clicks,
      lastClickAt: item.lastClickAt,
    })),
  });
});

export const getDailyClickAnalytics = catchAsync(async (req, res) => {
  const { days } = analyticsQuerySchema.parse(req.query);
  const dailyClicks = await getDailyClicks(days);

  res.json({
    success: true,
    data: dailyClicks,
  });
});

export const getMonthlyClickAnalytics = catchAsync(async (req, res) => {
  const { months } = analyticsQuerySchema.parse(req.query);
  const monthlyClicks = await getMonthlyClicks(months);

  res.json({
    success: true,
    data: monthlyClicks,
  });
});

export const getCategoryPerformanceAnalytics = catchAsync(async (_req, res) => {
  const categoryPerformance = await getCategoryPerformance();

  res.json({
    success: true,
    data: categoryPerformance,
  });
});

export const getHeatmapAnalytics = catchAsync(async (req, res) => {
  const { days } = analyticsQuerySchema.parse(req.query);
  const heatmap = await getClickHeatmap(days);

  res.json({
    success: true,
    data: heatmap,
  });
});

export const getDashboardAnalytics = catchAsync(async (_req, res) => {
  const dashboard = await getDashboardSnapshot();

  res.json({
    success: true,
    data: dashboard,
  });
});

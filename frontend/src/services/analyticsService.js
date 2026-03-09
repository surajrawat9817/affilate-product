import { api } from "./api.js";

export const analyticsService = {
  async getDashboard() {
    const response = await api.get("/api/analytics/dashboard");
    return response.data;
  },
  async getTotalClicks() {
    const response = await api.get("/api/analytics/total-clicks");
    return response.data;
  },
  async getTopProducts(limit = 10) {
    const response = await api.get("/api/analytics/top-products", {
      params: { limit },
    });
    return response.data;
  },
  async getDailyClicks(days = 30) {
    const response = await api.get("/api/analytics/daily-clicks", {
      params: { days },
    });
    return response.data;
  },
  async getMonthlyClicks(months = 12) {
    const response = await api.get("/api/analytics/monthly-clicks", {
      params: { months },
    });
    return response.data;
  },
  async getCategoryPerformance() {
    const response = await api.get("/api/analytics/category-performance");
    return response.data;
  },
  async getHeatmap(days = 30) {
    const response = await api.get("/api/analytics/heatmap", {
      params: { days },
    });
    return response.data;
  },
  async getProductAnalytics(productId, days = 30) {
    const response = await api.get(`/api/analytics/product/${productId}`, {
      params: { days },
    });
    return response.data;
  },
};


import { api } from "./api.js";

export const productService = {
  async getProducts(params = {}) {
    const response = await api.get("/api/products", { params });
    return response.data;
  },
  async getTrendingProducts(limit = 8) {
    const response = await api.get("/api/products/trending", {
      params: { limit },
    });
    return response.data;
  },
  async getProductBySlug(slug) {
    const response = await api.get(`/api/products/${slug}`);
    return response.data;
  },
  async getAdminProducts(params = {}) {
    const response = await api.get("/api/admin/products", { params });
    return response.data;
  },
  async createProduct(formData) {
    const response = await api.post("/api/admin/products", formData);
    return response.data;
  },
  async updateProduct(productId, formData) {
    const response = await api.put(`/api/admin/products/${productId}`, formData);
    return response.data;
  },
  async deleteProduct(productId) {
    const response = await api.delete(`/api/admin/products/${productId}`);
    return response.data;
  },
};


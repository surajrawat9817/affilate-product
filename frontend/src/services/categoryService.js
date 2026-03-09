import { api } from "./api.js";

export const categoryService = {
  async getCategories() {
    const response = await api.get("/api/categories");
    return response.data;
  },
  async createCategory(payload) {
    const response = await api.post("/api/categories", payload);
    return response.data;
  },
};

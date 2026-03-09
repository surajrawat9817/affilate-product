import { api } from "./api.js";

export const authService = {
  async login(payload) {
    const response = await api.post("/api/auth/login", payload);
    return response.data;
  },
  async getCurrentAdmin() {
    const response = await api.get("/api/auth/me");
    return response.data;
  },
};


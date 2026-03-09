import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    host: "0.0.0.0",
    port: 5173,
    allowedHosts: ["localhost", "127.0.0.1", ".trycloudflare.com"],
    proxy: {
      "/api": "http://localhost:8080",
      "/redirect": "http://localhost:8080",
      "/uploads": "http://localhost:8080",
    },
  },
});

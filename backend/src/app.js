import compression from "compression";
import cors from "cors";
import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import morgan from "morgan";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { env, allowedOrigins } from "./config/env.js";
import { errorHandler, notFoundHandler } from "./middleware/errorMiddleware.js";
import { adminProductRoutes } from "./routes/adminProductRoutes.js";
import { analyticsRoutes } from "./routes/analyticsRoutes.js";
import { authRoutes } from "./routes/authRoutes.js";
import { categoryRoutes } from "./routes/categoryRoutes.js";
import { productRoutes } from "./routes/productRoutes.js";
import { redirectRoutes } from "./routes/redirectRoutes.js";

const backendRoot = fileURLToPath(new URL("../", import.meta.url));
const uploadsPath = path.resolve(backendRoot, env.uploadsDir);
const localOriginPattern = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const cloudflareTunnelOriginPattern =
  /^https?:\/\/([a-z0-9-]+\.)?trycloudflare\.com(:\d+)?$/i;

const isAllowedOrigin = (origin) => {
  if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
    return true;
  }

  if (env.nodeEnv !== "production" && localOriginPattern.test(origin)) {
    return true;
  }

  if (cloudflareTunnelOriginPattern.test(origin)) {
    return true;
  }

  return false;
};

export const app = express();

app.set("trust proxy", 1);

app.use(
  cors({
    origin(origin, callback) {
      if (isAllowedOrigin(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error(`Not allowed by CORS: ${origin}`));
    },
    credentials: true,
  }),
);

app.use(
  helmet({
    crossOriginResourcePolicy: false,
  }),
);
app.use(compression());
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan(env.nodeEnv === "production" ? "combined" : "dev"));
app.use("/uploads", express.static(uploadsPath, { maxAge: "30d" }));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
});

app.use("/api/auth", authLimiter);
app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/admin/products", adminProductRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/redirect", redirectRoutes);

app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    data: {
      status: "ok",
      environment: env.nodeEnv,
    },
  });
});

app.use(notFoundHandler);
app.use(errorHandler);

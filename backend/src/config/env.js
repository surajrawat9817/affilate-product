const parseOrigins = (value) =>
  value
    ? value
        .split(",")
        .map((origin) => origin.trim())
        .filter(Boolean)
    : [];

const port = Number.parseInt(process.env.PORT || "8080", 10);

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port,
  databaseUrl: process.env.DATABASE_URL || "",
  databaseSsl: process.env.DATABASE_SSL === "true",
  cloudSqlConnectionName: process.env.CLOUD_SQL_CONNECTION_NAME || "",
  databaseHost:
    process.env.DB_HOST ||
    (process.env.CLOUD_SQL_CONNECTION_NAME
      ? `/cloudsql/${process.env.CLOUD_SQL_CONNECTION_NAME}`
      : "127.0.0.1"),
  databasePort: Number.parseInt(process.env.DB_PORT || "5432", 10),
  databaseName: process.env.DB_NAME || "affiliate_product_platform",
  databaseUser: process.env.DB_USER || "postgres",
  databasePassword: process.env.DB_PASSWORD || "postgres",
  jwtSecret: process.env.JWT_SECRET || "replace-me-in-production",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  frontendUrl: process.env.FRONTEND_URL || "http://localhost:5173",
  backendUrl: process.env.BACKEND_URL || `http://localhost:${port}`,
  corsOrigins: parseOrigins(process.env.CORS_ORIGINS),
  uploadsDir: process.env.LOCAL_UPLOADS_DIR || "uploads",
  adminId: process.env.ADMIN_ID || "admin",
  adminPassword: process.env.ADMIN_PASSWORD || "ChangeMe123!",
  gcsProjectId: process.env.GCS_PROJECT_ID || "",
  gcsBucket: process.env.GCS_BUCKET || "",
  gcsPublicBaseUrl: process.env.GCS_PUBLIC_BASE_URL || "",
};

export const allowedOrigins = [
  env.frontendUrl,
  ...env.corsOrigins,
].filter(Boolean);

export const schemaSql = `
CREATE TABLE IF NOT EXISTS categories (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(60) NOT NULL UNIQUE,
  slug VARCHAR(80) NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS products (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  slug VARCHAR(160) NOT NULL UNIQUE,
  short_description VARCHAR(180) NOT NULL,
  description TEXT NOT NULL,
  category_id BIGINT NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  image TEXT NOT NULL,
  image_alt VARCHAR(120) NOT NULL DEFAULT '',
  image_storage_path TEXT,
  image_storage_provider VARCHAR(20),
  redirect_url TEXT NOT NULL,
  click_count INTEGER NOT NULL DEFAULT 0,
  last_clicked_at TIMESTAMPTZ,
  is_trending BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_category_id ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_click_count ON products(click_count DESC);
CREATE INDEX IF NOT EXISTS idx_products_is_trending ON products(is_trending);

CREATE TABLE IF NOT EXISTS admin_users (
  id BIGSERIAL PRIMARY KEY,
  admin_id VARCHAR(60) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS product_clicks (
  id BIGSERIAL PRIMARY KEY,
  product_id BIGINT NOT NULL,
  product_name VARCHAR(120) NOT NULL,
  category_id BIGINT,
  category_name VARCHAR(60),
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ip_address TEXT NOT NULL,
  user_agent TEXT NOT NULL,
  referrer TEXT NOT NULL DEFAULT 'Direct',
  country VARCHAR(60),
  device_type VARCHAR(20) NOT NULL CHECK (device_type IN ('mobile', 'desktop'))
);

CREATE INDEX IF NOT EXISTS idx_product_clicks_product_time
  ON product_clicks(product_id, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_product_clicks_timestamp
  ON product_clicks(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_product_clicks_category_name
  ON product_clicks(category_name);
`;


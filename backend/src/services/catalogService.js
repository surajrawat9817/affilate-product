import { query } from "../config/db.js";

const productSelect = `
  p.id,
  p.name,
  p.slug,
  p.short_description AS "shortDescription",
  p.description,
  p.image,
  p.image_alt AS "imageAlt",
  p.image_storage_path AS "imageStoragePath",
  p.image_storage_provider AS "imageStorageProvider",
  p.redirect_url AS "redirectUrl",
  p.click_count AS "clickCount",
  p.is_trending AS "isTrending",
  p.created_at AS "createdAt",
  p.updated_at AS "updatedAt",
  p.last_clicked_at AS "lastClickedAt",
  c.id AS "categoryId",
  c.name AS "categoryName",
  c.slug AS "categorySlug"
`;

const productFrom = `
  FROM products p
  JOIN categories c ON c.id = p.category_id
`;

const mapCategoryRow = (row) => ({
  id: String(row.id),
  name: row.name,
  slug: row.slug,
  productCount: Number(row.productCount || 0),
  createdAt: row.createdAt,
  updatedAt: row.updatedAt,
});

const mapProductRow = (row, includeAdminFields = false) => ({
  id: String(row.id),
  name: row.name,
  slug: row.slug,
  shortDescription: row.shortDescription,
  description: row.description,
  image: row.image,
  imageAlt: row.imageAlt,
  clickCount: Number(row.clickCount || 0),
  isTrending: Boolean(row.isTrending),
  createdAt: row.createdAt,
  updatedAt: row.updatedAt,
  lastClickedAt: row.lastClickedAt,
  category: row.categoryId
    ? {
        id: String(row.categoryId),
        name: row.categoryName,
        slug: row.categorySlug,
      }
    : null,
  ...(includeAdminFields
    ? {
        redirectUrl: row.redirectUrl,
        imageStoragePath: row.imageStoragePath,
        imageStorageProvider: row.imageStorageProvider,
      }
    : {}),
});

const buildSearchClause = (columns, search, params) => {
  if (!search) {
    return "";
  }

  params.push(`%${search}%`);
  const placeholder = `$${params.length}`;
  return `(${columns.map((column) => `${column} ILIKE ${placeholder}`).join(" OR ")})`;
};

const buildProductFilters = ({
  search = "",
  categorySlug,
  categoryId,
  trendingOnly = false,
}) => {
  const params = [];
  const clauses = [];

  const searchClause = buildSearchClause(
    ["p.name", "p.short_description", "p.description"],
    search,
    params,
  );

  if (searchClause) {
    clauses.push(searchClause);
  }

  if (categorySlug) {
    params.push(categorySlug);
    clauses.push(`c.slug = $${params.length}`);
  }

  if (categoryId) {
    params.push(categoryId);
    clauses.push(`p.category_id = $${params.length}`);
  }

  if (trendingOnly) {
    clauses.push("p.is_trending = TRUE");
  }

  return {
    params,
    whereSql: clauses.length ? `WHERE ${clauses.join(" AND ")}` : "",
  };
};

export const listCategoriesWithCounts = async () => {
  const { rows } = await query(
    `
      SELECT
        c.id,
        c.name,
        c.slug,
        c.created_at AS "createdAt",
        c.updated_at AS "updatedAt",
        COUNT(p.id) AS "productCount"
      FROM categories c
      LEFT JOIN products p ON p.category_id = c.id
      GROUP BY c.id
      ORDER BY c.name ASC
    `,
  );

  return rows.map(mapCategoryRow);
};

export const getCategoryById = async (id) => {
  const { rows } = await query(
    `
      SELECT
        id,
        name,
        slug,
        created_at AS "createdAt",
        updated_at AS "updatedAt"
      FROM categories
      WHERE id = $1
    `,
    [id],
  );

  return rows[0] || null;
};

export const getCategoryBySlug = async (slug) => {
  const { rows } = await query(
    `
      SELECT
        id,
        name,
        slug,
        created_at AS "createdAt",
        updated_at AS "updatedAt"
      FROM categories
      WHERE slug = $1
    `,
    [slug],
  );

  return rows[0] || null;
};

export const getCategoryByName = async (name) => {
  const { rows } = await query(
    `
      SELECT
        id,
        name,
        slug,
        created_at AS "createdAt",
        updated_at AS "updatedAt"
      FROM categories
      WHERE LOWER(name) = LOWER($1)
    `,
    [name],
  );

  return rows[0] || null;
};

export const slugExistsForCategory = async (slug, currentId = null) => {
  const { rowCount } = await query(
    `
      SELECT 1
      FROM categories
      WHERE slug = $1
        AND ($2::bigint IS NULL OR id <> $2)
      LIMIT 1
    `,
    [slug, currentId],
  );

  return rowCount > 0;
};

export const slugExistsForProduct = async (slug, currentId = null) => {
  const { rowCount } = await query(
    `
      SELECT 1
      FROM products
      WHERE slug = $1
        AND ($2::bigint IS NULL OR id <> $2)
      LIMIT 1
    `,
    [slug, currentId],
  );

  return rowCount > 0;
};

export const createCategoryRecord = async ({ name, slug }) => {
  const { rows } = await query(
    `
      INSERT INTO categories (name, slug, created_at, updated_at)
      VALUES ($1, $2, NOW(), NOW())
      RETURNING
        id,
        name,
        slug,
        created_at AS "createdAt",
        updated_at AS "updatedAt"
    `,
    [name, slug],
  );

  return mapCategoryRow({ ...rows[0], productCount: 0 });
};

export const updateCategoryRecord = async (id, { name, slug }) => {
  const { rows } = await query(
    `
      UPDATE categories
      SET name = $2,
          slug = $3,
          updated_at = NOW()
      WHERE id = $1
      RETURNING
        id,
        name,
        slug,
        created_at AS "createdAt",
        updated_at AS "updatedAt"
    `,
    [id, name, slug],
  );

  return rows[0] || null;
};

export const deleteCategoryRecord = async (id) => {
  const { rowCount } = await query("DELETE FROM categories WHERE id = $1", [id]);
  return rowCount > 0;
};

export const countProductsByCategory = async (categoryId) => {
  const { rows } = await query(
    "SELECT COUNT(*) AS total FROM products WHERE category_id = $1",
    [categoryId],
  );

  return Number(rows[0]?.total || 0);
};

export const listProducts = async ({ search, categorySlug, page, limit, sort }) => {
  const { params, whereSql } = buildProductFilters({
    search,
    categorySlug,
    trendingOnly: sort === "trending",
  });

  const sortSqlMap = {
    newest: "p.created_at DESC",
    popular: "p.click_count DESC, p.created_at DESC",
    name: "p.name ASC",
    trending: "p.click_count DESC, p.created_at DESC",
  };
  const sortSql = sortSqlMap[sort] || sortSqlMap.newest;
  const offset = (page - 1) * limit;

  const [{ rows: countRows }, { rows }] = await Promise.all([
    query(`SELECT COUNT(*) AS total ${productFrom} ${whereSql}`, params),
    query(
      `
        SELECT ${productSelect}
        ${productFrom}
        ${whereSql}
        ORDER BY ${sortSql}
        LIMIT $${params.length + 1}
        OFFSET $${params.length + 2}
      `,
      [...params, limit, offset],
    ),
  ]);

  return {
    total: Number(countRows[0]?.total || 0),
    products: rows.map((row) => mapProductRow(row)),
  };
};

export const listAdminProducts = async ({ search, categoryId, page, limit }) => {
  const { params, whereSql } = buildProductFilters({
    search,
    categoryId: categoryId ? Number(categoryId) : undefined,
  });
  const offset = (page - 1) * limit;

  const [{ rows: countRows }, { rows }] = await Promise.all([
    query(`SELECT COUNT(*) AS total ${productFrom} ${whereSql}`, params),
    query(
      `
        SELECT ${productSelect}
        ${productFrom}
        ${whereSql}
        ORDER BY p.created_at DESC
        LIMIT $${params.length + 1}
        OFFSET $${params.length + 2}
      `,
      [...params, limit, offset],
    ),
  ]);

  return {
    total: Number(countRows[0]?.total || 0),
    products: rows.map((row) => mapProductRow(row, true)),
  };
};

export const getProductById = async (id, includeAdminFields = false) => {
  const { rows } = await query(
    `
      SELECT ${productSelect}
      ${productFrom}
      WHERE p.id = $1
    `,
    [id],
  );

  return rows[0] ? mapProductRow(rows[0], includeAdminFields) : null;
};

export const getProductBySlug = async (slug) => {
  const { rows } = await query(
    `
      SELECT ${productSelect}
      ${productFrom}
      WHERE p.slug = $1
    `,
    [slug],
  );

  return rows[0] ? mapProductRow(rows[0]) : null;
};

export const getTrendingProducts = async (limit) => {
  let { rows } = await query(
    `
      SELECT ${productSelect}
      ${productFrom}
      WHERE p.is_trending = TRUE
      ORDER BY p.click_count DESC, p.created_at DESC
      LIMIT $1
    `,
    [limit],
  );

  if (rows.length === 0) {
    ({ rows } = await query(
      `
        SELECT ${productSelect}
        ${productFrom}
        ORDER BY p.click_count DESC, p.created_at DESC
        LIMIT $1
      `,
      [limit],
    ));
  }

  return rows.map((row) => mapProductRow(row));
};

export const getRelatedProducts = async ({ categoryId, excludeProductId, limit = 4 }) => {
  const { rows } = await query(
    `
      SELECT ${productSelect}
      ${productFrom}
      WHERE p.category_id = $1
        AND p.id <> $2
      ORDER BY p.click_count DESC, p.created_at DESC
      LIMIT $3
    `,
    [categoryId, excludeProductId, limit],
  );

  return rows.map((row) => mapProductRow(row));
};

export const createProductRecord = async ({
  name,
  slug,
  shortDescription,
  description,
  categoryId,
  image,
  imageAlt,
  imageStoragePath,
  imageStorageProvider,
  redirectUrl,
  isTrending,
}) => {
  const { rows } = await query(
    `
      INSERT INTO products (
        name,
        slug,
        short_description,
        description,
        category_id,
        image,
        image_alt,
        image_storage_path,
        image_storage_provider,
        redirect_url,
        is_trending,
        created_at,
        updated_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, NOW(), NOW())
      RETURNING id
    `,
    [
      name,
      slug,
      shortDescription,
      description,
      categoryId,
      image,
      imageAlt,
      imageStoragePath,
      imageStorageProvider,
      redirectUrl,
      isTrending,
    ],
  );

  return getProductById(rows[0].id, true);
};

export const updateProductRecord = async (
  id,
  {
    name,
    slug,
    shortDescription,
    description,
    categoryId,
    image,
    imageAlt,
    imageStoragePath,
    imageStorageProvider,
    redirectUrl,
    isTrending,
  },
) => {
  const { rowCount } = await query(
    `
      UPDATE products
      SET name = $2,
          slug = $3,
          short_description = $4,
          description = $5,
          category_id = $6,
          image = $7,
          image_alt = $8,
          image_storage_path = $9,
          image_storage_provider = $10,
          redirect_url = $11,
          is_trending = $12,
          updated_at = NOW()
      WHERE id = $1
    `,
    [
      id,
      name,
      slug,
      shortDescription,
      description,
      categoryId,
      image,
      imageAlt,
      imageStoragePath,
      imageStorageProvider,
      redirectUrl,
      isTrending,
    ],
  );

  if (rowCount === 0) {
    return null;
  }

  return getProductById(id, true);
};

export const deleteProductRecord = async (id) => {
  const product = await getProductById(id, true);

  if (!product) {
    return null;
  }

  await query("DELETE FROM products WHERE id = $1", [id]);
  return product;
};

export const createProductClickRecord = async ({
  productId,
  productName,
  categoryId,
  categoryName,
  timestamp,
  ipAddress,
  userAgent,
  referrer,
  country,
  deviceType,
}) =>
  query(
    `
      INSERT INTO product_clicks (
        product_id,
        product_name,
        category_id,
        category_name,
        timestamp,
        ip_address,
        user_agent,
        referrer,
        country,
        device_type
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
    `,
    [
      productId,
      productName,
      categoryId,
      categoryName,
      timestamp,
      ipAddress,
      userAgent,
      referrer,
      country,
      deviceType,
    ],
  );

export const incrementProductClickCount = async (productId, timestamp) =>
  query(
    `
      UPDATE products
      SET click_count = click_count + 1,
          last_clicked_at = $2,
          updated_at = NOW()
      WHERE id = $1
    `,
    [productId, timestamp],
  );

export const countProducts = async () => {
  const { rows } = await query("SELECT COUNT(*) AS total FROM products");
  return Number(rows[0]?.total || 0);
};


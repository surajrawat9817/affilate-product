import { query } from "../config/db.js";
import { getProductById } from "./catalogService.js";

const toDateString = (date) => date.toISOString().slice(0, 10);

const startOfDay = (date = new Date()) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

const startOfMonth = (date = new Date()) =>
  new Date(date.getFullYear(), date.getMonth(), 1);

const buildDailySeries = (rows, days) => {
  const today = startOfDay();
  const start = new Date(today);
  start.setDate(start.getDate() - (days - 1));

  const countMap = new Map(rows.map((item) => [item.date, Number(item.clicks)]));

  return Array.from({ length: days }).map((_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    const key = toDateString(date);

    return {
      date: key,
      clicks: countMap.get(key) || 0,
    };
  });
};

const buildMonthlySeries = (rows, months) => {
  const current = startOfMonth();
  const seed = new Date(current);
  seed.setMonth(seed.getMonth() - (months - 1));

  const countMap = new Map(rows.map((item) => [item.month, Number(item.clicks)]));

  return Array.from({ length: months }).map((_, index) => {
    const value = new Date(seed);
    value.setMonth(seed.getMonth() + index);
    const key = `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, "0")}`;

    return {
      month: key,
      clicks: countMap.get(key) || 0,
    };
  });
};

export const getTotalClickStats = async () => {
  const { rows } = await query(`
    SELECT
      (SELECT COUNT(*) FROM product_clicks) AS "totalClicks",
      (SELECT COUNT(*) FROM product_clicks WHERE timestamp >= CURRENT_DATE) AS "clicksToday",
      (SELECT COUNT(*) FROM product_clicks WHERE timestamp >= date_trunc('month', NOW())) AS "clicksThisMonth",
      (SELECT COUNT(*) FROM products) AS "totalProducts",
      (SELECT COUNT(*) FROM categories) AS "totalCategories"
  `);

  return rows[0];
};

export const getTopProducts = async (limit = 10) => {
  const { rows } = await query(
    `
      SELECT
        product_id AS id,
        product_name AS "productName",
        category_name AS "categoryName",
        COUNT(*) AS clicks,
        MAX(timestamp) AS "lastClickAt"
      FROM product_clicks
      GROUP BY product_id, product_name, category_name
      ORDER BY clicks DESC, "lastClickAt" DESC
      LIMIT $1
    `,
    [limit],
  );

  return rows.map((row) => ({
    id: String(row.id),
    productName: row.productName,
    categoryName: row.categoryName,
    clicks: Number(row.clicks),
    lastClickAt: row.lastClickAt,
  }));
};

export const getDailyClicks = async (days = 30) => {
  const start = startOfDay();
  start.setDate(start.getDate() - (days - 1));

  const { rows } = await query(
    `
      SELECT
        TO_CHAR(timestamp::date, 'YYYY-MM-DD') AS date,
        COUNT(*) AS clicks
      FROM product_clicks
      WHERE timestamp >= $1
      GROUP BY timestamp::date
      ORDER BY timestamp::date
    `,
    [start],
  );

  return buildDailySeries(rows, days);
};

export const getMonthlyClicks = async (months = 12) => {
  const start = startOfMonth();
  start.setMonth(start.getMonth() - (months - 1));

  const { rows } = await query(
    `
      SELECT
        TO_CHAR(date_trunc('month', timestamp), 'YYYY-MM') AS month,
        COUNT(*) AS clicks
      FROM product_clicks
      WHERE timestamp >= $1
      GROUP BY date_trunc('month', timestamp)
      ORDER BY date_trunc('month', timestamp)
    `,
    [start],
  );

  return buildMonthlySeries(rows, months);
};

export const getCategoryPerformance = async () => {
  const { rows } = await query(`
    SELECT
      COALESCE(category_name, 'Uncategorized') AS "categoryName",
      COUNT(*) AS clicks,
      COUNT(DISTINCT product_id) AS "productCount"
    FROM product_clicks
    GROUP BY COALESCE(category_name, 'Uncategorized')
    ORDER BY clicks DESC
  `);

  return rows.map((row) => ({
    categoryName: row.categoryName,
    clicks: Number(row.clicks),
    productCount: Number(row.productCount),
  }));
};

export const getClickHeatmap = async (days = 30) => {
  const start = startOfDay();
  start.setDate(start.getDate() - (days - 1));

  const { rows } = await query(
    `
      SELECT
        EXTRACT(ISODOW FROM timestamp)::int AS "dayOfWeek",
        EXTRACT(HOUR FROM timestamp)::int AS hour,
        COUNT(*) AS clicks
      FROM product_clicks
      WHERE timestamp >= $1
      GROUP BY 1, 2
      ORDER BY 1, 2
    `,
    [start],
  );

  const dayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const map = new Map(rows.map((row) => [`${row.dayOfWeek}-${row.hour}`, Number(row.clicks)]));

  return dayLabels.map((dayLabel, index) => ({
    dayLabel,
    hours: Array.from({ length: 24 }).map((_, hour) => ({
      hour,
      clicks: map.get(`${index + 1}-${hour}`) || 0,
    })),
  }));
};

export const getProductAnalytics = async (productId, days = 30) => {
  const start = startOfDay();
  start.setDate(start.getDate() - (days - 1));

  const [product, totalClicksResult, dailyRowsResult, deviceRowsResult, referrerRowsResult] =
    await Promise.all([
      getProductById(productId),
      query("SELECT COUNT(*) AS total FROM product_clicks WHERE product_id = $1", [productId]),
      query(
        `
          SELECT
            TO_CHAR(timestamp::date, 'YYYY-MM-DD') AS date,
            COUNT(*) AS clicks
          FROM product_clicks
          WHERE product_id = $1
            AND timestamp >= $2
          GROUP BY timestamp::date
          ORDER BY timestamp::date
        `,
        [productId, start],
      ),
      query(
        `
          SELECT
            device_type AS "deviceType",
            COUNT(*) AS clicks
          FROM product_clicks
          WHERE product_id = $1
          GROUP BY device_type
          ORDER BY clicks DESC
        `,
        [productId],
      ),
      query(
        `
          SELECT
            COALESCE(referrer, 'Direct') AS referrer,
            COUNT(*) AS clicks
          FROM product_clicks
          WHERE product_id = $1
          GROUP BY COALESCE(referrer, 'Direct')
          ORDER BY clicks DESC
          LIMIT 5
        `,
        [productId],
      ),
    ]);

  return {
    product,
    totalClicks: Number(totalClicksResult.rows[0]?.total || 0),
    dailyClicks: buildDailySeries(dailyRowsResult.rows, days),
    deviceBreakdown: deviceRowsResult.rows.map((row) => ({
      deviceType: row.deviceType,
      clicks: Number(row.clicks),
    })),
    topReferrers: referrerRowsResult.rows.map((row) => ({
      referrer: row.referrer,
      clicks: Number(row.clicks),
    })),
  };
};

export const getDashboardSnapshot = async () => {
  const [totals, topProducts, dailyClicks, monthlyClicks, categoryPerformance, heatmap] =
    await Promise.all([
      getTotalClickStats(),
      getTopProducts(10),
      getDailyClicks(30),
      getMonthlyClicks(12),
      getCategoryPerformance(),
      getClickHeatmap(30),
    ]);

  return {
    ...totals,
    topProducts,
    dailyClicks,
    monthlyClicks,
    categoryPerformance,
    heatmap,
  };
};

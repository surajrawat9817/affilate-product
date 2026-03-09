import { withTransaction } from "../config/db.js";
import { getProductById } from "../services/catalogService.js";
import { detectRequestMeta } from "../utils/detectRequestMeta.js";
import { ApiError } from "../utils/apiError.js";
import { catchAsync } from "../utils/catchAsync.js";
import { parseId } from "../utils/parseId.js";

export const redirectToAffiliate = catchAsync(async (req, res) => {
  const productId = parseId(req.params.productId, "product ID");
  const product = await getProductById(productId, true);

  if (!product) {
    throw new ApiError(404, "Product not found.");
  }

  const requestMeta = detectRequestMeta(req);
  const timestamp = new Date();

  await withTransaction(async (client) => {
    await client.query(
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
        Number(product.id),
        product.name,
        product.category ? Number(product.category.id) : null,
        product.category?.name || null,
        timestamp,
        requestMeta.ipAddress,
        requestMeta.userAgent,
        requestMeta.referrer,
        requestMeta.country,
        requestMeta.deviceType,
      ],
    );

    await client.query(
      `
        UPDATE products
        SET click_count = click_count + 1,
            last_clicked_at = $2,
            updated_at = NOW()
        WHERE id = $1
      `,
      [Number(product.id), timestamp],
    );
  });

  res.redirect(302, product.redirectUrl);
});

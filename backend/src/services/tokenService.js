import jwt from "jsonwebtoken";

import { env } from "../config/env.js";

export const signAdminToken = (admin) =>
  jwt.sign({ sub: String(admin.id), adminId: admin.adminId }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });

export const verifyAdminToken = (token) => jwt.verify(token, env.jwtSecret);

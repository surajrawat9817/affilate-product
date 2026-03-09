import { z } from "zod";

import {
  compareAdminPassword,
  getAdminByAdminId,
  getAdminById,
  updateAdminLastLogin,
} from "../services/adminService.js";
import { signAdminToken } from "../services/tokenService.js";
import { ApiError } from "../utils/apiError.js";
import { catchAsync } from "../utils/catchAsync.js";

export const loginSchema = z.object({
  adminId: z
    .string()
    .trim()
    .min(3, "Admin ID must be at least 3 characters long.")
    .max(60, "Admin ID must be 60 characters or fewer."),
  password: z.string().min(8, "Password must be at least 8 characters long."),
});

const sanitizeAdmin = (admin) => ({
  id: admin.id,
  adminId: admin.adminId,
  lastLoginAt: admin.lastLoginAt,
  createdAt: admin.createdAt,
});

export const loginAdmin = catchAsync(async (req, res) => {
  const { adminId, password } = req.body;

  const admin = await getAdminByAdminId(adminId.trim().toLowerCase(), {
    includeSecrets: true,
  });

  if (!admin || !compareAdminPassword(admin, password)) {
    throw new ApiError(401, "Invalid admin ID or password.");
  }

  const hydratedAdmin = await updateAdminLastLogin(admin.id);

  const token = signAdminToken(hydratedAdmin);

  res.json({
    success: true,
    data: {
      token,
      admin: sanitizeAdmin(hydratedAdmin),
    },
  });
});

export const getCurrentAdmin = catchAsync(async (req, res) => {
  const admin = await getAdminById(req.admin.id);

  if (!admin) {
    throw new ApiError(401, "Admin account not found.");
  }

  res.json({
    success: true,
    data: sanitizeAdmin(admin),
  });
});

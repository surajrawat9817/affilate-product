import { Router } from "express";

import { getCurrentAdmin, loginAdmin, loginSchema } from "../controllers/authController.js";
import { requireAdmin } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";

export const authRoutes = Router();

authRoutes.post("/login", validate(loginSchema), loginAdmin);
authRoutes.get("/me", requireAdmin, getCurrentAdmin);


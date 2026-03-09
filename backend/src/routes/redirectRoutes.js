import { Router } from "express";

import { redirectToAffiliate } from "../controllers/redirectController.js";

export const redirectRoutes = Router();

redirectRoutes.get("/:productId", redirectToAffiliate);


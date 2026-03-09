import { getAdminById } from "../services/adminService.js";
import { verifyAdminToken } from "../services/tokenService.js";
import { ApiError } from "../utils/apiError.js";
import { catchAsync } from "../utils/catchAsync.js";

export const requireAdmin = catchAsync(async (req, _res, next) => {
  const authorization = req.get("authorization");

  if (!authorization || !authorization.startsWith("Bearer ")) {
    throw new ApiError(401, "Authentication required.");
  }

  const token = authorization.replace("Bearer ", "");
  const payload = verifyAdminToken(token);
  const admin = await getAdminById(payload.sub);

  if (!admin) {
    throw new ApiError(401, "Invalid or expired session.");
  }

  req.admin = admin;
  next();
});

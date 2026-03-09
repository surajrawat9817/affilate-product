import { ApiError } from "../utils/apiError.js";

export const notFoundHandler = (_req, _res, next) => {
  next(new ApiError(404, "Resource not found."));
};

export const errorHandler = (error, _req, res, _next) => {
  if (error instanceof ApiError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
      details: error.details,
    });
    return;
  }

  if (error.name === "ZodError") {
    res.status(400).json({
      success: false,
      message: "Validation failed.",
      details: error.issues.map((issue) => issue.message),
    });
    return;
  }

  if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
    res.status(401).json({
      success: false,
      message: "Invalid or expired token.",
    });
    return;
  }

  if (error.code === "23505") {
    res.status(409).json({
      success: false,
      message: "A record with that value already exists.",
    });
    return;
  }

  if (error.code === "23503") {
    res.status(409).json({
      success: false,
      message: "That record is still referenced by other data.",
    });
    return;
  }

  console.error(error);

  res.status(500).json({
    success: false,
    message: "Internal server error.",
  });
};

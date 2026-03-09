import { ApiError } from "./apiError.js";

export const parseId = (value, label = "ID") => {
  const id = Number.parseInt(String(value), 10);

  if (!Number.isInteger(id) || id < 1) {
    throw new ApiError(400, `Invalid ${label.toLowerCase()} supplied.`);
  }

  return id;
};

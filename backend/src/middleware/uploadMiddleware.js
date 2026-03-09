import multer from "multer";

import { ApiError } from "../utils/apiError.js";

const allowedMimeTypes = ["image/jpeg", "image/png", "image/webp"];

const fileFilter = (_req, file, callback) => {
  if (!allowedMimeTypes.includes(file.mimetype)) {
    callback(new ApiError(400, "Only JPEG, PNG, and WebP images are supported."));
    return;
  }

  callback(null, true);
};

export const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter,
});

